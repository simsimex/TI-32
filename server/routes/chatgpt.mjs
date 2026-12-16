// chatgpt.mjs — patched for camera + Claude support (Claude-only ready)
//
// Routes:
//   GET  /gpt/ask?question=...     -> text answer
//   POST /gpt/snap   (image/jpg)   -> debug echo of upload size, no API call
//   POST /gpt/solve  (image/jpg)   -> vision answer
//
// Defaults to Claude for both /ask and /solve. Only ANTHROPIC_API_KEY is
// required. OPENAI_API_KEY is optional and only consulted when you set
// USE_OPENAI=1 (or the route-specific overrides below).
//
// Env vars:
//   ANTHROPIC_API_KEY   required for any Claude call
//   ANTHROPIC_MODEL     optional, defaults to claude-sonnet-4-5
//   OPENAI_API_KEY      optional; needed only if you opt into OpenAI
//   USE_OPENAI          "1" to route BOTH /ask and /solve to OpenAI
//   USE_OPENAI_FOR_ASK  "1" to route only /ask to OpenAI
//   USE_OPENAI_FOR_SOLVE  "1" to route only /solve to OpenAI

import express from "express";
import { randomBytes } from "node:crypto";
import { sessionMiddleware, hasPhoto } from "./conversation.mjs";
import sharp from "sharp";
import { prepareForVision } from "./pagecrop.mjs";
import { loadStudy, withStudy, STUDY_SYSTEM_NOTE } from "./study.mjs";

const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5";

// ---- Kimi (Moonshot AI) as a second SOLVE option ----------------------------
// Kimi offers an Anthropic-compatible endpoint, so the same request format
// (system prompt + photo + text) works with only a different base URL and key.
// Set KIMI_API_KEY on Render. Optional: KIMI_MODEL, KIMI_EFFORT, KIMI_BASE_URL.
//   KIMI_MODEL   pin one model; otherwise the server tries KIMI_MODELS in order
//                and keeps the first one this account is allowed to use
//                (free-tier accounts can't use every model).
//   KIMI_EFFORT  low (default, fastest) | high | max  (how long Kimi reasons)
const KIMI_MODELS = process.env.KIMI_MODEL
  ? [process.env.KIMI_MODEL]
  : ["kimi-k3", "kimi-k3.1-pro", "kimi-k3.1-pro-highspeed"];
let kimiModel = null;          // the model that worked, remembered after the first success
const KIMI_EFFORT = process.env.KIMI_EFFORT ?? "low";
const KIMI_BASE_URL = process.env.KIMI_BASE_URL ?? "https://api.moonshot.ai/anthropic";

// Kimi's Anthropic-compatible API takes text and image blocks but not PDF
// "document" blocks, and ignores cache_control inside messages. Swap any PDF
// study files for a short note and drop the cache markers.
function forKimi(messages) {
  return messages.map((m) => {
    if (typeof m.content === "string") return m;
    const content = m.content.map((b) => {
      if (b.type === "document") {
        return { type: "text", text: "[A PDF study file is attached for Claude but cannot be read by Kimi.]" };
      }
      const { cache_control, ...rest } = b;
      return rest;
    });
    return { ...m, content };
  });
}

// Send a request to Kimi, trying each model in KIMI_MODELS until one is
// allowed for this account ("Not found the model ... or Permission denied"
// = 404). The model that works is remembered for later requests.
async function kimiCreate(kimi, params) {
  const order = kimiModel ? [kimiModel, ...KIMI_MODELS.filter((m) => m !== kimiModel)] : KIMI_MODELS;
  let lastErr;
  for (const model of order) {
    try {
      const result = await kimi.messages.create({ ...params, model });
      if (kimiModel !== model) console.log(`kimi: using model ${model}`);
      kimiModel = model;
      return result;
    } catch (e) {
      const notAllowed = e?.status === 404 || /not found the model|permission denied/i.test(String(e?.message));
      if (!notAllowed) throw e;
      console.log(`kimi: model ${model} not available for this account, trying next`);
      lastErr = e;
    }
  }
  throw new Error(`No Kimi model available for this account (tried ${order.join(", ")}). ` +
                  `Check the Kimi console for which models your plan allows. ${lastErr?.message ?? ""}`);
}

// ---------------------------------------------------------------------------
//  Image orientation — set on Render, no code change or reflash needed.
//
//    IMAGE_ROTATE   0 | 90 | 180 | 270   (degrees clockwise, default 270)
//    IMAGE_FLIP_H   1 = mirror left/right
//    IMAGE_FLIP_V   1 = mirror top/bottom
//
//  Applied once on arrival, so Claude, /gpt/last and Drive all get the same
//  corrected image. With none set, the original bytes pass through untouched.
// ---------------------------------------------------------------------------
async function orientImage(buf) {
  // Default 270 deg clockwise: the camera is mounted sideways in the calc.
  // Override on Render with IMAGE_ROTATE (0 to disable, 90 for the other way).
  const rot = parseInt(process.env.IMAGE_ROTATE ?? "270", 10) || 0;
  const flipH = process.env.IMAGE_FLIP_H === "1";
  const flipV = process.env.IMAGE_FLIP_V === "1";
  // The old IMAGE_ZOOM centre crop is gone: prepareForVision() in /solve
  // crops to the page instead, which keeps the whole view.
  try {
    let out = buf;
    if (rot || flipH || flipV) {
      let img = sharp(buf);
      if (rot) img = img.rotate(rot);
      if (flipH) img = img.flop();    // horizontal mirror
      if (flipV) img = img.flip();    // vertical mirror
      out = await img.jpeg({ quality: 92 }).toBuffer();
    }
    return out;
  } catch (e) {
    console.warn("orientImage failed, using original:", e.message);
    return buf;
  }
}

// ---------------------------------------------------------------------------
//  Google Drive backup
//
//  Each captured photo is also sent to a Google Apps Script web app
//  (drive_upload.gs) that saves it into your Drive folder, with Claude's
//  answer as the file description. Runs as YOU, so it uses your Drive storage
//  (a Google service account can't upload into a personal Gmail Drive).
//
//  Fire-and-forget: never delays the calculator's answer, and a failure is
//  only logged. Disabled unless DRIVE_UPLOAD_URL and DRIVE_UPLOAD_SECRET are
//  set on Render.
// ---------------------------------------------------------------------------
// Upload and wait for the result (PHOTO ONLY needs to report it).
async function driveUpload(buf, kind, description = "") {
  const url = process.env.DRIVE_UPLOAD_URL;
  const secret = process.env.DRIVE_UPLOAD_SECRET;
  if (!url || !secret) return { ok: false, msg: "DRIVE NOT SET UP ON SERVER" };
  if (process.env.DRIVE_BACKUP === "0") return { ok: false, msg: "DRIVE BACKUP IS OFF" };
  if (!buf || !buf.length) return { ok: false, msg: "NO IMAGE" };
  const ts = new Date().toISOString().replace(/[:.]/g, "-").replace("Z", "");
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, name: `ti32_${kind}_${ts}.jpg`, image: Buffer.from(buf).toString("base64"), description: String(description ?? "") }),
    redirect: "follow",
  });
  const t = await r.text();
  console.log(`drive upload (${kind}): ${r.status} ${t.slice(0, 200)}`);
  return r.ok ? { ok: true, msg: "OK" } : { ok: false, msg: `DRIVE ERROR ${r.status}` };
}

function uploadToDrive(buf, kind, description = "") {
  const url = process.env.DRIVE_UPLOAD_URL;
  const secret = process.env.DRIVE_UPLOAD_SECRET;
  if (!url || !secret || !buf || !buf.length || process.env.DRIVE_BACKUP === "0") return;

  const ts = new Date().toISOString().replace(/[:.]/g, "-").replace("Z", "");
  const payload = JSON.stringify({
    secret,
    name: `ti32_${kind}_${ts}.jpg`,
    image: Buffer.from(buf).toString("base64"),
    description: String(description ?? ""),
  });

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    redirect: "follow",
  })
    .then((r) => r.text())
    .then((t) => console.log(`drive upload (${kind}): ${t.slice(0, 200)}`))
    .catch((e) => console.warn(`drive upload (${kind}) failed: ${e.message}`));
}

// ---------------------------------------------------------------------------
//  TI-84 Plus screen fitting
//
//  The TI-84 Plus home screen is 96x64 pixels = exactly 16 characters wide
//  by 8 rows (6x8 px per character cell). The CAMERA program uses rows 1-6
//  for text and reserves row 8 for the nav hint, so one page is
//  6 rows x 16 cols = 96 characters.
//
//  We word-wrap here on the server and pad every line to exactly 16 chars.
//  That way the calculator can slice the string into fixed 16-char rows with
//  sub() and nothing ever breaks mid-word or runs off the right edge.
// ---------------------------------------------------------------------------
const CALC_COLS = 16;
const CALC_TEXT_ROWS = 6;
export const CALC_PAGE_CHARS = CALC_COLS * CALC_TEXT_ROWS; // 96

function wrapForCalc(text) {
  const words = String(text ?? "")
    // Subscripts: the TI-84 has no underscore, so V_out / V_{out} -> V[out].
    .replace(/_\{([^}]*)\}/g, "[$1]")
    .replace(/_([A-Za-z0-9]+)/g, "[$1]")
    .replace(/_/g, " ")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

  const lines = [];
  let cur = "";

  for (const w of words) {
    if (w.length > CALC_COLS) {
      // A single token too long for one row — hard-break it.
      if (cur) { lines.push(cur); cur = ""; }
      let rest = w;
      while (rest.length > CALC_COLS) {
        lines.push(rest.slice(0, CALC_COLS));
        rest = rest.slice(CALC_COLS);
      }
      cur = rest;
      continue;
    }
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= CALC_COLS) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);

  // Pad every line to exactly CALC_COLS so the calculator's fixed-width
  // slicing lines up, then concatenate with no separators.
  return lines.map((l) => l.padEnd(CALC_COLS, " ")).join("");
}

// Server-side enhancement pipeline for OV2640 frames before they go to Claude.
const SYSTEM_PROMPT_ASK =
  "Answer the question. " +
  "The screen shows 16 characters per line and 6 lines at a time, so aim for " +
  "under 90 characters total. Plain ASCII only - no emojis, no markdown, no " +
  "special symbols. Be direct: give the answer, not a preamble. " +
  "CHARACTER RULES: use only letters, digits, spaces and " +
  "these symbols: ! \" ' ( ) * + , - . / : < = > ? [ ] ^ . Never use any other " +
  "symbol. Write ohm, pi, sqrt(), x^2, >=, and // for parallel resistors. Subscripts go in square brackets right after the symbol, e.g. V[out], R[1], I[C], v[0]; never use an underscore. " +
  "No bullet lists or line breaks - write in plain sentences.";

const SYSTEM_PROMPT_SOLVE =
  "You are a math/science tutor answering a question shown in a photo. " +
  "Format the answer for 16 characters per line, " +
  "6 lines visible at a time, paged. Start with the final answer, then give the " +
  "key working: the method and the main steps with numbers. Aim for 300-700 " +
  "characters. If the question is multiple choice, start with the letter. " +
  "Plain ASCII only - no emojis, no markdown, no special symbols. " +
  "CHARACTER RULES: use only letters, digits, spaces and " +
  "these symbols: ! \" ' ( ) * + , - . / : < = > ? [ ] ^ . Never use any other " +
  "symbol. Write ohm, pi, sqrt(), x^2, >=, and // for parallel resistors. Subscripts go in square brackets right after the symbol, e.g. V[out], R[1], I[C], v[0]; never use an underscore. " +
  "No bullet lists or line breaks - write in plain sentences.";

const SYSTEM_PROMPT_CHAT =
  "You are a math/science tutor having a follow-up conversation about a " +
  "question the user photographed earlier (the photos are earlier in the conversation). " +
  "Format the reply for 16 characters per line, 6 lines " +
  "per screen. Be brief and direct - aim for under 90 characters unless the " +
  "user explicitly asks for more detail. Plain ASCII only: no emojis, no " +
  "markdown, no special symbols (write x^2, sqrt, pi, >= instead). " +
  "Questions may be in all " +
  "caps and tersely worded. " +
  "CHARACTER RULES: use only letters, digits, spaces and " +
  "these symbols: ! \" ' ( ) * + , - . / : < = > ? [ ] ^ . Never use any other " +
  "symbol. Write ohm, pi, sqrt(), x^2, >=, and // for parallel resistors. Subscripts go in square brackets right after the symbol, e.g. V[out], R[1], I[C], v[0]; never use an underscore. " +
  "No bullet lists or line breaks - write in plain sentences.";

// MISTAKE mode (research): generate a worked solution containing a realistic,
// typical student error at a chosen severity, ALWAYS followed by a labeled
// error key, so the samples can be studied and can't pass as a real answer.
const MISTAKE_LEVELS = {
  1: "SMALL COMPUTATION ERROR: use the correct method throughout, but make one " +
     "small slip partway through (an arithmetic error, a dropped negative sign, " +
     "a unit conversion slip, or a misread value) and carry it consistently to " +
     "a wrong final answer.",
  2: "PARTLY WRONG: set the problem up correctly, then make one realistic " +
     "method error that students commonly make in this topic (wrong formula, " +
     "misapplied rule, wrong sign convention, missing term) and carry it " +
     "consistently to a wrong final answer.",
  3: "MOSTLY WRONG: make a fundamental conceptual mistake near the start, the " +
     "kind a student who misunderstands the core idea would make, and carry it " +
     "consistently through to a wrong final answer.",
};

function mistakePrompt(level, length = "800-1500 characters for the solution plus a short ERROR KEY") {
  return (
    "Generate an example illustrating how to get " +
    "problems wrong. Use the latest problem and relevant earlier photos. Write a " +
    "worked solution the way a real student would, containing exactly this " +
    "kind of error: " + MISTAKE_LEVELS[level] + " The error must be one a real " +
    "student plausibly makes, not random. Show each step with numbers. " +
    "After the solution ALWAYS end with a section that begins with the exact " +
    "words ERROR KEY: and states which step has the error, what the error is, " +
    "the error category, and the correct final answer. Never omit the ERROR KEY. " +
    "Format the reply for 16 characters per line, paged " +
    "6 lines at a time. Aim for " + length + ". Plain sentences, no markdown, no bullet lists, no line " +
    "breaks. " +
    "CHARACTER RULES: use only letters, digits, spaces and " +
    "these symbols: ! \" ' ( ) * + , - . / : < = > ? [ ] ^ . Never use any other " +
    "symbol. Write ohm, pi, sqrt(), x^2, >=, e^(-t/2), and // for parallel resistors. Subscripts go in square brackets right after the symbol, e.g. V[out], R[1], I[C], v[0]; never use an underscore."
  );
}

// Model for MISTAKE samples. The CHAT shortcut (1/2/3) must answer inside the
// old firmware's 30 s CHAT timeout, so default to the faster Sonnet.
// Override on Render with MISTAKE_MODEL.
const MISTAKE_MODEL = process.env.MISTAKE_MODEL ?? "claude-sonnet-5-5";

async function generateMistake(session, client, level, length, target, kimiClient = null) {
  const ask = target
    ? `Only do question ${target} from the photos (ignore the other questions). ` +
      "Write the student-style solution with the error, then the ERROR KEY."
    : "Write the student-style solution with the error, then the ERROR KEY.";
  const params = {
    max_tokens: 16000,
    system: mistakePrompt(level, length) + STUDY_SYSTEM_NOTE,
    messages: withStudy([...session.history, { role: "user", content: ask }]),
  };
  let answer;
  if (kimiClient) {
    // The last SOLVE was answered by Kimi, so Kimi writes the sample too.
    const result = await kimiCreate(kimiClient, {
      ...params, output_config: { effort: KIMI_EFFORT }, messages: forKimi(params.messages),
    });
    answer = "KIMI: " + textFrom(result, "kimi");
  } else {
    const result = await client.messages.create({ ...params, model: MISTAKE_MODEL });
    answer = textFrom(result);
  }
  // Guarantee the key is there even if the model forgets it.
  if (!/ERROR KEY:/i.test(answer)) {
    answer += " ERROR KEY: missing from this sample. Treat this solution as containing an intentional error.";
  }
  return answer;
}

const SYSTEM_PROMPT_EXPLAIN =
  "You are a math/science tutor. Use the most recent problem and relevant earlier " +
  "photos and answers. Now give a complete worked solution: " +
  "identify what the problem is asking, state the method, and show each step " +
  "with the numbers, ending with the final answer. If the short answer was " +
  "wrong, say so and correct it. Format the reply for " +
  "16 characters per line, paged 6 lines at a time. Be thorough: explain why " +
  "each step works, not just what it is, and mention common mistakes to avoid. " +
  "Aim for 800-1500 characters. Plain sentences, no markdown, no " +
  "bullet lists, no line breaks. " +
  "CHARACTER RULES: use only letters, digits, spaces and " +
  "these symbols: ! \" ' ( ) * + , - . / : < = > ? [ ] ^ . Never use any other " +
  "symbol. Write ohm, pi, sqrt(), x^2, >=, e^(-t/2), and // for parallel resistors. Subscripts go in square brackets right after the symbol, e.g. V[out], R[1], I[C], v[0]; never use an underscore.";

const USE_OPENAI_ASK = process.env.USE_OPENAI === "1" || process.env.USE_OPENAI_FOR_ASK === "1";
const USE_OPENAI_SOLVE = process.env.USE_OPENAI === "1" || process.env.USE_OPENAI_FOR_SOLVE === "1";

// Pull the text out of a Claude response. Current models think before they
// answer (adaptive thinking) and that thinking counts against max_tokens, so
// a too-small budget can yield thinking blocks and NO text. When that
// happens, say why instead of a bare "no response".
function textFrom(result, who = "claude") {
  const blocks = result?.content ?? [];
  const text = blocks.filter((b) => b.type === "text").map((b) => b.text).join(" ").trim();
  console.log(`${who}: stop=${result?.stop_reason} blocks=[${blocks.map((b) => b.type).join(",")}] ` +
              `in=${result?.usage?.input_tokens} out=${result?.usage?.output_tokens} ` +
              `cache_write=${result?.usage?.cache_creation_input_tokens ?? 0} cache_read=${result?.usage?.cache_read_input_tokens ?? 0}`);
  if (text) return text;
  return `No answer from ${who} (stop reason: ${result?.stop_reason ?? "unknown"}).`;
}

export async function chatgpt() {
  const routes = express.Router();
  routes.use(sessionMiddleware());

  // Lazily build clients so a missing key for the provider you're NOT using
  // doesn't crash the whole server at startup.
  let _openai = null;
  let _anthropic = null;

  async function getOpenAI() {
    if (_openai) return _openai;
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not set");
    }
    const openai = await import("openai");
    _openai = new openai.default.OpenAI();
    return _openai;
  }

  let _kimi = null;
  function aiPaused() {
    return process.env.AI_PAUSED ? process.env.AI_PAUSED !== "0" : false;
  }
  const PAUSED_CLIENT = {
    messages: {
      create: async () => ({
        stop_reason: "ai_paused",
        content: [{ type: "text", text: "AI PAUSED FOR TESTING. REQUEST REACHED THE SERVER OK." }],
        usage: { input_tokens: 0, output_tokens: 0 },
      }),
    },
  };

  async function getKimi() {
    if (aiPaused()) {
      console.log("AI paused: skipping Kimi call");
      return PAUSED_CLIENT;
    }
    if (_kimi) return _kimi;
    if (!process.env.KIMI_API_KEY) {
      throw new Error("KIMI_API_KEY is not set on Render");
    }
    const Anthropic = await import("@anthropic-ai/sdk");
    // Kimi's docs use "Authorization: Bearer"; the SDK sends x-api-key.
    // Send both so either works.
    _kimi = new Anthropic.default({
      apiKey: process.env.KIMI_API_KEY,
      baseURL: KIMI_BASE_URL,
      defaultHeaders: { Authorization: `Bearer ${process.env.KIMI_API_KEY}` },
    });
    return _kimi;
  }

  async function getAnthropic() {
    // TESTING SWITCH: while AI_PAUSED is true, no request goes to Claude (no
    // API cost). Every route still runs normally (photo saved, rotated,
    // uploaded to Drive, history kept) and the calculator gets a short
    // "AI PAUSED" reply. Set AI_PAUSED back to false (or set AI_PAUSED=0 on
    // Render) to turn Claude back on.
    const AI_PAUSED = process.env.AI_PAUSED
      ? process.env.AI_PAUSED !== "0"
      : false; // <-- set to true to pause Claude again for testing
    if (AI_PAUSED) {
      console.log("AI paused: skipping Claude call");
      return {
        messages: {
          create: async () => ({
            stop_reason: "ai_paused",
            content: [{ type: "text", text: "AI PAUSED FOR TESTING. REQUEST REACHED THE SERVER OK." }],
            usage: { input_tokens: 0, output_tokens: 0 },
          }),
        },
      };
    }
    if (_anthropic) return _anthropic;
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not set");
    }
    const Anthropic = await import("@anthropic-ai/sdk");
    _anthropic = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY });
    return _anthropic;
  }
  // Send a follow-up about the last photo to whichever AI solved it.
  // `messages` already include the study material. Returns { text, ai }.
  async function followUp(session, { system, messages, max_tokens }) {
    if (session.provider === "kimi" && session.history.length) {
      const kimi = await getKimi();
      const result = await kimiCreate(kimi, {
        max_tokens, system, output_config: { effort: KIMI_EFFORT }, messages: forKimi(messages),
      });
      return { text: textFrom(result, "kimi"), ai: "kimi" };
    }
    const client = await getAnthropic();
    const result = await client.messages.create({ model: ANTHROPIC_MODEL, max_tokens, system, messages });
    return { text: textFrom(result), ai: "claude" };
  }


  // --------------------------------------------------------------------------
  // GET /gpt/ask — text question, plain answer
  // --------------------------------------------------------------------------
  routes.get("/ask", async (req, res) => {
    const question = req.query.question ?? "";
    if (Array.isArray(question)) {
      res.sendStatus(400);
      return;
    }
    try {
      let answer;
      if (USE_OPENAI_ASK && !aiPaused()) {
        const gpt = await getOpenAI();
        const result = await gpt.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: SYSTEM_PROMPT_ASK },
            { role: "user", content: String(question) },
          ],
        });
        answer = result.choices[0]?.message?.content ?? "no response";
      } else {
        const client = await getAnthropic();
        const result = await client.messages.create({
          model: ANTHROPIC_MODEL,
          max_tokens: 8000,
          system: SYSTEM_PROMPT_ASK + STUDY_SYSTEM_NOTE,
          messages: withStudy([{ role: "user", content: String(question) }]),
        });
        answer = textFrom(result);
      }
      res.send(wrapForCalc(answer));
    } catch (e) {
      console.error(e);
      res.status(500).send(String(e?.message ?? e));
    }
  });

  // --------------------------------------------------------------------------
  // POST /gpt/snap — debug, no API call
  // --------------------------------------------------------------------------
  // POST /gpt/photo: SETTINGS > PHOTO ONLY. Saves the photo to Drive and
  // nothing else: no AI call, no solve history, no conversation context.
  routes.post("/photo", async (req, res) => {
    const session = req.sessionState;
    if (!req.body || !req.body.length) return res.status(400).send("no image body");
    try {
      const img = await orientImage(req.body);
      if (session.cleared) return res.status(410).send("Session cleared");
      session.snap = img;
      const r = await driveUpload(img, "photo", "PHOTO ONLY (no AI)");
      console.log(`/photo ${req.body.length} bytes -> ${r.msg}`);
      res.send(wrapForCalc(r.ok ? "PHOTO SAVED TO DRIVE. NO AI USED." : `PHOTO NOT SAVED: ${r.msg}`));
    } catch (e) {
      console.error(e);
      res.send(wrapForCalc(`PHOTO NOT SAVED: ${String(e?.message ?? e).slice(0, 60)}`));
    }
  });

  routes.post("/snap", async (req, res) => {
    const session = req.sessionState;
    const ct = req.headers["content-type"];
    const bodyLen = req.body?.length ?? 0;
    const bodyType = Buffer.isBuffer(req.body) ? "Buffer" : typeof req.body;
    console.log(`/snap hit  ct="${ct}"  bodyType=${bodyType}  bodyLen=${bodyLen}`);

    const ctLower = (ct || "").toLowerCase();
    if (!ctLower.startsWith("image/") && ctLower !== "application/octet-stream") {
      console.log("/snap reject: bad content-type");
      res.status(400).send(`bad content-type: ${ct}`);
      return;
    }
    if (!req.body || !req.body.length) {
      console.log("/snap reject: empty body");
      res.status(400).send("no image body");
      return;
    }
    const img = await orientImage(req.body);
    if (session.cleared) return res.status(410).send("Session cleared");
    session.snap = img;
    console.log(`/snap ok ${bodyLen} bytes`);
    uploadToDrive(img, "snap");
    res.send(`snap ok: ${bodyLen} bytes`);
  });

  // --------------------------------------------------------------------------
  // Debug frames are scoped exactly like history and never written to shared files.
  routes.get("/last", (req, res) => {
    const img = req.sessionState.snap;
    if (!img) return res.status(404).send("no snap yet");
    res.type("image/jpeg").send(img);
  });

  routes.get("/last-enhanced", async (req, res, next) => {
    const session = req.sessionState;
    if (!session.snap) return res.status(404).send("no snap yet");
    try {
      const img = (await prepareForVision(session.snap)).buffer;
      if (session.cleared) return res.sendStatus(410);
      res.type("image/jpeg").send(img);
    } catch (error) { next(error); }
  });

  // Only opted-in clients use the asynchronous protocol. Repeated reads of
  // the same ID are safe after a lost response and never start another solve.
  routes.get("/result", (req, res) => {
    const result = req.sessionState.result;
    if (!result || req.get("X-TI32-Job") !== result.id) return res.status(404).send("Job expired");
    res.status(result.status).send(result.body);
  });

  // --------------------------------------------------------------------------
  // POST /gpt/solve — image -> vision answer
  // --------------------------------------------------------------------------
  routes.post("/solve", async (req, res) => {
    const session = req.sessionState;
    let pending;
    try {
      const ct = req.headers["content-type"];
      console.log("content-type:", ct);
      // Accept image/jpg, image/jpeg, or application/octet-stream — proxies
      // and clients label JPEGs inconsistently.
      const ctLower = (ct || "").toLowerCase();
      if (!ctLower.startsWith("image/") && ctLower !== "application/octet-stream") {
        res.status(400).send(`bad content-type: ${ct}`);
        return;
      }
      if (!req.body || !req.body.length) {
        res.status(400).send("no image body");
        return;
      }

      // Which AI answers: the calculator picks CLAUDE or KIMI in the SOLVE
      // menu. Existing firmware can only send a question number, so KIMI is
      // sent as n = 1000 + question number (1000 = Kimi, no number). ?ai=kimi
      // also works.
      let n = parseInt(req.query.n ?? "0", 10) || 0;
      let provider = String(req.query.ai ?? "").toLowerCase() === "kimi" ? "kimi" : "claude";
      if (n >= 1000) { provider = "kimi"; n -= 1000; }
      const questionNumber = n > 0 ? n : null;
      const jobName = provider === "kimi" ? "SOLVE (KIMI)" : "SOLVE";
      session.start(jobName);
      session.result = null;
      if (req.get("X-TI32-Async") === "1" && req.get("X-TI32-Session")) {
        pending = { id: randomBytes(16).toString("hex"), status: 202, body: "BUSY" };
        session.result = pending;
        res.status(202).type("text/plain").send(pending.id);
      }
      const userText = (questionNumber
        ? `Answer every part of question ${questionNumber} in order.`
        : "Answer every part in order.") +
        " Later parts may use given values and results from earlier parts or photos." +
        " If a part depends on information that is not shown, say what is missing instead of assuming.";

      const img = await orientImage(req.body);
      if (session.cleared) {
        if (!pending) res.status(410).send("Session cleared");
        return;
      }
      session.snap = img;
      // The model gets the page, cropped and evened out. Drive keeps the raw photo.
      let visionImg = img;
      try {
        const v = await prepareForVision(img);
        visionImg = v.buffer;
        console.log(`/solve vision image: ${v.note}`);
      } catch (e) {
        console.warn("prepareForVision failed, sending the raw photo:", e.message);
      }
      const base64Image = Buffer.from(visionImg).toString("base64");
      console.log(`/solve got ${req.body.length} bytes, base64=${base64Image.length}`);

      const turnText = session.history.length
        ? "This is the newest photo. Earlier photos and answers may be part of the same problem. " + userText
        : userText;
      const turn = {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: base64Image } },
          { type: "text", text: turnText },
        ],
      };
      const contextMessages = session.withPhoto(turn);
      console.log(`/solve context: ${contextMessages.filter(hasPhoto).length} photo(s)`);

      let answer;
      if (provider === "kimi") {
        const kimi = await getKimi();
        const result = await kimiCreate(kimi, {
          max_tokens: 16000,
          output_config: { effort: KIMI_EFFORT },
          system: SYSTEM_PROMPT_SOLVE + STUDY_SYSTEM_NOTE,
          messages: forKimi(withStudy(contextMessages)),
        });
        console.log(`kimi: model=${kimiModel} effort=${KIMI_EFFORT}`);
        answer = textFrom(result, "kimi");
      } else if (USE_OPENAI_SOLVE && !aiPaused()) {
        const gpt = await getOpenAI();
        const result = await gpt.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: SYSTEM_PROMPT_SOLVE },
            {
              role: "user",
              content: [
                { type: "text", text: userText },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`,
                    detail: "high",
                  },
                },
              ],
            },
          ],
        });
        answer = result.choices[0]?.message?.content ?? "no response";
      } else {
        const client = await getAnthropic();
        const result = await client.messages.create({
          model: ANTHROPIC_MODEL,
          max_tokens: 16000,
          system: SYSTEM_PROMPT_SOLVE + STUDY_SYSTEM_NOTE,
          messages: withStudy(contextMessages),
        });
        answer = textFrom(result);
      }

      if (session.cleared) {
        if (!pending) res.status(410).send("Session cleared");
        return;
      }
      uploadToDrive(img, provider === "kimi" ? "solve-kimi" : "solve", `AI: ${provider}\nQ: ${userText}\n\nA: ${answer}`);

      // Add this photo and answer to the running context.
      session.provider = provider;
      session.append(turn, answer);

      // Label Kimi answers on the calculator so you know which AI answered.
      const shown = provider === "kimi" ? `KIMI: ${answer}` : answer;
      session.finish(jobName, shown);
      const formatted = wrapForCalc(shown);
      if (pending) Object.assign(pending, {status: 200, body: formatted});
      else res.send(formatted);
    } catch (e) {
      if (!session.cleared) uploadToDrive(req.body, "solve-error", `error: ${e?.message ?? e}`);
      session.fail(session.job?.kind ?? "SOLVE", e);
      console.error(e);
      if (pending) Object.assign(pending, {status: 500, body: "SOLVE FAILED"});
      else res.status(500).send(String(e?.message ?? e));
    }
  });

  // --------------------------------------------------------------------------
  // GET /gpt/chat?question=...  — follow-up about the most recent photo.
  // Claude sees the original image, its first answer, and prior follow-ups.
  // If nothing has been solved yet, it just answers the question directly.
  // --------------------------------------------------------------------------
  routes.get("/chat", async (req, res) => {
    const session = req.sessionState;
    const question = String(req.query.question ?? "").trim();
    if (!question) {
      res.send(wrapForCalc("Type a question first."));
      return;
    }

    // CHECK SERVER: "LATEST" returns the most recent answer the server
    // finished (or says it's still working), without calling Claude.
    if (/^LATEST$/i.test(question)) {
      const report = session.report();

      res.send(wrapForCalc(report));
      return;
    }

    // MISTAKE shortcut for firmware without the MISTAKE command: typing just
    // 1, 2 or 3 in CHAT generates a research sample for the last photo.
    const SHORTCUTS = {
      "1": { level: 3, label: "MOSTLY WRONG: " },
      "2": { level: 2, label: "PARTLY WRONG: " },
      "3": { level: 1, label: "SMALL CALC ERR: " },
    };
    // Accepts "1", "1 Q10A", "1 FOR Q10A", "2 for 9b", ...
    const sc = question.match(/^([123])(?:\s+(?:FOR\s+)?(.+))?$/i);
    if (sc) {
      const { level, label: baseLabel } = SHORTCUTS[sc[1]];
      const target = sc[2] ? sc[2].trim().toUpperCase() : "";
      const label = target ? baseLabel.replace(": ", ` ${target}: `) : baseLabel;
      if (session.history.length === 0) {
        res.send(wrapForCalc("Solve a problem first, then send 1, 2 or 3 (optionally + question, e.g. 1 Q10A) in CHAT."));
        return;
      }
      const kind = label.replace(/:\s*$/, "");
      session.start(kind);
      try {
        const client = session.provider === "kimi" ? null : await getAnthropic();
        // Shorter than the full MISTAKE route so it fits CHAT's 30 s timeout.
        const kimiClient = session.provider === "kimi" ? await getKimi() : null;
        const answer = label + await generateMistake(
          session, client, level, "400-700 characters for the solution plus a one-sentence ERROR KEY", target, kimiClient);
        console.log(`/chat shortcut -> ${answer.length} chars`);
        session.finish(kind, answer);
        res.send(wrapForCalc(answer));
      } catch (e) {
        session.fail(kind, e);
        console.error(e);
        res.status(500).send(String(e?.message ?? e));
      }
      return;
    }

    session.start("CHAT");
    try {
      const hasPhoto = session.history.length > 0;
      const messages = hasPhoto
        ? [...session.history, { role: "user", content: question }]
        : [{ role: "user", content: question }];

      const { text: answer, ai } = await followUp(session, {
        max_tokens: 8000,
        system: (hasPhoto ? SYSTEM_PROMPT_CHAT : SYSTEM_PROMPT_ASK) + STUDY_SYSTEM_NOTE,
        messages: withStudy(messages),
      });
      const shown = ai === "kimi" ? `KIMI: ${answer}` : answer;

      if (hasPhoto) {
        session.append({ role: "user", content: question }, answer);
      }

      console.log(`/chat (${ai}) -> ${answer.length} chars`);
      session.finish("CHAT", shown);
      res.send(wrapForCalc(shown));
    } catch (e) {
      session.fail("CHAT", e);
      console.error(e);
      res.status(500).send(String(e?.message ?? e));
    }
  });

  // --------------------------------------------------------------------------
  // GET /gpt/explain — full worked solution for the most recent photo.
  // Reuses the photo + short answer from the last /solve (same memory CHAT
  // uses), and appends the explanation so CHAT follow-ups can refer to it.
  // --------------------------------------------------------------------------
  routes.get("/explain", async (req, res) => {
    const session = req.sessionState;
    if (session.history.length === 0) {
      res.send(wrapForCalc("Solve a problem first, then pick EXPLAIN."));
      return;
    }
    session.start("EXPLAIN");
    try {
      const ask = "Explain the full solution step by step.";
      const { text: answer, ai } = await followUp(session, {
        max_tokens: 32000,
        system: SYSTEM_PROMPT_EXPLAIN + STUDY_SYSTEM_NOTE,
        messages: withStudy([...session.history, { role: "user", content: ask }]),
      });
      const shown = ai === "kimi" ? `KIMI: ${answer}` : answer;

      session.append({ role: "user", content: ask }, answer);

      console.log(`/explain (${ai}) -> ${answer.length} chars`);
      session.finish("EXPLAIN", shown);
      res.send(wrapForCalc(shown));
    } catch (e) {
      session.fail("EXPLAIN", e);
      console.error(e);
      res.status(500).send(String(e?.message ?? e));
    }
  });

  // GET /gpt/mistake?level=1|2|3  (1 small calc error, 2 partly wrong,
  // 3 mostly wrong). Uses the most recent photo. Not added to session.history, so
  // CHAT and EXPLAIN keep working from the correct answer.
  routes.get("/mistake", async (req, res) => {
    const session = req.sessionState;
    if (session.history.length === 0) {
      res.send(wrapForCalc("Solve a problem first, then pick MISTAKE."));
      return;
    }
    const level = [1, 2, 3].includes(+req.query.level) ? +req.query.level : 1;
    session.start("MISTAKE");
    try {
      const client = session.provider === "kimi" ? null : await getAnthropic();
      const kimiClient = session.provider === "kimi" ? await getKimi() : null;
      const answer = await generateMistake(session, client, level, undefined, undefined, kimiClient);
      console.log(`/mistake level ${level} -> ${answer.length} chars`);
      session.finish("MISTAKE", answer);
      res.send(wrapForCalc(answer));
    } catch (e) {
      session.fail("MISTAKE", e);
      console.error(e);
      res.status(500).send(String(e?.message ?? e));
    }
  });

  // --------------------------------------------------------------------------
  // GET /gpt/study — what course material is loaded (open in a browser)
  // --------------------------------------------------------------------------
  // GET /gpt/latest: same as CHECK SERVER, readable in a browser.
  // GET /gpt/reset is handled by sessionMiddleware before the busy check.
  routes.get("/latest", (req, res) => {
    res.type("text/plain").send(req.sessionState.report());
  });

  routes.get("/study", (req, res) => {
    const st = loadStudy();
    res.json({
      topic: st.topic,
      folder: st.dir,
      totalKB: Math.round(st.totalBytes / 1024),
      files: st.files.map((f) => ({ name: f.name, KB: Math.round(f.size / 1024), ...(f.skipped ? { skipped: f.skipped } : {}) })),
    });
  });

  return routes;
}

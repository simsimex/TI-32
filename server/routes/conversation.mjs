// One in-memory session per installation. Clearing detaches the entire object,
// so callbacks for an old request can never repopulate a cleared session.
const TTL = 30 * 60 * 1000;
const MAX_PHOTOS = 6;
const MAX_TEXT = 6;
export const hasPhoto = m => Array.isArray(m.content) && m.content.some(b => b.type === "image");

function bounded(history, photoLimit = MAX_PHOTOS) {
  let photos = 0, texts = 0;
  const kept = [];
  for (let i = history.length - 2; i >= 0; i -= 2) {
    if (hasPhoto(history[i]) ? ++photos <= photoLimit : ++texts <= MAX_TEXT)
      kept.unshift(history[i], history[i+1]);
  }
  return kept;
}

export class Conversation {
  history = [];
  provider = "claude";
  snap = null;
  latest = null;
  job = null;
  result = null;
  cleared = false;
  expires = Date.now() + TTL;

  // Include the incoming image in the six-photo budget before making the call.
  withPhoto(turn) {
    return [...bounded(this.history, MAX_PHOTOS - 1), turn];
  }
  append(turn, answer) {
    if (this.cleared) return;
    this.history = bounded([...this.history, turn, {role: "assistant", content: answer}]);
  }
  start(kind) {
    this.job = {kind, at: Date.now()};
  }
  finish(kind, text) {
    if (this.cleared) return;
    this.latest = {kind, text, at: Date.now()};
    this.job = null;
  }
  fail(kind, error) {
    this.finish(kind, "ERROR: " + (error?.message ?? error));
  }
  report() {
    const ago = at => {
      const s = Math.round((Date.now() - at) / 1000);
      if (s < 90) return s + " SEC AGO";
      const m = Math.round(s / 60);
      return m < 90 ? m + " MIN AGO" : Math.round(m / 60) + " HR AGO";
    };
    if (this.job) return `STILL WORKING ON ${this.job.kind}, STARTED ${ago(this.job.at)}. CHECK AGAIN IN 15 SEC.`;
    if (!this.latest) return "NO ANSWER ON THE SERVER YET. (IT RESETS WHEN THE SERVER RESTARTS.)";
    return `LATEST ${this.latest.kind}, ${ago(this.latest.at)}: ${this.latest.text}`;
  }
}

export function sessionMiddleware() {
  const sessions = new Map();
  function discard(key) {
    const session = sessions.get(key);
    if (session) session.cleared = true;
    sessions.delete(key);
  }
  function expire() {
    const now = Date.now();
    for (const [key, s] of sessions) if (s.expires <= now) discard(key);
  }
  setInterval(expire, 60000).unref();
  return (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const id = req.get("X-TI32-Session");
    if (id !== undefined && !/^[a-f0-9]{32}$/.test(id)) return res.status(400).send("Invalid session");
    // Compatibility for existing, untagged firmware. Never fall back to a tagged session.
    const key = id ?? "legacy";
    expire();
    if (req.method === "GET" && req.path === "/reset") {
      discard(key);
      return res.send("CONTEXT CLEARED");
    }
    let s = sessions.get(key);
    if (!s) {
      if (sessions.size >= 16) return res.status(503).send("Session capacity reached");
      s = new Conversation();
      sessions.set(key, s);
    }
    req.sessionState = s;
    const readOnly = req.path === "/result" || req.path === "/latest" ||
      req.path === "/last" || req.path === "/last-enhanced" ||
      (req.path === "/chat" && /^LATEST$/i.test(String(req.query.question ?? "").trim()));
    if (s.job && !readOnly) return res.status(409).send("BUSY: ANSWER PENDING");
    if (req.path === "/solve") s.expires = Date.now() + TTL;
    next();
  };
}

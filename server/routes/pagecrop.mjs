import sharp from "sharp";

// Prepare a calculator photo for the vision model: find the sheet of paper,
// crop to it, then even out the lighting and sharpen. The model scales big
// images down, so every pixel spent on the desk or carpet is detail lost
// from the text. Falls back to the whole frame when no page is found, so
// whiteboards and screens still work.
const SMALL = 400;

function otsu(px) {
  const hist = new Array(256).fill(0);
  for (const v of px) hist[v]++;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sumB = 0, wB = 0, best = -1, thr = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = px.length - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const between = wB * wF * (sumB / wB - (sum - sumB) / wF) ** 2;
    if (between > best) { best = between; thr = t; }
  }
  return thr;
}

// Longest stretch where values >= min, bridging dips shorter than 4% of the
// length (lines of dense text or a thick rule must not split the page).
function longestRun(values, min) {
  const gap = Math.max(3, Math.round(values.length * 0.04));
  const ok = values.map((v) => v >= min);
  for (let i = 0; i < ok.length; ) {
    if (ok[i]) { i++; continue; }
    let j = i;
    while (j < ok.length && !ok[j]) j++;
    if (i > 0 && j < ok.length && j - i <= gap) for (let k = i; k < j; k++) ok[k] = true;
    i = j;
  }
  let bs = 0, be = -1, s = -1;
  for (let i = 0; i <= ok.length; i++) {
    const on = i < ok.length && ok[i];
    if (on && s < 0) s = i;
    if (!on && s >= 0) {
      if (i - 1 - s > be - bs) { bs = s; be = i - 1; }
      s = -1;
    }
  }
  return [bs, be];
}

// Share of pixels passing test(index) in each row (byRow) or column of a box.
function fraction(w, x0, x1, y0, y1, test, byRow) {
  const out = [];
  if (byRow) {
    for (let y = y0; y <= y1; y++) {
      let c = 0;
      for (let x = x0; x <= x1; x++) if (test(y * w + x)) c++;
      out.push(c / (x1 - x0 + 1));
    }
  } else {
    for (let x = x0; x <= x1; x++) {
      let c = 0;
      for (let y = y0; y <= y1; y++) if (test(y * w + x)) c++;
      out.push(c / (y1 - y0 + 1));
    }
  }
  return out;
}

function findPage(px, w, h) {
  const thr = otsu(px);
  const bright = (i) => px[i] > thr;
  let [y0, y1] = longestRun(fraction(w, 0, w - 1, 0, h - 1, bright, true), 0.25);
  if (y1 < y0) return null;
  let [x0, x1] = longestRun(fraction(w, 0, w - 1, y0, y1, bright, false), 0.5);
  if (x1 < x0) return null;
  const [ry0, ry1] = longestRun(fraction(w, x0, x1, 0, h - 1, bright, true), 0.5);
  if (ry1 >= ry0) { y0 = ry0; y1 = ry1; }
  const area = ((x1 - x0 + 1) * (y1 - y0 + 1)) / (w * h);
  if (area < 0.08 || area > 0.95) return null;
  return { x0, x1, y0, y1, thr };
}

export async function prepareForVision(input) {
  const meta = await sharp(input).metadata();
  const W = meta.width, H = meta.height;
  const { data, info } = await sharp(input).greyscale().resize({ width: SMALL }).raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height, s = W / w;

  const page = findPage(data, w, h);
  let note = "full frame";
  let img = sharp(input);
  if (page) {
    const m = 0.02;
    const x0 = Math.max(0, page.x0 - (page.x1 - page.x0) * m), x1 = Math.min(w - 1, page.x1 + (page.x1 - page.x0) * m);
    const y0 = Math.max(0, page.y0 - (page.y1 - page.y0) * m), y1 = Math.min(h - 1, page.y1 + (page.y1 - page.y0) * m);
    const left = Math.floor(x0 * s), top = Math.floor(y0 * s);
    const width = Math.min(W - left, Math.ceil((x1 - x0 + 1) * s));
    const height = Math.min(H - top, Math.ceil((y1 - y0 + 1) * s));
    img = img.extract({ left, top, width, height });
    note = `page ${width}x${height} of ${W}x${H}`;
  }
  // Local contrast (CLAHE) evens out shading across the page; maxSlope caps
  // how far grain gets amplified in blank areas.
  const crop = await img.greyscale().toBuffer({ resolveWithObject: true });
  const tile = Math.max(16, Math.round(Math.min(crop.info.width, crop.info.height) / 8));
  const buffer = await sharp(crop.data)
    .normalise({ lower: 1, upper: 99 })
    .clahe({ width: tile, height: tile, maxSlope: 3 })
    .sharpen({ sigma: 1 })
    .jpeg({ quality: 92 })
    .toBuffer();
  return { buffer, note };
}

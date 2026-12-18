// Screenshot OCR for the Read tab — proper per-browser/device routes,
// because paste is NOT a fallback for unselectable text (IG captions,
// images): the image itself must be read.
//
// Browser/PWA (Chrome Android, Samsung Internet, Safari iOS, desktop):
//   1. TextDetector (Shape Detection API) when the browser exposes it —
//      instant, on-device, but still flag-gated in Chrome and absent in
//      Safari/Firefox, so it can only ever be a fast path.
//   2. Tesseract.js (WASM, Spanish `spa` traineddata) everywhere else —
//      lazy-loaded from a pinned CDN on first use, then cached (service
//      worker + the library's IndexedDB traineddata cache) so later
//      screenshots OCR offline. The image never leaves the device.
// Native (Expo build): ML Kit text recognition — see mobile/src/ocr.ts.
//
// Pure helpers here are unit-tested; the DOM/canvas/worker glue is thin.
import { DECK } from "./deck.js";

export const TESSERACT_VERSION = "5.1.1";
export const TESSERACT_CDN = {
  script:
    `https://cdn.jsdelivr.net/npm/tesseract.js@${TESSERACT_VERSION}/dist/tesseract.min.js`,
  workerPath:
    `https://cdn.jsdelivr.net/npm/tesseract.js@${TESSERACT_VERSION}/dist/worker.min.js`,
  corePath:
    `https://cdn.jsdelivr.net/npm/tesseract.js-core@${TESSERACT_VERSION}`,
  langPath: "https://tessdata.projectnaptha.com/4.0.0",
  lang: "spa",
};

// Hosts the service worker may runtime-cache so OCR works offline after
// the first (online) use. Everything else cross-origin stays untouched.
// Persistent cache for the downloaded engine: deliberately NOT the
// versioned app-shell cache, whose activate handler deletes old
// versions — storing the engine there meant every app update (v32->v33
// within minutes) wiped the download and OCR started over / failed
// offline. sw.js preserves this cache across updates.
export const OCR_CACHE = "spanish-ocr-v1";
export const OCR_CACHE_HOSTS = ["cdn.jsdelivr.net", "tessdata.projectnaptha.com"];
export const isOcrAssetUrl = (url) =>
  OCR_CACHE_HOSTS.includes(new URL(url).hostname) &&
  /tesseract|traineddata/.test(new URL(url).pathname);

// Which engine runs, in order. TextDetector first (free + instant where
// present); Tesseract is the universal browser route. `tesseractReady`
// means the engine+Spanish data are already cached, so it also works
// offline; without cache and without network there is honestly no OCR —
// say so instead of pretending paste solves an unselectable screenshot.
export function ocrPlan({ hasTextDetector = false, online = true,
  tesseractReady = false } = {}) {
  const engines = [];
  if (hasTextDetector) engines.push("text-detector");
  if (online || tesseractReady) engines.push("tesseract");
  return { engines, canOcr: engines.length > 0,
    needsFirstDownload: engines.includes("tesseract") && !tesseractReady };
}

// IG dark mode (white text on black) defeats Tesseract, which expects
// dark text on light. Decide from mean luminance of sampled pixels.
export function shouldInvert(meanLuminance) {
  return Number.isFinite(meanLuminance) && meanLuminance < 110;
}
export function meanLuminance(rgba, step = 16) {
  let sum = 0, n = 0;
  for (let i = 0; i + 2 < rgba.length; i += 4 * step) {
    sum += 0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2];
    n++;
  }
  return n ? sum / n : 255;
}

// Upscale small screenshots (Tesseract wants ~300dpi-ish text), but cap
// total pixels as well as width: a tall phone screenshot at 1600px wide
// is >5MP, and canvas + ImageData + bitmap + WASM copies can make
// Android Chrome discard/reload the tab partway through OCR (the app
// then resets to Review/home and the screenshot is lost). Aspect kept.
export function ocrTargetSize(width, height,
  { minWidth = 1400, maxWidth = 2200, maxPixels = 3200000,
    maxDimension = 2800 } = {}) {
  if (!width || !height) return { width, height, scale: 1 };
  let scale = Math.min(maxWidth / width, Math.max(1, minWidth / width));
  scale = Math.min(scale, maxDimension / Math.max(width, height),
    Math.sqrt(maxPixels / (width * height)));
  return { width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)), scale };
}

// --- OCR post-processing: clear the garble, keep the Spanish --------
// Raw OCR of a screenshot mixes the caption with icon fragments, photo
// background noise, status-bar/like counts, and misread letters
// (curnbre, montana, xkzq, |||). Post-processing, in order:
//   1. normalize (ligatures, curly quotes, zero-width, replacement �)
//   2. join hyphenated line breaks; fix vowel+' -> accented vowel, n~ -> ñ
//   3. repair common OCR confusions ONLY when the repair lands on a
//      known Spanish word (deck vocabulary + common function words):
//      rn->m, cl->d, digit/symbol look-alikes, lost accent/ñ restored
//      when unambiguous (arbol -> árbol, montana -> montaña; esta/si
//      stay, both readings are real)
//   4. drop garbled tokens: no vowel, impossible consonant runs or
//      double letters, letter/digit/symbol mush, non-Latin fragments,
//      stray single letters, very-low-confidence Tesseract words
//   5. drop garbled lines: pure counts/times/symbols, or lines where
//      most tokens were garble (the surviving fragments would mislead)
// Legit text is preserved: proper names, hashtags/mentions, numbers
// with units, acronyms, and real rn/cl words (invierno, claro) — a
// repair that does not land on a known word is never applied.
const COMMON_ES = ("el la los las un una unos unas de del al a ante bajo cabe con " +
  "contra desde durante en entre hacia hasta mediante para por según sin " +
  "sobre tras y e o u ni que como cuando donde dónde quien quién cual cuál " +
  "cuanto cuánto porque porqué pero mas más si sí no ya muy tan también " +
  "tampoco siempre nunca ahora hoy ayer mañana aquí allí ahí este esta " +
  "estos estas ese esa esos esas aquel aquella esto eso yo tú vos él ella " +
  "usted nosotros nosotras vosotros ellos ellas ustedes me te se nos os " +
  "le les lo mi tu su mis tus sus mío tuyo suyo nuestro vuestro soy eres " +
  "es somos son era eran fui fue fueron ser estoy estás está estamos están " +
  "estaba estaban estar he has ha hemos han haber hay había tengo tienes " +
  "tiene tenemos tienen tenía tener voy vas va vamos van iba ir quiero " +
  "quieres quiere poder puedo puedes puede pueden hacer hago hace hacen " +
  "decir digo dice dicen ver veo ve ven saber sé sabe saben dar doy da " +
  "dan llegar llega llegan salir sale salen subir sube suben bajar baja " +
  "bajan seguir sigue siguen quedar queda quedan pasar pasa pasan poner " +
  "pone ponen venir viene vienen volver vuelve vuelven tomar toma toman " +
  "sr sra dr dra km cm mm kg vs etc aprox").split(" ");
const foldEs = (w) => w.toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");
let vocabCache = null;
function spanishVocab() {
  if (vocabCache) return vocabCache;
  const byFolded = new Map(); // folded -> Set of canonical forms
  const add = (w) => {
    const word = w.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
    if (word.length < 2 || !/^[\p{L}]+$/u.test(word)) return;
    const key = foldEs(word);
    if (!byFolded.has(key)) byFolded.set(key, new Set());
    byFolded.get(key).add(word);
  };
  for (const w of COMMON_ES) add(w);
  for (const card of DECK) {
    for (const field of [card.es, card.standard, card.example])
      for (const w of String(field || "").split(/\s+/)) add(w);
    for (const v of card.variants || [])
      for (const w of String(v.form || "").split(/\s+/)) add(w);
  }
  vocabCache = byFolded;
  return byFolded;
}
const isKnownEs = (word) => spanishVocab().has(foldEs(word));

function matchCase(original, replacement) {
  if (original === original.toUpperCase() &&
      original !== original.toLowerCase())
    return replacement.toUpperCase();
  if (/^\p{Lu}/u.test(original))
    return replacement[0].toUpperCase() + replacement.slice(1);
  return replacement;
}

// Candidate repairs for one token core; applied only if exactly one
// candidate is a known Spanish word.
function repairToken(core) {
  const lower = core.toLowerCase();
  const vocab = spanishVocab();
  // Lost accent/ñ: restore only when the folded form is unambiguous.
  const canonical = vocab.get(foldEs(lower));
  if (canonical?.size === 1) {
    const [only] = canonical;
    if (only !== lower) return matchCase(core, only);
    return core;
  }
  if (canonical) return core; // known word (maybe ambiguous accent): keep
  const candidates = new Set();
  const tryAdd = (w) => { if (w !== lower && isKnownEs(w)) candidates.add(w); };
  // Look-alike substitutions, one position at a time and all at once.
  const lookalike = { 0: "o", 1: "l", 3: "e", 5: "s", 8: "b", 4: "a",
    "@": "a", "$": "s", "€": "e" };
  let allSub = "";
  for (const ch of lower) allSub += lookalike[ch] || ch;
  tryAdd(allSub);
  for (let i = 0; i < lower.length; i++)
    if (lookalike[lower[i]])
      tryAdd(lower.slice(0, i) + lookalike[lower[i]] + lower.slice(i + 1));
  if (lower.includes("@")) tryAdd(lower.replace(/@/g, "o"));
  // rn read for m, cl read for d, ii read for ñ (each occurrence).
  for (const [from, to] of [["rn", "m"], ["cl", "d"], ["ii", "ñ"]]) {
    let i = lower.indexOf(from);
    while (i >= 0) {
      tryAdd(lower.slice(0, i) + to + lower.slice(i + from.length));
      i = lower.indexOf(from, i + 1);
    }
  }
  // Doubled letter where Spanish has one (holla -> hola).
  for (let i = 1; i < lower.length; i++)
    if (lower[i] === lower[i - 1])
      tryAdd(lower.slice(0, i) + lower.slice(i + 1));
  if (candidates.size === 1) return matchCase(core, [...candidates][0]);
  return core;
}

const VOWEL = /[aeiouáéíóúü]/i;
function isGarbleToken(core) {
  const lower = core.toLowerCase();
  if (isKnownEs(lower)) return false;
  if (/^\p{Lu}{2,5}$/u.test(core)) return false; // acronym (ASEGUIM, GPS)
  if (/^\p{Lu}[\p{Ll}]+$/u.test(core) && VOWEL.test(core) &&
      !/(.)\1{3,}/.test(lower)) return false; // proper name (Quito, Serhiy)
  const letters = lower.replace(/[^\p{L}]/gu, "");
  if (!letters) return true;
  if (letters.length === 1) return !"aeouy".includes(letters);
  if (!VOWEL.test(letters)) return true; // xkz, rnrn, sr handled by vocab
  if (/[^aeiouáéíóúüylr]{5,}/i.test(letters)) return true; // consonant mush
  if (/(zx|xz|xk|kx|jq)/.test(letters)) return true; // impossible bigrams
  if (/(.)\1{3,}/.test(letters)) return true; // aaaa, mmmm
  // Double letters Spanish does not use (ll/rr/cc/nn are real).
  if (/(bb|dd|ff|gg|hh|jj|kk|pp|qq|tt|vv|ww|xx|zz)/.test(letters))
    return true;
  if (/q(?![uü])/.test(letters)) return true; // q without u
  if (/[^\p{L}\p{N}'’-]/u.test(core)) return true; // symbol mush inside
  return false;
}

const LEAD_JUNK = /^[|\\/_~^•·*+=<>«»"“”‘’(\[{]+/;
const TRAIL_JUNK = /[|\\/_~^•·*+=<>}\]]+$/;
function cleanToken(token, confidence) {
  let lead = "", trail = "";
  let core = token;
  const open = core.match(/^[¿¡"«(@#]+/);
  if (open) { lead = open[0]; core = core.slice(lead.length); }
  core = core.replace(LEAD_JUNK, "");
  const close = core.match(/[.,;:!?%°)"»']+$/);
  if (close) { trail = close[0]; core = core.slice(0, -trail.length); }
  core = core.replace(TRAIL_JUNK, "");
  if (!core) return null;
  // Hashtags, mentions, URLs, emails: keep when they look like handles.
  if (/^[#@]/.test(lead) || /^(https?:\/\/|www\.)/i.test(core) ||
      /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(core))
    return /[\p{L}\p{N}]/u.test(core) ? lead + core + trail : null;
  // Numbers, dates, times, measurements stay (line filter drops a
  // line that is ONLY a count/time — status bar / like count).
  if (/^\d+([.,:/-]\d+)*%?$/.test(core))
    return core + trail;
  const measure = core.match(
    /^(\d+(?:[.,]\d+)?)(m|km|cm|mm|kg|g|l|ml|h|min|s|°[cf])$/i);
  if (measure) return `${measure[1]} ${measure[2]}` + trail;
  if (/[^\p{Script=Latin}\p{N}'’-]/u.test(core)) return null; // other scripts
  core = core.replace(/n~/gi, "ñ")
    .replace(/([aeiou])['’`]$/i, (_, v) =>
      ({ a: "á", e: "é", i: "í", o: "ó", u: "ú" })[v.toLowerCase()] || v);
  core = repairToken(core);
  if (/\d/.test(core)) return null; // letter/digit mush repair could not fix
  if (confidence != null && confidence < 25 && !isKnownEs(core) &&
      !/^\p{Lu}/u.test(core)) return null; // Tesseract barely saw it
  if (isGarbleToken(core)) return null;
  return lead + core + trail;
}

/** Post-process raw OCR text. `words` is Tesseract's word list
 *  ({text, confidence}) when available. Returns the cleaned text plus
 *  how many garbled tokens/lines were cleared, for the status line. */
export function postProcessOcrText(text, { words = null } = {}) {
  const confidences = new Map(); // folded token -> queue of confidences
  for (const w of words || []) {
    const key = foldEs(String(w?.text || "").replace(/[^\p{L}\p{N}]/gu, ""));
    if (!key || !Number.isFinite(w?.confidence)) continue;
    if (!confidences.has(key)) confidences.set(key, []);
    confidences.get(key).push(w.confidence);
  }
  const takeConfidence = (token) => {
    const key = foldEs(token.replace(/[^\p{L}\p{N}]/gu, ""));
    const queue = confidences.get(key);
    return queue?.length ? queue.shift() : null;
  };
  const normalized = String(text || "")
    .normalize("NFC")
    .replace(/[\u200b-\u200d\ufeff\ufffd]/g, "")
    .replace(/ﬁ/g, "fi").replace(/ﬂ/g, "fl").replace(/ﬀ/g, "ff")
    .replace(/ﬃ/g, "ffi").replace(/ﬄ/g, "ffl").replace(/ſ/g, "s")
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  // Join words hyphenated across line breaks.
  const rawLines = normalized.split(/\r?\n/);
  const joined = [];
  for (const line of rawLines) {
    const prev = joined[joined.length - 1];
    if (prev && /[\p{L}][-\u00ad]$/u.test(prev.trim()) &&
        /^\s*[\p{Ll}]/u.test(line))
      joined[joined.length - 1] =
        prev.trim().replace(/[-\u00ad]$/, "") + line.trim();
    else joined.push(line);
  }
  let removedTokens = 0, removedLines = 0;
  const outLines = [];
  for (const rawLine of joined) {
    const tokens = rawLine.replace(/\s+/g, " ").trim().split(" ")
      .filter(Boolean)
      // Keep a measurement together: "5.897 m" is one token, not a
      // number plus a stray single letter.
      .reduce((acc, token) => {
        if (/^(m|km|cm|mm|kg|g|l|ml|h|min|s)$/i.test(token) &&
            acc.length && /^\d/.test(acc[acc.length - 1]))
          acc[acc.length - 1] += token;
        else acc.push(token);
        return acc;
      }, []);
    if (!tokens.length) continue;
    const kept = [];
    let lineConfidences = [];
    for (const token of tokens) {
      const confidence = takeConfidence(token);
      if (confidence != null) lineConfidences.push(confidence);
      const cleaned = cleanToken(token, confidence);
      if (cleaned) kept.push(cleaned);
      else removedTokens++;
    }
    if (!kept.length) { removedLines++; continue; }
    const line = kept.join(" ")
      .replace(/\s+([.,;:!?%])/g, "$1")
      .replace(/([¿¡])\s+/g, "$1")
      .replace(/([.!?])(\p{Lu})/gu, "$1 $2");
    // A line that is only a count, clock, or symbol+count is chrome.
    if (/^[\d.,:%/ -]+$/.test(line) ||
        /^[^\p{L}\p{N}]*\d[\d.,]*[^\p{L}\p{N}]*$/u.test(line)) {
      removedLines++; removedTokens += kept.length; continue;
    }
    // Mostly-garble line: surviving fragments would mislead more than
    // dropping the line. (Single surviving real word in a short line
    // is kept — captions have one-word lines.)
    const keptRatio = kept.length / tokens.length;
    const avgConfidence = lineConfidences.length
      ? lineConfidences.reduce((a, b) => a + b, 0) / lineConfidences.length
      : null;
    if ((tokens.length >= 4 && keptRatio < 0.4) ||
        (avgConfidence != null && avgConfidence < 35 && keptRatio < 0.7)) {
      removedLines++; removedTokens += kept.length; continue;
    }
    if (outLines.length &&
        foldEs(outLines[outLines.length - 1]) === foldEs(line)) {
      removedLines++; continue; // OCR repeated the line
    }
    outLines.push(line);
  }
  return { text: outLines.join("\n").trim(), removedTokens, removedLines };
}

export function cleanOcrText(text, options) {
  return postProcessOcrText(text, options).text;
}

// TextDetector blocks -> reading order text, garble cleared.
export function textDetectorText(blocks) {
  return postProcessOcrText([...(blocks || [])]
    .sort((a, b) => (a.boundingBox?.y - b.boundingBox?.y) ||
      (a.boundingBox?.x - b.boundingBox?.x))
    .map((b) => b.rawValue || "").join("\n")).text;
}

export const SHARE_CACHE = "spanish-shared-v1";
export const SHARE_KEY = "shared-screenshot";
// Pending OCR job: the submitted screenshot is stashed before processing
// so a tab discard, crash, or service-worker update reload partway
// through OCR can restore the Read tab and resume instead of resetting
// home with the image lost. Attempts are capped so a screenshot that
// reliably kills the tab cannot loop forever.
export const OCR_JOB_CACHE = "spanish-ocr-job-v1";
export const OCR_JOB_KEY = "pending-screenshot";
export const OCR_JOB_META_KEY = "spanish-ocr-job-v1";
export const OCR_MAX_ATTEMPTS = 2;
export const OCR_RESUME_MAX_AGE_MS = 30 * 60 * 1000;
/** @param {{attempts?: number, ageMs?: number}} job */
export function ocrResumeDecision({ attempts = 0, ageMs = 0 } = {}) {
  if (attempts >= OCR_MAX_ATTEMPTS) return "stop";
  if (ageMs > OCR_RESUME_MAX_AGE_MS) return "stale";
  return "resume";
}

// --- Browser glue (not unit-tested; kept small) -------------------------

let tesseractPromise = null;
function loadTesseract() {
  if (globalThis.Tesseract?.createWorker) return Promise.resolve(globalThis.Tesseract);
  if (!tesseractPromise) {
    tesseractPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = TESSERACT_CDN.script;
      s.onload = () => globalThis.Tesseract?.createWorker
        ? resolve(globalThis.Tesseract)
        : reject(new Error("Tesseract loaded without createWorker"));
      s.onerror = () => { tesseractPromise = null;
        reject(new Error("Could not download the OCR engine")); };
      document.head.append(s);
    });
  }
  return tesseractPromise;
}

// Draw the image to a canvas: upscale, grayscale, invert dark-mode
// screenshots, stretch contrast. Returns a canvas Tesseract can read.
async function preprocess(file) {
  const bitmap = await createImageBitmap(file);
  const { width, height } = ocrTargetSize(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();
  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;
  const invert = shouldInvert(meanLuminance(d));
  for (let i = 0; i < d.length; i += 4) {
    let g = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    if (invert) g = 255 - g;
    g = Math.max(0, Math.min(255, (g - 128) * 1.25 + 128)); // contrast
    d[i] = d[i + 1] = d[i + 2] = g;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

const READY_KEY = "spanish-ocr-ready-v1";
const markReady = () => { try { localStorage.setItem(READY_KEY, "1"); } catch {} };
// True once the engine has downloaded successfully on this device.
// Survives reloads (workerPromise does not) — without this, offline
// OCR after a reload wrongly refused even with the engine cached.
export function ocrEngineReady() {
  if (workerPromise) return true;
  try { return localStorage.getItem(READY_KEY) === "1"; } catch { return false; }
}
// Every Tesseract logger status maps to visible progress; unmapped
// statuses used to leave the status line frozen, looking broken.
export function ocrProgressText(m) {
  const pct = Number.isFinite(m?.progress)
    ? ` ${Math.round(m.progress * 100)}%` : "";
  switch (m?.status) {
    case "recognizing text": return `Reading the screenshot…${pct}`;
    case "loading tesseract core":
    case "initializing tesseract":
      return `Starting the OCR engine…${pct}`;
    case "loading language traineddata":
      return `Downloading Spanish OCR data (first time only)…${pct}`;
    case "initializing api": return `Preparing Spanish OCR…${pct}`;
    default: return m?.status ? `${m.status}…${pct}` : null;
  }
}
export const OCR_TIMEOUT_MS = 180000;
function withTimeout(promise, ms, message) {
  return Promise.race([promise, new Promise((_, reject) =>
    setTimeout(() => reject(new Error(message)), ms))]);
}

// Script/worker/core load as no-cors requests the SW deliberately does
// not cache (opaque responses), so without this the engine was NOT
// actually offline after first use. Prefetch the exact assets with
// CORS fetches into the persistent OCR cache; the SW then serves them
// cache-first to script/importScripts/worker loads offline.
export function ocrPrefetchUrls(simd = true) {
  return [TESSERACT_CDN.script, TESSERACT_CDN.workerPath,
    `${TESSERACT_CDN.corePath}/tesseract-core-${simd ? "simd-" : ""}lstm.wasm.js`,
    `${TESSERACT_CDN.langPath}/${TESSERACT_CDN.lang}.traineddata.gz`];
}
function wasmSimd() {
  try {
    return WebAssembly.validate(new Uint8Array([
      0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0,
      10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
  } catch { return false; }
}
async function prefetchOcrAssets() {
  if (!globalThis.caches || !navigator.onLine) return;
  try {
    const cache = await caches.open(OCR_CACHE);
    await Promise.all(ocrPrefetchUrls(wasmSimd()).map(async (url) => {
      if (await cache.match(url)) return;
      const res = await fetch(url, { mode: "cors" });
      if (res.ok) await cache.put(url, res);
    }));
  } catch { /* best effort: online OCR still works without the cache */ }
}

let workerPromise = null;
async function tesseractWorker(onProgress) {
  if (!workerPromise) {
    workerPromise = withTimeout((async () => {
      await prefetchOcrAssets();
      const Tesseract = await loadTesseract();
      const worker = await Tesseract.createWorker(TESSERACT_CDN.lang, 1, {
        workerPath: TESSERACT_CDN.workerPath,
        corePath: TESSERACT_CDN.corePath,
        langPath: TESSERACT_CDN.langPath,
        logger: (m) => { const t = ocrProgressText(m); if (t) onProgress?.(t); },
      });
      markReady();
      return worker;
    })(), OCR_TIMEOUT_MS,
      "OCR engine download timed out — check the connection and try " +
      "again; it only downloads once, then works offline.")
      .catch((e) => { workerPromise = null; tesseractPromise = null; throw e; });
  }
  return workerPromise;
}

// Download/start the engine ahead of the first screenshot (Read tab
// open), so the wait is visible up front instead of after submitting.
export async function warmOcrEngine(onProgress) {
  if ("TextDetector" in globalThis) return { engine: "text-detector" };
  if (!navigator.onLine && !ocrEngineReady())
    throw new Error("OCR needs one online use first to download the " +
      "Spanish engine — after that it works offline.");
  await tesseractWorker(onProgress);
  return { engine: "tesseract" };
}

// OCR one image File/Blob. Tries TextDetector, falls through to
// Tesseract on empty/failure. onProgress(statusText). Resolves
// { text, engine, removedTokens, removedLines } — text is
// post-processed (garble cleared) and may be "" when nothing readable
// survived.
export async function ocrImage(file, { onProgress } = {}) {
  const plan = ocrPlan({
    hasTextDetector: "TextDetector" in globalThis,
    online: navigator.onLine,
    tesseractReady: ocrEngineReady(),
  });
  if (!plan.canOcr)
    throw new Error("OCR needs one online use first to download the " +
      "Spanish engine — after that it works offline.");
  for (const engine of plan.engines) {
    try {
      if (engine === "text-detector") {
        onProgress?.("Reading the screenshot on this device…");
        const bitmap = await createImageBitmap(file);
        const blocks = await new globalThis.TextDetector().detect(bitmap);
        bitmap.close?.();
        const cleaned = postProcessOcrText([...(blocks || [])]
          .sort((a, b) => (a.boundingBox?.y - b.boundingBox?.y) ||
            (a.boundingBox?.x - b.boundingBox?.x))
          .map((b) => b.rawValue || "").join("\n"));
        if (cleaned.text) return { ...cleaned, engine };
        continue; // empty: fall through to Tesseract
      }
      onProgress?.(plan.needsFirstDownload
        ? "Downloading the Spanish OCR engine (first time only)…"
        : "Reading the screenshot on this device…");
      // Sequential, not parallel: holding the decoded/preprocessed
      // image while the WASM engine downloads/initializes doubles the
      // memory peak that gets phone tabs discarded mid-OCR.
      const worker = await tesseractWorker(onProgress);
      const canvas = await preprocess(file);
      try {
        const { data } = await withTimeout(worker.recognize(canvas),
          OCR_TIMEOUT_MS,
          "OCR timed out on that image — try a tighter crop around " +
          "the Spanish text.");
        return { ...postProcessOcrText(data?.text,
          { words: data?.words }), engine };
      } finally {
        canvas.width = 0; canvas.height = 0; // release the bitmap
        // Release the WASM worker too; the cached engine restarts
        // quickly for the next screenshot without holding memory.
        workerPromise = null;
        try { await worker.terminate?.(); } catch {}
      }
    } catch (e) {
      if (engine === plan.engines[plan.engines.length - 1]) throw e;
    }
  }
  return { text: "", engine: plan.engines[plan.engines.length - 1] };
}

// Image from a paste/drop/share event, or null.
export function imageFromTransfer(transfer) {
  const files = transfer?.files ? [...transfer.files] : [];
  const file = files.find((f) => f.type?.startsWith("image/"));
  if (file) return file;
  const items = transfer?.items ? [...transfer.items] : [];
  const item = items.find((i) => i.type?.startsWith("image/"));
  return item?.getAsFile?.() || null;
}

function readJobMeta() {
  try { return JSON.parse(localStorage.getItem(OCR_JOB_META_KEY) || "null"); }
  catch { return null; }
}
/** Stash a screenshot before OCR starts. Returns the job id, or null
 *  when Cache Storage is unavailable (OCR still proceeds). */
export async function savePendingOcr(file, attempt = 1) {
  if (!globalThis.caches || !file) return null;
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  try {
    const cache = await caches.open(OCR_JOB_CACHE);
    await cache.put(OCR_JOB_KEY, new Response(file,
      { headers: { "Content-Type": file.type || "image/png" } }));
    try { localStorage.setItem(OCR_JOB_META_KEY, JSON.stringify(
      { id, attempt, startedAt: Date.now() })); } catch {}
    return id;
  } catch { return null; }
}
/** The interrupted OCR job, if any: {file, id, attempts, startedAt}. */
export async function loadPendingOcr() {
  if (!globalThis.caches) return null;
  try {
    const cache = await caches.open(OCR_JOB_CACHE);
    const hit = await cache.match(OCR_JOB_KEY);
    if (!hit) return null;
    const blob = await hit.blob();
    if (!blob.size) return null;
    const meta = readJobMeta() || {};
    return { file: blob, id: meta.id || null,
      attempts: meta.attempt || 1, startedAt: meta.startedAt || Date.now() };
  } catch { return null; }
}
/** Clear the pending job (only when it is still the same job). */
export async function clearPendingOcr(id = null) {
  const meta = readJobMeta();
  if (id && meta?.id && meta.id !== id) return;
  try { localStorage.removeItem(OCR_JOB_META_KEY); } catch {}
  try {
    const cache = await caches.open(OCR_JOB_CACHE);
    await cache.delete(OCR_JOB_KEY);
  } catch {}
}

// Screenshot shared into the installed PWA (manifest share_target; the
// service worker stashed it in SHARE_CACHE and redirected ?shared=1).
export async function takeSharedScreenshot() {
  if (!globalThis.caches) return null;
  const cache = await caches.open(SHARE_CACHE);
  const hit = await cache.match(SHARE_KEY);
  if (!hit) return null;
  const blob = await hit.blob();
  await cache.delete(SHARE_KEY);
  return blob.size ? blob : null;
}

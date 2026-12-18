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

// Upscale small screenshots (Tesseract wants ~300dpi-ish text), cap huge
// photos so a phone doesn't churn. Aspect preserved.
export function ocrTargetSize(width, height, { minWidth = 1600, maxWidth = 2600 } = {}) {
  if (!width || !height) return { width, height, scale: 1 };
  const scale = Math.min(maxWidth / width, Math.max(1, minWidth / width));
  return { width: Math.round(width * scale),
    height: Math.round(height * scale), scale };
}

// Clean OCR output without inventing text: trim line-edge junk, collapse
// blank runs, drop lines that are pure UI chrome noise (single symbols).
export function cleanOcrText(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => /[\p{L}\p{N}]/u.test(l))
    .join("\n")
    .trim();
}

// TextDetector blocks -> reading order text.
export function textDetectorText(blocks) {
  return cleanOcrText([...(blocks || [])]
    .sort((a, b) => (a.boundingBox?.y - b.boundingBox?.y) ||
      (a.boundingBox?.x - b.boundingBox?.x))
    .map((b) => b.rawValue || "").join("\n"));
}

export const SHARE_CACHE = "spanish-shared-v1";
export const SHARE_KEY = "shared-screenshot";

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

let workerPromise = null;
async function tesseractWorker(onProgress) {
  if (!workerPromise) {
    workerPromise = (async () => {
      const Tesseract = await loadTesseract();
      return Tesseract.createWorker(TESSERACT_CDN.lang, 1, {
        workerPath: TESSERACT_CDN.workerPath,
        corePath: TESSERACT_CDN.corePath,
        langPath: TESSERACT_CDN.langPath,
        logger: (m) => {
          if (m.status === "recognizing text")
            onProgress?.(`Reading the screenshot… ${Math.round(m.progress * 100)}%`);
          else if (/loading|downloading/.test(m.status || ""))
            onProgress?.("Downloading the Spanish OCR engine (first time only)…");
        },
      });
    })().catch((e) => { workerPromise = null; throw e; });
  }
  return workerPromise;
}

// OCR one image File/Blob. Tries TextDetector, falls through to
// Tesseract on empty/failure. onProgress(statusText). Resolves
// { text, engine } — text may be "" when nothing was readable.
export async function ocrImage(file, { onProgress } = {}) {
  const plan = ocrPlan({
    hasTextDetector: "TextDetector" in globalThis,
    online: navigator.onLine,
    tesseractReady: Boolean(workerPromise),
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
        const text = textDetectorText(blocks);
        if (text) return { text, engine };
        continue; // empty: fall through to Tesseract
      }
      onProgress?.(plan.needsFirstDownload
        ? "Downloading the Spanish OCR engine (first time only)…"
        : "Reading the screenshot on this device…");
      const [worker, canvas] = await Promise.all([
        tesseractWorker(onProgress), preprocess(file)]);
      const { data } = await worker.recognize(canvas);
      return { text: cleanOcrText(data?.text), engine };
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

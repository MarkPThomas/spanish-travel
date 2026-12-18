import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ocrPlan, shouldInvert, meanLuminance, ocrTargetSize,
  cleanOcrText, textDetectorText, isOcrAssetUrl, TESSERACT_CDN,
  OCR_CACHE, ocrProgressText, ocrEngineReady, ocrPrefetchUrls,
  SHARE_CACHE, SHARE_KEY } from "../ocr.js";

const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

test("engine plan: TextDetector fast path, Tesseract universal, no paste pretence", () => {
  // Chrome with flag / Play services: instant path first, WASM behind it.
  assert.deepEqual(
    ocrPlan({ hasTextDetector: true, online: true }).engines,
    ["text-detector", "tesseract"]);
  // Safari/Firefox/Chrome-without-flag: Tesseract reads the image itself.
  assert.deepEqual(ocrPlan({ online: true }).engines, ["tesseract"]);
  // Offline after first download: cached engine still OCRs.
  assert.deepEqual(
    ocrPlan({ online: false, tesseractReady: true }).engines, ["tesseract"]);
  // Offline, never downloaded, no TextDetector: honestly cannot OCR an
  // unselectable screenshot — paste is not claimed as the answer.
  const none = ocrPlan({ online: false });
  assert.equal(none.canOcr, false);
  assert.equal(ocrPlan({ online: true }).needsFirstDownload, true);
  assert.equal(
    ocrPlan({ online: true, tesseractReady: true }).needsFirstDownload, false);
});

test("dark-mode IG screenshots invert; light pages do not", () => {
  assert.equal(shouldInvert(20), true);   // white on black
  assert.equal(shouldInvert(240), false); // black on white
  const dark = new Uint8ClampedArray([10, 10, 10, 255, 20, 20, 20, 255]);
  const light = new Uint8ClampedArray([250, 250, 250, 255, 240, 240, 240, 255]);
  assert.ok(meanLuminance(dark, 1) < 110);
  assert.ok(meanLuminance(light, 1) > 200);
});

test("upscale small screenshots, cap huge photos, keep aspect", () => {
  assert.deepEqual(ocrTargetSize(800, 1600),
    { width: 1600, height: 3200, scale: 2 });
  const big = ocrTargetSize(4000, 3000);
  assert.equal(big.width, 2600);
  assert.equal(big.height, 1950);
  assert.equal(ocrTargetSize(2000, 1000).scale, 1);
});

test("cleaning drops UI-chrome noise lines, keeps Spanish", () => {
  assert.equal(
    cleanOcrText("  La cumbre   está despejada \n♥ 123\n·\n¡Vamos!  \n\n"),
    "La cumbre está despejada\n♥ 123\n¡Vamos!");
  assert.equal(textDetectorText([
    { rawValue: "segunda línea", boundingBox: { x: 0, y: 40 } },
    { rawValue: "primera línea", boundingBox: { x: 0, y: 10 } },
  ]), "primera línea\nsegunda línea");
});

test("pinned Spanish Tesseract CDN; SW caches only OCR assets cross-origin", () => {
  assert.equal(TESSERACT_CDN.lang, "spa");
  assert.match(TESSERACT_CDN.script, /tesseract\.js@5\.1\.1/);
  assert.equal(isOcrAssetUrl(TESSERACT_CDN.script), true);
  assert.equal(isOcrAssetUrl(
    "https://tessdata.projectnaptha.com/4.0.0/spa.traineddata.gz"), true);
  assert.equal(isOcrAssetUrl("https://cdn.jsdelivr.net/npm/react"), false);
  assert.equal(isOcrAssetUrl("https://example.com/tesseract.js"), false);
});

test("wiring: submit/paste/drop/share all OCR; SW v34 precaches ocr.js", () => {
  const app = read("app.js"), html = read("index.html"),
    sw = read("sw.js"), manifest = JSON.parse(read("manifest.webmanifest"));
  assert.match(app, /from "\.\/ocr\.js"/);
  assert.match(app, /runOcr\(file\)/);
  assert.match(app, /addEventListener\("paste"/);
  assert.match(app, /addEventListener\("drop"/);
  assert.match(app, /takeSharedScreenshot/);
  // The old dead end is gone: no "paste from Google Lens" instruction.
  assert.doesNotMatch(app, /Google Lens/);
  assert.doesNotMatch(html, /where the browser exposes on-device OCR/);
  assert.match(html, /share a screenshot/);
  assert.match(sw, /spanish-app-v34/);
  assert.match(sw, /"ocr\.js"/);
  assert.match(sw, /share-target/);
  assert.ok(sw.includes(SHARE_CACHE) && sw.includes(SHARE_KEY));
  // Installed PWA appears in Android share sheet for images (IG -> app).
  assert.equal(manifest.share_target.method, "POST");
  assert.equal(manifest.share_target.enctype, "multipart/form-data");
  assert.deepEqual(manifest.share_target.params.files[0].name, "screenshot");
  assert.ok(manifest.share_target.params.files[0].accept.includes("image/*"));
});

test("native: ML Kit OCR + image picker + Read tab (SDK 53 versions)", () => {
  const ocr = read("mobile/src/ocr.ts"),
    screen = read("mobile/src/screens/ReadScreen.tsx"),
    app = read("mobile/App.tsx"),
    pkg = JSON.parse(read("mobile/package.json")),
    appJson = JSON.parse(read("mobile/app.json"));
  assert.match(ocr, /@infinitered\/react-native-mlkit-text-recognition/);
  assert.match(ocr, /recognizeText\(uri\)/);
  assert.match(ocr, /launchImageLibraryAsync/);
  assert.match(ocr, /launchCameraAsync/);
  assert.match(screen, /pickScreenshotAndOcr/);
  assert.match(app, /"Read"/);
  assert.equal(pkg.dependencies["expo-image-picker"], "~16.1.4");
  assert.equal(
    pkg.dependencies["@infinitered/react-native-mlkit-text-recognition"],
    "^4.0.0");
  assert.ok(JSON.stringify(appJson.expo.plugins).includes("expo-image-picker"));
});

test("v34: engine cache survives app updates; ready survives reload", () => {
  const sw = read("sw.js"), app = read("app.js"), ocr = read("ocr.js");
  // Engine lives in its own persistent cache, preserved on activate —
  // in the versioned shell cache every update wiped the download.
  assert.equal(OCR_CACHE, "spanish-ocr-v1");
  assert.match(sw, /const OCR_CACHE = "spanish-ocr-v1"/);
  assert.match(sw, /k !== OCR_CACHE/);
  assert.match(sw, /caches\.open\(OCR_CACHE\)/);
  assert.doesNotMatch(sw, /caches\.open\(CACHE\)\.then\(async \(cache\) => \{\s*const hit = await cache\.match\(e\.request\)/);
  // No-cors script loads pass through online (opaque SW responses can
  // break worker scripts); cached copies still serve offline.
  assert.match(sw, /e\.request\.mode === "no-cors"/);
  // Ready flag persists across reloads so offline OCR is not refused
  // after the engine already downloaded once.
  assert.match(ocr, /localStorage\.setItem\(READY_KEY/);
  assert.match(ocr, /tesseractReady: ocrEngineReady\(\)/);
  assert.equal(ocrEngineReady(), false); // node: no storage, no worker
  // Warm-up on Read tab open + visible progress for every status.
  assert.match(app, /warmOcrEngine/);
  assert.match(app, /if \(view === "read"\) warmReadOcr\(\);/);
  assert.match(ocrProgressText({ status: "loading language traineddata", progress: 0.5 }), /50%/);
  assert.match(ocrProgressText({ status: "initializing api", progress: 1 }), /Preparing/);
  assert.match(ocrProgressText({ status: "recognizing text", progress: 0.25 }), /25%/);
  assert.match(ocr, /OCR_TIMEOUT_MS/);
  // Offline claim is real: script/worker/core/lang prefetched (CORS)
  // into the persistent cache, since no-cors loads bypass SW caching.
  const urls = ocrPrefetchUrls(true);
  assert.equal(urls.length, 4);
  assert.match(urls[2], /tesseract-core-simd-lstm\.wasm\.js$/);
  assert.match(urls[3], /spa\.traineddata\.gz$/);
  assert.match(ocrPrefetchUrls(false)[2], /tesseract-core-lstm\.wasm\.js$/);
  assert.match(ocr, /prefetchOcrAssets/);
});

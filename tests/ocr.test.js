import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ocrPlan, shouldInvert, meanLuminance, ocrTargetSize,
  cleanOcrText, postProcessOcrText, textDetectorText, isOcrAssetUrl,
  TESSERACT_CDN,
  OCR_CACHE, ocrProgressText, ocrEngineReady, ocrPrefetchUrls,
  SHARE_CACHE, SHARE_KEY, OCR_JOB_CACHE, ocrResumeDecision }
  from "../ocr.js";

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

test("upscale small screenshots, cap pixels so phone tabs survive", () => {
  const small = ocrTargetSize(800, 1600);
  assert.ok(small.width > 800 && small.height > 1600);
  assert.ok(small.width * small.height <= 3200000);
  // Tall phone screenshot: old 1600px-wide upscale was >5MP and got
  // the tab discarded/reloaded partway through OCR.
  const tall = ocrTargetSize(1080, 2400);
  assert.ok(tall.width * tall.height <= 3200000, JSON.stringify(tall));
  assert.ok(Math.max(tall.width, tall.height) <= 2800);
  const big = ocrTargetSize(4000, 3000);
  assert.ok(big.width <= 2200 && big.width * big.height <= 3200000);
  assert.equal(ocrTargetSize(2000, 1000).scale, 1);
});

test("cleaning drops UI-chrome noise lines, keeps Spanish", () => {
  assert.equal(
    cleanOcrText("  La cumbre   está despejada \n♥ 123\n·\n¡Vamos!  \n\n"),
    "La cumbre está despejada\n¡Vamos!");
  assert.equal(textDetectorText([
    { rawValue: "segunda línea", boundingBox: { x: 0, y: 40 } },
    { rawValue: "primera línea", boundingBox: { x: 0, y: 10 } },
  ]), "primera línea\nsegunda línea");
});

test("post-processing clears garble, repairs confusions, keeps legit text", () => {
  const raw = [
    "| La curnbre está despejada | xkzq",
    "♥ 1.234",
    "12:45",
    "El glaciar tiene grietas y la montana se ve cerca del arbol",
    "rnrn ||| zxqw bbbb",
    "¡Vamos al campamento base!",
    "El invierno es eterno y el claro gobierno de Quito",
    "#Huayhuash @octavio.s.o 5.897 m ASEGUIM",
    "esta si mas rio",
    "La corda-",
    "da llega mañana",
    "La cordada llega mañana",
  ].join("\n");
  const { text, removedTokens, removedLines } = postProcessOcrText(raw);
  assert.equal(text, [
    "La cumbre está despejada", // rn->m repair lands on a known word
    "El glaciar tiene grietas y la montaña se ve cerca del árbol",
    "¡Vamos al campamento base!",
    // Real rn/cl words and proper names are never "repaired" away.
    "El invierno es eterno y el claro gobierno de Quito",
    "#Huayhuash @octavio.s.o 5.897 m ASEGUIM",
    "esta si mas río", // ambiguous accents stay; unambiguous río restored
    "La cordada llega mañana", // hyphen join; duplicate line cleared
  ].join("\n"));
  assert.ok(removedTokens >= 8 && removedLines >= 3,
    `${removedTokens} tokens / ${removedLines} lines cleared`);
  // Look-alike digits repair only onto known words; mush is dropped.
  assert.equal(cleanOcrText("h0la, ¿c0mo estás? abc123 xyz"),
    "hola, ¿como estás?");
  // English translation lines in a caption survive Spanish garble rules.
  assert.equal(
    cleanOcrText("The strength of the team reached the summit at dawn"),
    "The strength of the team reached the summit at dawn");
  // Tesseract confidence: barely-seen unknown words are cleared,
  // confident and known words stay.
  const conf = postProcessOcrText("La cumbre xyzabc despejada", {
    words: [{ text: "La", confidence: 95 },
      { text: "cumbre", confidence: 90 },
      { text: "xyzabc", confidence: 10 },
      { text: "despejada", confidence: 88 }],
  });
  assert.equal(conf.text, "La cumbre despejada");
  assert.equal(conf.removedTokens, 1);
  // Wiring: both engines post-process; status reports cleared count.
  const ocr = read("ocr.js"), app = read("app.js");
  assert.match(ocr, /postProcessOcrText\(data\?\.text,\s*\{ words: data\?\.words \}\)/);
  assert.match(app, /cleared \$\{removedTokens\} garbled fragment/);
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

test("wiring: submit/paste/drop/share all OCR; SW v35 precaches ocr.js", () => {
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
  assert.match(sw, /spanish-app-v92/);
  assert.match(sw, /"ocr\.js"/);
  assert.match(sw, /share-target/);
  assert.ok(sw.includes(SHARE_CACHE) && sw.includes(SHARE_KEY));
  // Installed PWA appears in Android share sheet for images (IG -> app).
  assert.equal(manifest.share_target.method, "POST");
  assert.equal(manifest.share_target.enctype, "multipart/form-data");
  assert.deepEqual(manifest.share_target.params.files[0].name, "screenshot");
  assert.ok(manifest.share_target.params.files[0].accept.includes("image/*"));
});

test("native: exact PWA WebView shell (ML Kit removed, PWA OCR)", () => {
  const ocr = read("mobile/src/ocr.ts"),
    screen = read("mobile/src/screens/ReadScreen.tsx"),
    app = read("mobile/App.tsx"),
    pkg = JSON.parse(read("mobile/package.json")),
    appJson = JSON.parse(read("mobile/app.json"));
  assert.doesNotMatch(ocr, /@infinitered\/react-native-mlkit-text-recognition/);
  assert.match(ocr, /pickScreenshotAndOcr/);
  assert.match(screen, /pickScreenshotAndOcr/);
  assert.match(app, /Pwa/); assert.doesNotMatch(app, /ReviewScreen/);
  // Minimal SDK 52 shell (altitude's known-good versions): no dead
  // native modules — audio/image-picker/speech/sqlite/dev-client broke
  // the EAS Gradle build Dec 28, 2026.
  assert.deepEqual(Object.keys(pkg.dependencies).sort(),
    ["expo", "expo-asset", "expo-status-bar", "react", "react-native", "react-native-webview"]);
  assert.equal(pkg.dependencies.expo, "~52.0.0");
  assert.deepEqual(appJson.expo.plugins, ["expo-asset"]);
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

test("v35: OCR reset recovery — stash, resume cap, deferred SW reload", () => {
  const sw = read("sw.js"), app = read("app.js"), ocr = read("ocr.js");
  assert.equal(OCR_JOB_CACHE, "spanish-ocr-job-v1");
  assert.match(sw, /k !== OCR_JOB_CACHE/); // job survives app updates
  assert.equal(ocrResumeDecision({ attempts: 1, ageMs: 1000 }), "resume");
  assert.equal(ocrResumeDecision({ attempts: 2, ageMs: 1000 }), "stop");
  assert.equal(ocrResumeDecision({ attempts: 1, ageMs: 31 * 60 * 1000 }),
    "stale");
  // Screenshot stashed BEFORE processing; cleared on done/failure;
  // init recovers it onto Read instead of resetting home.
  assert.match(app, /const jobId = await savePendingOcr\(file, attempt\);/);
  assert.ok(app.indexOf("savePendingOcr(file, attempt)") <
    app.indexOf("await ocrImage(file"));
  assert.match(app, /await clearPendingOcr\(jobId\);/);
  assert.match(app, /recoverPendingOcr\(\)\.catch/);
  assert.match(app, /Recovered your screenshot after the app reset/);
  // Active view + Read text survive a reload.
  assert.match(app, /sessionStorage\.setItem\("spanish-active-view", view\)/);
  assert.match(app, /sessionStorage\.getItem\("spanish-active-view"\)/);
  assert.match(app, /sessionStorage\.setItem\("spanish-read-text", text\)/);
  // SW update never reloads mid-OCR, but being on Read alone must not
  // defer it forever: that stranded the old shell (missing tooltip
  // definitions) while tapping OCR words. Draft+view restore on init.
  assert.match(app, /if \(ocrBusy \|\| ocrWarmPromise\) \{/);
  assert.doesNotMatch(app, /ocrWarmPromise \|\| activeView === "read"/);
  assert.doesNotMatch(app, /activeView !== "read"\)\s*\n?\s*location\.reload/);
  assert.match(app, /pendingSwReload = true;/);
  assert.match(app, /function maybeApplySwReload\(\)/);
  // Memory: sequential worker->preprocess, canvas+worker released,
  // recognize itself timed out.
  assert.doesNotMatch(ocr, /Promise\.all\(\[\s*tesseractWorker/);
  assert.match(ocr, /canvas\.width = 0; canvas\.height = 0;/);
  assert.match(ocr, /worker\.terminate/);
  assert.match(ocr, /withTimeout\(worker\.recognize\(canvas\)/);
});

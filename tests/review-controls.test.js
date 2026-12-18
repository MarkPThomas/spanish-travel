import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const html = read("index.html"), app = read("app.js"), css = read("styles.css");
const mock = read("preview/mock-native.js"), sw = read("sw.js");

test("preview footer reserves its real height instead of hiding the app", () => {
  assert.match(mock, /position:fixed;bottom:0/);
  assert.match(mock, /getBoundingClientRect\(\)\.height/);
  assert.match(mock, /document\.body\.style\.paddingBottom/);
  assert.match(mock, /scrollPaddingBottom/);
  assert.match(mock, /ResizeObserver/);
  assert.match(mock, /addEventListener\('resize', reserveBarSpace\)/);
});

test("speech speed is tappable buttons and a manual choice plays exactly", () => {
  assert.equal((html.match(/class="tts-rate" data-rate=/g) || []).length, 8);
  assert.doesNotMatch(html, /<select class="tts-rate"/);
  assert.match(app, /btn\.addEventListener\("click"/);
  assert.match(app, /autoAdvance: false/);
  assert.match(app, /speakPrompt\(settings\.ttsRate\)/);
  assert.match(app, /\$\("#btn-tts"\)\.addEventListener\("click", \(\) => current && speakPrompt\(settings\.ttsRate\)\)/);
  assert.match(css, /\.tts-rate\.active/);
});

test("flashcard answer submission is explicit for chosen or typed answers", () => {
  assert.match(html, /id="btn-reveal" class="primary">Submit answer<\/button>/);
  assert.match(html, /choose above or type it, then submit/);
  assert.match(html, /How did you do\? Tap one to continue\./);
  assert.match(app, /aria-pressed="false" data-option=/);
  assert.match(app, /x\.setAttribute\("aria-pressed", String\(x === b\)\)/);
  assert.match(app, /\$\("#attempt"\)\.addEventListener\("keydown"/);
  assert.match(app, /e\.key === "Enter"/);
  assert.match(css, /#select-options button\.active/);
  assert.match(sw, /spanish-app-v14/);
});

test("native phone shell: footer clearance, exact rate buttons, submit", () => {
  const mobile = (name) => read(`mobile/${name}`);
  const appTsx = mobile("App.tsx"), review = mobile("src/screens/ReviewScreen.tsx");
  const settings = mobile("src/screens/SettingsScreen.tsx"), theme = mobile("src/theme.ts");
  assert.match(theme, /screenContent: \{ paddingBottom: 112 \}/);
  assert.match(review, /contentContainerStyle=\{ui\.screenContent\}/);
  assert.match(settings, /contentContainerStyle=\{ui\.screenContent\}/);
  assert.match(appTsx, /minHeight: 52/);
  assert.match(review, /const speakPrompt = \(rate = state\.settings\.ttsRate\)/);
  assert.match(review, /autoAdvance: false/);
  assert.match(review, /speakPrompt\(ttsRate\)/);
  assert.doesNotMatch(review, /rate: entry\.ttsRate/);
  assert.match(settings, /label="Speech speed"/);
  assert.match(review, /Choose an answer, then tap Submit answer below\./);
  assert.match(review, /label="Submit answer"/);
  assert.match(review, /onSubmitEditing=\{\(\) => setRevealed\(true\)\}/);
  assert.match(review, /How did you do\? Tap one to continue\./);
});

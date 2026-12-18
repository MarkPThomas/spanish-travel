import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DOUBLE_TAP_MS, isDoubleTap } from "../learn.js";
import { CATEGORIES, CATEGORY_GROUPS } from "../deck.js";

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
  assert.match(sw, /spanish-app-v30/);
});

test("double-tap/click on the same list choice auto-submits", () => {
  assert.equal(DOUBLE_TAP_MS, 500);
  assert.equal(isDoubleTap(null, "water", 1000), false);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "water", 1499), true);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "water", 1500), true);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "water", 1501), false);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "fire", 1100), false);
  assert.match(app, /select: "What does this mean\? Tap the answer; double-tap to submit\."/);
  assert.match(app, /const submit = isDoubleTap\(lastOptionTap, b\.dataset\.option, now\) &&\s+!\$\("#btn-reveal"\)\.hidden;/);
  assert.match(app, /lastOptionTap = submit \? null : \{ option: b\.dataset\.option, at: now \};\s+if \(submit\) \$\("#btn-reveal"\)\.click\(\);/);
  assert.match(app, /confidence = 3; hintsUsed = 0; lastOptionTap = null;/);
  assert.match(css, /#select-options button\{touch-action:manipulation;user-select:none;-webkit-user-select:none;/);
});

test("categories: alphabetical hierarchy in every picker", () => {
  const labels = CATEGORY_GROUPS.map((g) => g.label);
  assert.deepEqual(labels, [...labels].sort(), "groups alphabetical");
  for (const group of CATEGORY_GROUPS)
    assert.deepEqual(group.categories, [...group.categories].sort(),
      `${group.label} categories alphabetical`);
  const grouped = CATEGORY_GROUPS.flatMap((g) => g.categories);
  assert.deepEqual([...grouped].sort(), [...CATEGORIES, "grammar"].sort(),
    "every category exactly once");
  assert.equal(new Set(grouped).size, grouped.length);
  // One shared optgroup populator for Review, Browse, and Match pickers.
  assert.match(app, /function populateCategorySelect\(select/);
  assert.match(app, /<optgroup label="\$\{group\.label\}">/);
  assert.match(app, /populateCategorySelect\(reviewCategorySelect, \{ counts: true \}\);/);
  assert.match(app, /populateCategorySelect\(filter\);/);
  assert.match(app, /populateCategorySelect\(matchCategory, \{/);
});

test("difficulty indicator dial is visible on the flashcard", () => {
  const challenge = html.slice(html.indexOf('id="challenge"'), html.indexOf('id="answer"'));
  assert.ok(challenge.indexOf('id="difficulty-dial"') <
    challenge.indexOf('id="card-es"'), "dial visible before the word");
  assert.ok(challenge.indexOf('id="difficulty-dial"') <
    challenge.indexOf('class="card-details"'), "dial not hidden in a fold");
  assert.match(html, /id="difficulty-needle"/);
  assert.match(html, /id="difficulty-label">Difficulty 1\/4<\/span>/);
  assert.match(app, /const difficulty = Math\.min\(4, Math\.max\(1, current\.difficulty \|\| 1\)\);/);
  assert.match(app, /`Difficulty \$\{difficulty\}\/4`/);
  assert.match(app, /rotate\(\$\{-67\.5 \+ \(difficulty - 1\) \* 45\} 50 48\)/);
  assert.match(css, /\.difficulty-dial\{flex:0 0 92px/);
  assert.match(css, /#difficulty-needle\{[^}]*transition:transform/);
  assert.match(sw, /spanish-app-v30/);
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

test("flashcard has no nested scroll: constants/secondary collapse", () => {
  // Session-constant setup is one closed fold above the card.
  assert.match(html, /<details class="session-settings">\s+<summary>Session settings<\/summary>/);
  assert.ok(html.indexOf('class="session-settings"') < html.indexOf('id="review-category"'));
  assert.ok(html.indexOf('id="dialect-settings"') < html.indexOf('id="queue-info"'));
  assert.ok(html.indexOf('class="tts-speed"') < html.indexOf('id="queue-info"'));
  // Per-card essentials visible; badges/options/answer extras expandable.
  assert.match(html, /<article id="card" class="card review-card"/);
  assert.match(html, /<details class="card-details"><summary>Card details<\/summary>/);
  assert.match(html, /<details class="card-options"><summary>Options · confidence: Certain<\/summary>/);
  assert.match(html, /<details class="answer-details"><summary>Example, variants & note<\/summary>/);
  assert.ok(html.indexOf('id="card-en"') < html.indexOf('class="answer-details"'));
  assert.ok(html.indexOf('id="card-example"') > html.indexOf('class="answer-details"'));
  // Certain is the definite default, known or not.
  assert.match(html, /<button data-conf="3" class="active">Certain<\/button>/);
  assert.match(app, /confidence = 3; hintsUsed = 0;/);
  // No frame, fixed height, sticky card, or inner scroll anywhere.
  assert.doesNotMatch(html + css + app, /review-frame|card-body/);
  assert.doesNotMatch(css, /\.review-card\{[^}]*overflow/);
  assert.doesNotMatch(css, /\.review-card\{[^}]*(position:sticky|height:)/);
  assert.match(css, /\.review-card\{padding:18px;scroll-margin-top:8px\}/);
  // Page scrolls once to the card top on each swap instead.
  assert.equal((app.match(/\$\("#card"\)\.scrollIntoView\(\{ block: "start" \}\);/g) || []).length, 2);
  assert.match(sw, /spanish-app-v30/);
});

test("word and choices are first and visible in the challenge", () => {
  const challenge = html.slice(html.indexOf('id="challenge"'), html.indexOf('id="answer"'));
  // Prompt word + answer choices precede every fold/tool/input, and are
  // not nested inside a collapsed details element.
  assert.ok(challenge.indexOf('id="card-prompt-label"') < challenge.indexOf('id="card-es"'));
  assert.ok(challenge.indexOf('id="card-es"') < challenge.indexOf('id="select-options"'));
  assert.ok(challenge.indexOf('id="select-options"') < challenge.indexOf('class="card-details"'));
  assert.ok(challenge.indexOf('id="select-options"') < challenge.indexOf('card-tools'));
  assert.ok(challenge.indexOf('id="select-options"') < challenge.indexOf('id="attempt"'));
  assert.doesNotMatch(challenge.slice(0, challenge.indexOf('id="select-options"')), /<details/);
  // Render unhides the challenge before secondary UI and populates both
  // the prompt word and (for select cards) the choice buttons.
  assert.match(app, /Core challenge first[\s\S]*?\$\("#challenge"\)\.hidden = false;/);
  assert.match(app, /optsEl\.hidden = format !== "select";/);
  assert.match(app, /\$\("#card-es"\)\.textContent =/);
  assert.match(css, /#select-options:not\(\[hidden\]\)\{display:flex\}/);
  // A stale shell without the Options fold cannot throw before render.
  assert.match(app, /function setOptionsSummary\(text\) \{\s+const summary = document\.querySelector\("\.card-options summary"\);\s+if \(summary\) summary\.textContent = text;/);
  assert.doesNotMatch(app, /querySelector\("\.card-options summary"\)\.textContent/);
  assert.match(sw, /spanish-app-v30/);
});

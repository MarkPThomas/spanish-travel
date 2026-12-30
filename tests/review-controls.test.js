import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DOUBLE_TAP_MS, isDoubleTap } from "../learn.js";
import { CATEGORIES, CATEGORY_GROUPS } from "../deck.js";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const html = read("index.html"), app = read("app.js"), css = read("styles.css");
const sw = read("sw.js");

test("no sticky footer: altitude mock-native bar is not in the language app", () => {
  // The bar Mark saw (Alt ft / Snapshot / Test notification) was the
  // altitude app's preview mock carried into this app; it is gone, and
  // nothing in the Spanish shell is fixed/sticky to the viewport bottom.
  assert.doesNotMatch(html + app + css, /mock-native|Mock native|mn-alt|mn-snap/);
  assert.doesNotMatch(css, /position:\s*fixed/); assert.match(css, /header\{position:sticky/);
  assert.doesNotMatch(html, /position:fixed/);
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

test("flashcard submission is dynamic-scored, no self-grade interruption", () => {
  assert.match(html, /id="btn-reveal" class="primary">Submit answer<\/button>/);
  assert.match(html, /id="btn-next" class="primary" hidden>Next card<\/button>/);
  assert.doesNotMatch(html, /How did you do|data-grade|data-conf|confidence/);
  assert.match(app, /scoreAttempt\(\{ targets: answerTargets\(\)/);
  assert.match(app, /applyScore\(sessionScore, result\.score, points\)/);
  assert.match(app, /aria-pressed="false" data-option=/);
  assert.match(app, /x\.setAttribute\("aria-pressed", String\(x === b\)\)/);
  assert.match(app, /\$\("#attempt"\)\.addEventListener\("keydown"/);
  assert.match(app, /e\.key === "Enter"/);
  assert.match(css, /#select-options button\.active/);
  assert.match(sw, /spanish-app-v93/);
});

test("double-tap/click on the same list choice auto-submits", () => {
  assert.equal(DOUBLE_TAP_MS, 900);
  assert.equal(isDoubleTap(null, "water", 1000), false);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "water", 1499), true);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "water", 1500), true);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "water", 1901), false);
  assert.equal(isDoubleTap({ option: "water", at: 1000 }, "fire", 1100), false);
  assert.match(app, /What does this mean\? Tap the answer; double-tap to submit\./);
  assert.match(app, /const submit = isDoubleTap\(lastOptionTap, b\.dataset\.option, now\) &&\s+!\$\("#btn-reveal"\)\.hidden;/);
  assert.match(app, /lastOptionTap = submit \? null : \{ option: b\.dataset\.option, at: now \};\s+if \(submit\) \$\("#btn-reveal"\)\.click\(\);/);
  assert.match(app, /hintsUsed = 0; lastOptionTap = null; selectedOption = null;/);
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
  const card = html.slice(html.indexOf('id="card"'), html.indexOf('id="answer"'));
  assert.ok(card.indexOf('id="difficulty-dial"') <
    card.indexOf('id="card-es"'), "dial visible before the word");
  assert.ok(card.indexOf('id="difficulty-dial"') <
    card.indexOf('class="card-details"'), "dial not hidden in a fold");
  // Persistent bar above the challenge: dual-needle dial stays visible
  // through submit/result too — full black needle for the current
  // question, blue needle for the next, dragged left/right.
  assert.ok(html.indexOf('class="difficulty-bar"') <
    html.indexOf('id="challenge"'));
  assert.match(html, /id="difficulty-needle"/);
  assert.match(html, /id="future-difficulty-needle"/);
  assert.match(html, /id="difficulty-label">Word 1\/4 · Next 1\/4<\/span>/);
  assert.match(app, /difficultyBreakdown\(current\.card, mode\)/);
  assert.doesNotMatch(app, /targetDifficulty/);
  assert.match(app, /nextDifficultyLabel\(currentTotal, pendingNextDifficulty, plan\)/);
  assert.match(app, /difficultyAngle\(breakdown\.word\)/);
  assert.match(app, /difficultyAngle\(futureDisplayTotal\)/);
  assert.match(css, /\.difficulty-dial\{flex:0 0 138px/);
  assert.match(css, /#difficulty-needle\{stroke:#000[^}]*transition:transform/);
  assert.match(css, /#future-difficulty-needle\{stroke:#2563eb[^}]*transition:transform/);
  assert.match(sw, /spanish-app-v93/);
});

test("native phone shell: footer clearance, exact rate buttons, submit", () => {
  const mobile = (name) => read(`mobile/${name}`);
  const appTsx = mobile("App.tsx"), review = mobile("src/screens/ReviewScreen.tsx");
  const settings = mobile("src/screens/SettingsScreen.tsx"), theme = mobile("src/theme.ts");
  assert.match(theme, /screenContent: \{ paddingBottom: 112 \}/);
  assert.match(review, /contentContainerStyle=\{ui\.screenContent\}/);
  assert.match(settings, /contentContainerStyle=\{ui\.screenContent\}/);
  assert.match(appTsx, /Pwa/); // exact PWA WebView, no native tab bar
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
  assert.match(html, /<details class="answer-details"><summary>Example, variants & note<\/summary>/);
  assert.ok(html.indexOf('id="card-en"') < html.indexOf('class="answer-details"'));
  assert.ok(html.indexOf('id="card-example"') > html.indexOf('class="answer-details"'));
  // Score counter sits beside the difficulty dial; session mode
  // toggles sit beneath the card, flippable mid-session without
  // opening the settings fold.
  assert.ok(html.indexOf('id="difficulty-dial"') <
    html.indexOf('id="session-score"'));
  assert.ok(html.indexOf('id="session-score"') <
    html.indexOf('id="challenge"'));
  assert.ok(html.indexOf('id="card"') <
    html.indexOf('class="session-modes"'));
  assert.match(css, /\.session-score\{flex:1 1 170px/);
  // No frame, fixed height, sticky card, or inner scroll anywhere.
  assert.doesNotMatch(html + css + app, /review-frame|card-body/);
  assert.doesNotMatch(css, /\.review-card\{[^}]*overflow/);
  assert.doesNotMatch(css, /\.review-card\{[^}]*(position:sticky|height:)/);
  assert.match(css, /\.review-card\{padding:18px;scroll-margin-top:8px\}/);
  // Page scrolls once to the instructions top on each swap, keeping
  // instructions and the card in view; modes stay beneath the card.
  assert.equal((app.match(/\$\("#review-instructions"\)\?\.scrollIntoView\(\{ block: "start" \}\);/g) || []).length, 2);
  assert.match(sw, /spanish-app-v93/);
});

test("word and choices are first and visible in the challenge", () => {
  const challenge = html.slice(html.indexOf('id="challenge"'), html.indexOf('id="answer"'));
  // Prompt word + answer choices precede every fold/tool/input, and are
  // not nested inside a collapsed details element.
  assert.equal(challenge.indexOf('id="card-prompt-label"'), -1,
    "prompt instruction lives above the card, not in it");
  assert.ok(challenge.indexOf('id="card-es"') < challenge.indexOf('id="select-options"'));
  assert.ok(challenge.indexOf('id="select-options"') < challenge.indexOf('class="card-details"'));
  assert.ok(challenge.indexOf('id="select-options"') < challenge.indexOf('card-tools'));
  assert.ok(challenge.indexOf('id="select-options"') < challenge.indexOf('id="attempt"'));
  assert.doesNotMatch(challenge.slice(0, challenge.indexOf('id="select-options"')), /<details/);
  // Render unhides the challenge before secondary UI and populates both
  // the prompt word and (for select cards) the choice buttons.
  assert.match(app, /Core challenge first[\s\S]*?\$\("#challenge"\)\.hidden = false;/);
  assert.match(app, /optsEl\.hidden = mode\.response !== "choose";/);
  assert.match(app, /\$\("#attempt-wrap"\)\.hidden = mode\.response !== "write";/);
  assert.match(app, /\$\("#btn-mic"\)\.hidden = mode\.response !== "speak";/);
  assert.match(app, /\$\("#card-es"\)\.textContent =/);
  assert.match(css, /#select-options:not\(\[hidden\]\)\{display:flex\}/);
  assert.match(sw, /spanish-app-v93/);
});

test("instructions above card, score beside difficulty, modes beneath", () => {
  const instructions = html.indexOf('id="review-instructions"');
  const modes = html.indexOf('class="session-modes"');
  const queue = html.indexOf('id="queue-info"');
  const card = html.indexOf('id="card"');
  const cardEnd = html.indexOf('</article>', card);
  assert.ok(instructions > -1 && instructions < queue);
  assert.ok(queue < card && cardEnd < modes);
  const above = html.slice(instructions, card);
  for (const id of ["card-prompt-label", "next-difficulty-preview"])
    assert.ok(above.includes(`id="${id}"`), `${id} above card`);
  assert.match(above, /Drag the word-difficulty/);
  assert.equal(above.includes('class="session-modes"'), false);
  const below = html.slice(modes, html.indexOf('id="review-done"'));
  for (const group of ["Delivery", "Recall", "Response"])
    assert.ok(below.includes(`aria-label="${group}"`), `${group} grouped`);
  assert.ok(below.indexOf('aria-label="Delivery"') <
    below.indexOf('aria-label="Recall"'));
  assert.ok(below.indexOf('aria-label="Recall"') <
    below.indexOf('aria-label="Response"'));
  const difficultyBar = html.slice(html.indexOf('class="difficulty-bar"'),
    html.indexOf('id="challenge"'));
  assert.ok(difficultyBar.indexOf('id="difficulty-dial"') <
    difficultyBar.indexOf('id="session-score"'),
    "score beside difficulty dial");
  const cardHtml = html.slice(card, cardEnd);
  for (const banned of ["card-prompt-label", "next-difficulty-preview",
      "difficulty-drag-hint", "Drag the word-difficulty",
      "Type it from scratch", "Your association"])
    assert.equal(cardHtml.includes(banned), false,
      `${banned} extracted from card`);
  assert.doesNotMatch(app, /Tap Say it and answer|write it in Spanish|write the English meaning/);
  assert.match(css, /\.review-instructions\{[^}]*scroll-margin-top:8px\}/);
  assert.match(sw, /spanish-app-v93/);
});

test("update path bypasses HTTP cache and version is visible", () => {
  assert.match(app, /register\("sw\.js", \{ updateViaCache: "none" \}\)/);
  assert.match(app, /visibilitychange/);
  assert.match(app, /btn-check-update/);
  assert.match(html, /id="app-version">v93</);
  assert.match(html, /id="btn-check-update"/);
});

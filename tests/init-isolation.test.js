// Regression (Dec 17 2026, Mark: "You removed the word & choices..."):
// init rendered browse/grammar/passage/IG/match BEFORE startSession(),
// unguarded — any throw there (mixed-version shell, empty verb select)
// left the flashcard word and choices blank while static HTML showed.
// Init must isolate secondary renders and always start the session.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

class El {
  constructor(id = "") {
    this.id = id; this.dataset = {}; this.style = {};
    this._text = ""; this._html = ""; this.hidden = false;
    this.disabled = false; this.value = ""; this.checked = false;
    const s = new Set();
    this.classList = {
      add: (...c) => c.forEach((x) => s.add(x)),
      remove: (...c) => c.forEach((x) => s.delete(x)),
      toggle: (c, f) => { f ? s.add(c) : s.delete(c); },
      contains: (c) => s.has(c),
    };
  }
  set textContent(v) { this._text = String(v); }
  get textContent() { return this._text; }
  set innerHTML(v) { this._html = String(v); }
  get innerHTML() { return this._html; }
  addEventListener() {} setAttribute() {} getAttribute() { return null; }
  insertAdjacentHTML(_pos, h) { this._html += h; }
  scrollIntoView() {} focus() {} click() {}
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
}

test("init populates word + choices even when grammar select is empty", async () => {
  const els = {};
  for (const m of html.matchAll(/id="([^"]+)"/g)) els[m[1]] = new El(m[1]);
  // Mixed shell: v36 app.js against a cached shell without the dial /
  // badge elements (Mark, Dec 18: "No words, dial not interactive").
  // renderCard must still populate the word and choices.
  for (const id of ["difficulty-dial", "difficulty-needle",
    "future-difficulty-needle", "difficulty-label",
    "next-difficulty-preview", "card-category", "card-country",
    "card-format", "card-area", "card-mode", "card-support"])
    delete els[id];
  // Deliberately leave #grammar-verb value "" — the mixed-shell state
  // that made renderGrammar throw "unknown verb" before startSession.
  const conf = ["1", "2", "3"].map((c) => { const e = new El(); e.dataset.conf = c; return e; });
  const grades = ["again", "hard", "good", "easy"].map((g) => { const e = new El(); e.dataset.grade = g; return e; });
  const tabs = ["review", "match", "browse", "grammar", "read", "stats"]
    .map((v) => { const e = new El(); e.dataset.view = v; return e; });
  const summary = new El();
  globalThis.document = {
    querySelector: (s) => s.startsWith("#") ? (els[s.slice(1)] || null)
      : s.includes("summary") ? summary : new El(),
    querySelectorAll: (s) => s === ".tab" ? tabs
      : s === "[data-conf]" ? conf : s === "[data-grade]" ? grades : [],
    createElement: () => new El(),
  };
  Object.defineProperty(globalThis, "navigator", {
    value: { onLine: true, language: "en-US" }, configurable: true,
  });
  globalThis.addEventListener = () => {};
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };

  await import("../app.js");
  await new Promise((r) => setTimeout(r, 300));

  assert.notEqual(els["card-es"].textContent, "", "word populated");
  assert.notEqual(els["card-prompt-label"].textContent, "", "prompt populated");
  assert.equal(els["select-options"].hidden, false, "choices visible");
  assert.match(els["select-options"].innerHTML, /data-option=/, "choices rendered");
  assert.match(els["queue-info"].textContent, /card\(s\) left/, "session started");
});

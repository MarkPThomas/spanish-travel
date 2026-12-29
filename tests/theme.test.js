import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");

// Mark, Dec 28: follow system theme everywhere — browser PWA and
// native WebView both light/dark via prefers-color-scheme.
test("system theme everywhere v90", () => {
  const html = read("index.html");
  assert.match(html, /<meta name="color-scheme" content="light dark">/);
  assert.match(html, /theme-color" media="\(prefers-color-scheme: light\)"/);
  assert.match(html, /theme-color" media="\(prefers-color-scheme: dark\)"/);
  assert.match(html, /id="app-version">v90</);
  assert.match(read("sw.js"), /spanish-app-v90/);
  const css = read("styles.css");
  assert.match(css, /color-scheme:light dark/);
  assert.match(css, /@media \(prefers-color-scheme:dark\)/);
  const cfg = JSON.parse(read("mobile/app.json")).expo;
  assert.equal(cfg.userInterfaceStyle, "automatic");
  assert.match(read("mobile/App.tsx"), /useColorScheme/);
  assert.match(read("mobile/App.tsx"), /StatusBar style="auto"/);
  const pwa = read("mobile/src/screens/Pwa.tsx");
  assert.match(pwa, /forceDarkOn=\{false\}/);
  assert.match(pwa, /useColorScheme/);
  const bundle = read("mobile/scripts/bundle-pwa.js");
  assert.doesNotMatch(bundle, /color-scheme:dark;--bg:#101418/);
  const pwaHtml = read("mobile/src/pwaHtml.ts");
  assert.match(pwaHtml, /prefers-color-scheme:dark/);
  assert.doesNotMatch(pwaHtml, /--warn:#ff7b72;--card:#1a2129/);
});

function lum(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map(c => c + c).join("");
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const vars = block => Object.fromEntries(
  [...block.matchAll(/--([\w-]+):(#[0-9a-fA-F]+)/g)].map(m => [m[1], m[2]]));

test("light and dark palettes meet WCAG AA text contrast", () => {
  const css = read("styles.css");
  const light = vars(css.match(/:root\{([^}]*)}/)[1]);
  const dark = { ...light, ...vars(css.match(
    /@media \(prefers-color-scheme:dark\)\{:root\{([^}]*)}/)[1]) };
  for (const [name, v] of [["light", light], ["dark", dark]]) {
    assert.ok(contrast(v.ink, v.bg) >= 4.5, `${name} ink/bg`);
    assert.ok(contrast(v.ink, v.card) >= 4.5, `${name} ink/card`);
    assert.ok(contrast(v.muted, v.card) >= 4.5, `${name} muted/card`);
    assert.ok(contrast(v["accent-ink"], v.card) >= 4.5, `${name} accent-ink/card`);
    assert.ok(contrast("#ffffff", v.accent) >= 4.5, `${name} white on accent`);
  }
});

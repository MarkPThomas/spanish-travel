import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SONGS, timedLines, songDuration, lineAtTime, positionAtTime,
  scoreKaraoke, karaokePoints, parseLyrics, applyTapSync, validSong,
  lyricLookupLinks } from "../songs.js";
test("built-in songs are traditional/public-domain with translations", () => {
  assert.ok(SONGS.length >= 8);
  for (const s of SONGS) { assert.ok(validSong(s), s.id);
    assert.match(s.origin, /Traditional|public domain/i, s.id);
    assert.ok(s.lines.every(l => l.en && l.dur > 0), s.id); }
});
test("timing: line/word position for bouncing ball", () => {
  const s = SONGS[0]; const ls = timedLines(s);
  assert.equal(ls[0].start, 0); assert.equal(ls[1].start, ls[0].dur);
  assert.equal(songDuration(s), ls[ls.length-1].end);
  assert.equal(lineAtTime(s, 0), 0); assert.equal(lineAtTime(s, ls[1].start + .1), 1);
  assert.deepEqual(positionAtTime(s, 0), { line: 0, word: 0, done: false });
  assert.equal(positionAtTime(s, 9999).done, true);
  const mid = positionAtTime(s, ls[0].start + ls[0].dur * .9);
  assert.ok(mid.word > 0);
});
test("karaoke scoring: recall, missed words, no-vocal bonus", () => {
  const s = SONGS[1];
  const full = s.lines.map(l => l.es).join(" ");
  assert.equal(scoreKaraoke(s, full).score, 1);
  const half = scoreKaraoke(s, s.lines[0].es);
  assert.ok(half.score > 0 && half.score < 0.6 && half.missed.length > 0);
  assert.equal(scoreKaraoke(s, "").score, 0);
  assert.ok(karaokePoints(s, 1, { vocals: false }) > karaokePoints(s, 1, { vocals: true }));
});
test("own song: parse lyrics + tap-sync timings", () => {
  const parsed = parseLyrics("Primera línea\n\nSegunda línea\nTercera", "Mine");
  assert.equal(parsed.lines.length, 3); assert.ok(validSong(parsed));
  const synced = applyTapSync(parsed, [2, 6.5]);
  assert.equal(synced.lines[0].start, 2); assert.equal(synced.lines[0].dur, 4.5);
  assert.equal(synced.lines[2].start, 10.5);
  assert.equal(lineAtTime(synced, 7), 1);
});
test("lyric lookup links out to Genius/Musixmatch/Letras", () => {
  const links = lyricLookupLinks("Cielito lindo");
  assert.deepEqual(links.map(l => l.site), ["Genius", "Musixmatch", "Letras"]);
  assert.match(links[0].url, /^https:\/\/genius\.com\/search\?q=Cielito%20lindo$/);
  assert.match(links[1].url, /musixmatch\.com\/search\/Cielito%20lindo$/);
  assert.match(links[2].url, /letras\.com\/\?q=Cielito%20lindo$/);
  assert.deepEqual(lyricLookupLinks(""), []);
});
test("songs UI wiring v75", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const id of ["view-songs","song-select","song-vocals","song-novocals",
    "song-highlight","song-hide","song-lyrics","btn-song-play","btn-song-mic",
    "custom-song-audio","custom-song-lyrics","btn-song-tap","song-lookup"])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /v75</); assert.match(sw, /spanish-app-v75/);
  assert.match(sw, /"songs\.js"/);
  assert.match(app, /scoreKaraoke/); assert.match(app, /lyricLookupLinks/);
  assert.match(app, /awardStudy\(\{points:pts/);
});

// @ts-check
// Song lyrics + karaoke — pure module, no DOM/storage.
// Built-in songs are traditional / public-domain only (folk songs,
// children's songs, 19th-century verse). No licensed audio ships:
// the "vocal track" is device TTS sung/spoken line by line, the
// "no vocals" track is a generated WebAudio backing melody, and
// users can load their own audio file + lyrics with tap-sync timing.
import { normalizeText } from "./speech.js";

const L = (es, en, dur = 4) => ({ es, en, dur });
export const SONGS = [
  { id: "los-pollitos", title: "Los pollitos dicen", origin: "Traditional children's song",
    category: "animals", difficulty: 1, lines: [
      L("Los pollitos dicen pío, pío, pío", "The little chicks say peep, peep, peep"),
      L("cuando tienen hambre, cuando tienen frío", "when they are hungry, when they are cold"),
      L("La gallina busca el maíz y el trigo", "The hen looks for corn and wheat"),
      L("les da la comida y les presta abrigo", "she gives them food and lends them shelter"),
      L("Bajo sus dos alas, acurrucaditos", "Under her two wings, all snuggled up"),
      L("duermen los pollitos hasta el otro día", "the little chicks sleep until the next day")] },
  { id: "arroz-con-leche", title: "Arroz con leche", origin: "Traditional children's song",
    category: "food", difficulty: 1, lines: [
      L("Arroz con leche, me quiero casar", "Rice pudding, I want to get married"),
      L("con una señorita de la capital", "with a young lady from the capital"),
      L("Que sepa coser, que sepa bordar", "Who knows how to sew, who knows how to embroider"),
      L("que sepa abrir la puerta para ir a jugar", "who knows how to open the door to go out and play")] },
  { id: "de-colores", title: "De colores", origin: "Traditional Mexican folk song",
    category: "nature", difficulty: 2, lines: [
      L("De colores, de colores se visten los campos en la primavera", "In colors, in colors the fields dress in springtime", 6),
      L("De colores, de colores son los pajaritos que vienen de afuera", "In colors, in colors are the little birds that come from outside", 6),
      L("De colores, de colores es el arcoíris que vemos lucir", "In colors, in colors is the rainbow we see shining", 6),
      L("Y por eso los grandes amores de muchos colores me gustan a mí", "And so great loves of many colors are what I like", 6)] },
  { id: "cielito-lindo", title: "Cielito lindo", origin: "Quirino Mendoza, 1882 (public domain)",
    category: "entertainment", difficulty: 2, lines: [
      L("De la sierra morena, cielito lindo, vienen bajando", "From the dark mountain range, my dear, they come down", 5),
      L("un par de ojitos negros, cielito lindo, de contrabando", "a pair of little black eyes, my dear, smuggled in", 5),
      L("Ay, ay, ay, ay, canta y no llores", "Ay, ay, ay, ay, sing and don't cry", 5),
      L("porque cantando se alegran, cielito lindo, los corazones", "because by singing, my dear, hearts are gladdened", 5)] },
  { id: "la-cucaracha", title: "La cucaracha", origin: "Traditional Mexican folk song",
    category: "animals", difficulty: 1, lines: [
      L("La cucaracha, la cucaracha, ya no puede caminar", "The cockroach, the cockroach, can no longer walk", 5),
      L("porque no tiene, porque le falta, una patita de atrás", "because it doesn't have, because it's missing, a little back leg", 5)] },
  { id: "guantanamera", title: "Guantanamera", origin: "Verses by José Martí (d. 1895, public domain)",
    category: "nature", difficulty: 3, lines: [
      L("Yo soy un hombre sincero de donde crece la palma", "I am a sincere man from where the palm tree grows", 5),
      L("y antes de morirme quiero echar mis versos del alma", "and before I die I want to pour out the verses of my soul", 5),
      L("Guantanamera, guajira guantanamera", "Girl from Guantánamo, country girl from Guantánamo", 5),
      L("Mi verso es de un verde claro y de un carmín encendido", "My verse is light green and bright crimson", 5),
      L("mi verso es un ciervo herido que busca en el monte amparo", "my verse is a wounded deer seeking shelter in the hills", 5)] },
  { id: "las-mananitas", title: "Las mañanitas", origin: "Traditional Mexican birthday song",
    category: "feelings", difficulty: 2, lines: [
      L("Estas son las mañanitas que cantaba el rey David", "These are the morning songs King David used to sing", 5),
      L("hoy por ser día de tu santo, te las cantamos a ti", "today, because it is your saint's day, we sing them to you", 5),
      L("Despierta, mi bien, despierta, mira que ya amaneció", "Wake up, my love, wake up, see that dawn has broken", 5),
      L("ya los pajarillos cantan, la luna ya se metió", "the little birds are already singing, the moon has already set", 5)] },
  { id: "a-la-rorro", title: "A la rorró, niño", origin: "Traditional lullaby",
    category: "feelings", difficulty: 1, lines: [
      L("A la rorró, niño, a la rorró, ya", "Hush-a-bye, baby, hush-a-bye now"),
      L("duérmete, mi niño, y duérmete ya", "sleep, my baby, and sleep now"),
      L("Este niño lindo se quiere dormir", "This pretty baby wants to sleep"),
      L("y el pícaro sueño no quiere venir", "and roguish sleep does not want to come")] },
];
export const songById = (id) => SONGS.find((s) => s.id === id) || null;

/** Lines with cumulative start times (seconds). Explicit `start` wins. */
export function timedLines(song) {
  let t = 0;
  return (song?.lines || []).map((l) => {
    const start = Number.isFinite(l.start) ? l.start : t;
    const dur = Number.isFinite(l.dur) && l.dur > 0 ? l.dur : 4;
    t = Math.max(t, start + dur);
    return { ...l, start, dur, end: start + dur };
  });
}
export const songDuration = (song) => {
  const ls = timedLines(song); return ls.length ? ls[ls.length - 1].end : 0;
};
/** Index of line active at time t (last line started), -1 before first. */
export function lineAtTime(song, t) {
  const ls = timedLines(song); let idx = -1;
  ls.forEach((l, i) => { if (t >= l.start) idx = i; });
  return idx;
}
export const wordsOf = (line) => String(line?.es || line || "").split(/\s+/).filter(Boolean);
/** Word timings inside a line, proportional to word length. */
export function wordTimings(line) {
  const words = wordsOf(line);
  const weights = words.map((w) => Math.max(2, normalizeText(w).length));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let t = line.start || 0;
  return words.map((word, i) => {
    const dur = (line.dur || 4) * weights[i] / total;
    const out = { word, index: i, start: t, end: t + dur }; t += dur; return out;
  });
}
/** {line, word} indices active at time t for ball/section highlight. */
export function positionAtTime(song, t) {
  const ls = timedLines(song); const li = lineAtTime(song, t);
  if (li < 0) return { line: -1, word: -1, done: false };
  const line = ls[li];
  if (t >= songDuration(song)) return { line: li, word: wordsOf(line).length - 1, done: true };
  const wt = wordTimings(line);
  let wi = 0; wt.forEach((w, i) => { if (t >= w.start) wi = i; });
  return { line: li, word: wi, done: false };
}

/** Karaoke scoring: how much of the lyric the singer actually produced.
 *  Word-recall with multiplicity, order bonus via longest common run.
 *  Returns 0..1 score + per-word hit flags for display. */
export function scoreKaraoke(song, transcript) {
  const target = (song?.lines || []).flatMap((l) => wordsOf(l).map(normalizeText)).filter(Boolean);
  const heard = normalizeText(transcript).split(" ").filter(Boolean);
  if (!target.length) return { score: 0, hits: 0, total: 0, missed: [], heardWords: heard.length };
  const pool = new Map();
  for (const w of heard) pool.set(w, (pool.get(w) || 0) + 1);
  let hits = 0; const missed = [];
  for (const w of target) {
    if ((pool.get(w) || 0) > 0) { pool.set(w, pool.get(w) - 1); hits += 1; }
    else missed.push(w);
  }
  const recall = hits / target.length;
  // Precision: extra/garbled words drag a little, never below recall*0.7.
  const precision = heard.length ? Math.min(1, hits / heard.length) : 0;
  const score = Math.round((recall * 0.8 + recall * precision * 0.2) * 100) / 100;
  return { score, hits, total: target.length, missed: [...new Set(missed)].slice(0, 12),
    heardWords: heard.length,
    verdict: score >= 0.85 ? "great" : score >= 0.6 ? "close" : score >= 0.35 ? "keep-trying" : "no-match" };
}
/** Points for a karaoke run: harder song + no-vocal testing pays more. */
export function karaokePoints(song, score, { vocals = true } = {}) {
  const base = 10 + (song?.difficulty || 1) * 5;
  return Math.round(base * score * (vocals ? 1 : 1.5) * 10) / 10;
}

// ---- User's own audio + lyrics (tap-sync) -------------------------------
/** Parse pasted lyrics: one line per row, optional "EN | ES" or "ES | EN"? No:
 *  plain Spanish lines; blank rows are section breaks (skipped). */
export function parseLyrics(text, title = "My song") {
  const lines = String(text || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    .map((es) => ({ es, en: "", dur: 4 }));
  return { id: `custom-${Date.now().toString(36)}`, title: title.trim() || "My song",
    origin: "Your audio + lyrics", category: "entertainment", difficulty: 2,
    custom: true, lines };
}
/** Apply tap times (seconds, one per line tapped) as explicit starts;
 *  untapped trailing lines continue at 4s spacing. Durations fill gaps. */
export function applyTapSync(song, taps) {
  const lines = (song.lines || []).map((l, i) => ({ ...l }));
  (taps || []).forEach((t, i) => { if (lines[i] && Number.isFinite(t)) lines[i].start = Math.max(0, t); });
  let prev = 0;
  lines.forEach((l, i) => {
    if (!Number.isFinite(l.start)) l.start = i === 0 ? 0 : prev + 4;
    if (i > 0 && l.start < lines[i - 1].start) l.start = lines[i - 1].start;
    prev = l.start;
  });
  lines.forEach((l, i) => {
    const next = lines[i + 1];
    l.dur = next ? Math.max(0.5, next.start - l.start) : (l.dur || 4);
  });
  return { ...song, lines };
}
export const validSong = (s) => !!s && Array.isArray(s.lines) && s.lines.length > 0 &&
  s.lines.every((l) => typeof l.es === "string" && l.es.trim());

/** Lyric lookup links out (search pages — lyrics themselves are not
 *  copied into the app). For built-in traditional songs and for a
 *  user's own song title alike. */
export function lyricLookupLinks(title) {
  const q = encodeURIComponent(String(title || "").trim());
  if (!q) return [];
  return [
    { site: "Genius", url: `https://genius.com/search?q=${q}` },
    { site: "Musixmatch", url: `https://www.musixmatch.com/search/${q}` },
    { site: "Letras", url: `https://www.letras.com/?q=${q}` },
  ];
}

// ---- Imported MP3s: ID3 tags, LRC, online lyric lookup ------------------
// Audio + any lyrics found stay on the device (IndexedDB in app.js);
// nothing here is committed or uploaded. Transcribing sung audio is
// deliberately not attempted — unreliable; a future backend/Whisper
// step could add it. Lyrics come from embedded tags, an online lookup
// the user triggers, or paste/edit.
const decodeText = (bytes, encoding) => {
  const enc = ["iso-8859-1", "utf-16", "utf-16be", "utf-8"][encoding] || "utf-8";
  try { return new TextDecoder(enc).decode(bytes).replace(/\0+$/g, "").trim(); }
  catch { return ""; }
};
/** Parse ID3v2.3/v2.4 (TIT2 title, TPE1 artist, USLT lyrics) from the
 *  head of an MP3; falls back to ID3v1 title/artist at the file tail.
 *  Takes Uint8Array (head) and optional Uint8Array tail. */
export function parseId3(head, tail = null) {
  const out = { title: "", artist: "", lyrics: "", genre: "" };
  const b = head instanceof Uint8Array ? head : new Uint8Array(head || []);
  if (b.length > 10 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    const major = b[3];
    const tagSize = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) |
      ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
    let p = 10; const end = Math.min(b.length, 10 + tagSize);
    while (p + 10 <= end) {
      const id = String.fromCharCode(...b.slice(p, p + 4));
      if (!/^[A-Z0-9]{4}$/.test(id)) break;
      const size = major >= 4
        ? ((b[p + 4] & 0x7f) << 21) | ((b[p + 5] & 0x7f) << 14) |
          ((b[p + 6] & 0x7f) << 7) | (b[p + 7] & 0x7f)
        : (b[p + 4] << 24) | (b[p + 5] << 16) | (b[p + 6] << 8) | b[p + 7];
      if (size <= 0 || p + 10 + size > b.length + size) break;
      const frame = b.slice(p + 10, Math.min(end, p + 10 + size));
      if (frame.length) {
        if (id === "TIT2") out.title = decodeText(frame.slice(1), frame[0]);
        else if (id === "TPE1") out.artist = decodeText(frame.slice(1), frame[0]);
        else if (id === "TCON") out.genre = decodeText(frame.slice(1), frame[0]).replace(/^\(\d+\)\s*/,"");
        else if (id === "USLT" && frame.length > 4) {
          // encoding + language(3) + descriptor(null-terminated) + text
          const wide = frame[0] === 1 || frame[0] === 2;
          let q = 4;
          if (wide) { while (q + 1 < frame.length && (frame[q] || frame[q + 1])) q += 2; q += 2; }
          else { while (q < frame.length && frame[q]) q += 1; q += 1; }
          out.lyrics = decodeText(frame.slice(q), frame[0]);
        }
      }
      p += 10 + size;
    }
  }
  if ((!out.title || !out.artist) && tail && tail.length >= 128) {
    const t = tail.slice(tail.length - 128);
    if (t[0] === 0x54 && t[1] === 0x41 && t[2] === 0x47) { // "TAG"
      out.title ||= decodeText(t.slice(3, 33), 0);
      out.artist ||= decodeText(t.slice(33, 63), 0);
    }
  }
  return out;
}
/** Parse LRC synced lyrics -> lines with explicit starts, or null. */
export function parseLrc(text) {
  const lines = [];
  for (const row of String(text || "").split(/\r?\n/)) {
    const stamps = [...row.matchAll(/\[(\d+):(\d{1,2})(?:[.:](\d{1,3}))?\]/g)];
    if (!stamps.length) continue;
    const es = row.replace(/\[[^\]]*\]/g, "").trim();
    if (!es) continue;
    for (const m of stamps) {
      const frac = m[3] ? Number(m[3]) / 10 ** m[3].length : 0;
      lines.push({ es, en: "", start: Number(m[1]) * 60 + Number(m[2]) + frac, dur: 4 });
    }
  }
  if (!lines.length) return null;
  lines.sort((a, b) => a.start - b.start);
  lines.forEach((l, i) => {
    const next = lines[i + 1];
    l.dur = next ? Math.max(0.5, next.start - l.start) : 4;
  });
  return lines;
}
/** Lyrics text (plain or LRC) -> timed lines. */
export function lyricsToLines(text) {
  return parseLrc(text) || parseLyrics(text).lines;
}
/** LRCLIB (free, no key) lookup URL for a title/artist; the fetch is
 *  user-triggered and the result is stored locally only. */
export function lrclibUrl(title, artist) {
  const t = String(title || "").trim(), a = String(artist || "").trim();
  if (!t) return "";
  const q = new URLSearchParams({ track_name: t });
  if (a) q.set("artist_name", a);
  return `https://lrclib.net/api/get?${q}`;
}
/** LRCLIB response -> {lines, synced} or null. Synced (LRC) wins. */
export function parseLrclib(json) {
  if (!json || typeof json !== "object") return null;
  const synced = json.syncedLyrics && parseLrc(json.syncedLyrics);
  if (synced) return { lines: synced, synced: true };
  if (json.plainLyrics) return { lines: parseLyrics(json.plainLyrics).lines, synced: false };
  return null;
}
/** Build the stored record for an imported file (audio blob attached
 *  by app.js). Lyrics may be empty — playable, add lyrics later. */
export function importedSong({ id, title, artist, fileName, lyricsText, lyricsSource, genre, playlist, lines }) {
  const clean = (s) => String(s || "").trim();
  const fromFile = clean(fileName).replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  return {
    id: id || `imported-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title: clean(title) || fromFile || "Imported song",
    artist: clean(artist),
    origin: clean(genre) || "Mine · imported",
    genre: clean(genre), playlist: clean(playlist),
    category: "entertainment", difficulty: 2, custom: true, imported: true,
    lyricsSource: lyricsSource || (lyricsText ? "embedded" : "none"),
    lines: lines || (lyricsText ? lyricsToLines(lyricsText) : []),
  };
}

// ---- Playlist files (.m3u/.m3u8/.pls) -----------------------------------
// Android's audio picker is one flat list with no paths, so a playlist
// file is the map: parse its track list, then auto-match the MP3s the
// user selects (files or a whole folder) against it. Playlist and audio
// stay on the device; nothing is uploaded or committed.
const baseName = (p) => String(p || "").split(/[\\/]/).pop().trim();
/** Parse .m3u/.m3u8 (EXTINF artist/title) or .pls (File/Title/Length)
 *  playlist text -> [{path, fileName, title, artist, duration}]. */
export function parsePlaylist(text, fileName = "") {
  const src = String(text || "").replace(/^\uFEFF/, "");
  const tracks = [];
  if (/\.pls$/i.test(fileName) || /^\s*\[playlist\]/i.test(src)) {
    const files = {}, titles = {}, lengths = {};
    for (const row of src.split(/\r?\n/)) {
      const m = row.match(/^\s*(File|Title|Length)(\d+)\s*=\s*(.*)$/i);
      if (!m) continue;
      const [, kind, n, val] = m;
      if (/file/i.test(kind)) files[n] = val.trim();
      else if (/title/i.test(kind)) titles[n] = val.trim();
      else lengths[n] = Number(val) || 0;
    }
    for (const n of Object.keys(files).sort((a, b) => a - b)) {
      const path = files[n]; if (!path) continue;
      let title = titles[n] || "", artist = "";
      const dash = title.match(/^(.+?)\s+-\s+(.+)$/);
      if (dash) { artist = dash[1].trim(); title = dash[2].trim(); }
      tracks.push({ path, fileName: baseName(path), title, artist,
        duration: lengths[n] || 0 });
    }
    return tracks;
  }
  let pending = null;
  for (const row of src.split(/\r?\n/)) {
    const line = row.trim();
    if (!line) continue;
    if (line.startsWith("#EXTINF:")) {
      const m = line.match(/^#EXTINF:\s*(-?\d+(?:\.\d+)?)[^,]*,\s*(.*)$/) ||
        line.match(/^#EXTINF:\s*(-?\d+(?:\.\d+)?)\s*(.*)$/);
      let title = (m?.[2] || "").trim(), artist = "";
      const dash = title.match(/^(.+?)\s+-\s+(.+)$/);
      if (dash) { artist = dash[1].trim(); title = dash[2].trim(); }
      pending = { title, artist, duration: Math.max(0, Number(m?.[1]) || 0) };
    } else if (line.startsWith("#")) {
      continue;
    } else {
      tracks.push({ path: line, fileName: baseName(line),
        title: pending?.title || "", artist: pending?.artist || "",
        duration: pending?.duration || 0 });
      pending = null;
    }
  }
  return tracks;
}
/** Accent/case/punctuation-insensitive key; drops extension and a
 *  leading track number ("01 - ", "1. ") so iTunes/iSyncr names match. */
export function playlistKey(name) {
  return normalizeText(baseName(name).replace(/\.[^.]+$/, ""))
    .replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ")
    .replace(/^\d{1,3}\s+/, "").trim();
}
/** Match playlist tracks to selected files ([{name, webkitRelativePath}]).
 *  Exact filename first, then artist+title, then title alone, each file
 *  used once. Returns {matched:[{track,file}], unmatchedTracks,
 *  unmatchedFiles}. */
export function matchPlaylist(tracks, files) {
  const pool = [...(files || [])];
  const take = (pred) => {
    const i = pool.findIndex(pred);
    return i < 0 ? null : pool.splice(i, 1)[0];
  };
  const fileKeys = (f) => [playlistKey(f.name),
    playlistKey(f.webkitRelativePath || "")].filter(Boolean);
  const matched = [], unmatchedTracks = [];
  for (const track of tracks || []) {
    const nameKey = playlistKey(track.fileName || track.path);
    const titleKey = playlistKey(track.title);
    const artistKey = playlistKey(track.artist);
    const file =
      (nameKey && take((f) => fileKeys(f).includes(nameKey))) ||
      (titleKey && artistKey && take((f) => {
        const k = fileKeys(f).join(" ");
        return k.includes(titleKey) && k.includes(artistKey);
      })) ||
      (titleKey && take((f) => fileKeys(f).some((k) =>
        k === titleKey || k.endsWith(` ${titleKey}`)))) ||
      null;
    if (file) matched.push({ track, file });
    else unmatchedTracks.push(track);
  }
  return { matched, unmatchedTracks, unmatchedFiles: pool };
}

/** Best-guess timing for untimed lines: weight by syllable-ish length,
 *  spread over the vocal portion (skip ~8% intro, end ~97%). */
export function estimateTiming(lines, durationSec) {
  const ls = (lines || []).filter((l) => l && l.es);
  if (!ls.length) return [];
  if (ls.every((l) => Number.isFinite(l.start))) return ls;
  const dur = Number(durationSec) > 20 ? Number(durationSec) : ls.length * 4;
  const start0 = dur * 0.08, span = dur * 0.89;
  const w = ls.map((l) => Math.max(3, (normalizeText(l.es).match(/[aeiou]+/g) || []).length + wordsOf(l).length));
  const total = w.reduce((a, b) => a + b, 0);
  let t = start0;
  return ls.map((l, i) => { const d = span * w[i] / total;
    const out = { ...l, start: Math.round(t * 10) / 10, dur: Math.round(d * 10) / 10, estimated: true };
    t += d; return out; });
}
/** Free no-key translation endpoint (MyMemory), per line, es->en. */
export const translateUrl = (text) =>
  `https://api.mymemory.translated.net/get?q=${encodeURIComponent(String(text||"").slice(0,450))}&langpair=es|en`;
export function parseTranslation(json) {
  const t = json?.responseData?.translatedText;
  return typeof t === "string" && t.trim() && !/INVALID|QUERY LENGTH/i.test(t) ? t.trim() : "";
}
/** General group for a song: hierarchical tag words collapse to a broad
 *  bucket (traditional/pop/rock/...) so the picker stays short. */
export function songGroup(song) {
  const tag = normalizeText(`${song?.genre || ""} ${song?.origin || ""}`);
  for (const g of ["traditional","children","folk","pop","rock","rap","hip hop","salsa","reggaeton","cumbia","ranchera","mariachi","ballad","jazz","classical"])
    if (tag.includes(g)) return g === "children" ? "traditional · children's" : g;
  return song?.custom ? "mine · imported" : "built-in";
}
export function songGroups(songs) {
  const m = new Map();
  for (const s of songs || []) {
    const keys = ["All songs", s.custom ? "Mine" : "Built-in", songGroup(s),
      s.artist ? `Artist · ${s.artist}` : null,
      s.playlist ? `Playlist · ${s.playlist}` : null].filter(Boolean);
    for (const k of keys) m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()].map(([name, count]) => ({ name, count }))
    .sort((a, b) => (a.name === "All songs" ? -1 : b.name === "All songs" ? 1 : a.name.localeCompare(b.name)));
}
export const songInGroup = (song, group) => !group || group === "All songs" ||
  (group === "Mine" ? !!song.custom : group === "Built-in" ? !song.custom :
   group.startsWith("Artist · ") ? song.artist === group.slice(9) :
   group.startsWith("Playlist · ") ? song.playlist === group.slice(11) :
   songGroup(song) === group);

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

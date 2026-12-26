// Pure helpers for the opt-in ingested-words sync Edge Function.
// Rows are the user's own lazily-ingested vocabulary (OCR/lyrics),
// upserted by id; nothing is sent until the user opts in in the app.
export function validateBatch(body) {
  if (!body || typeof body !== "object") return "JSON body required";
  if (!Array.isArray(body.words) || !body.words.length)
    return "words[] required";
  if (body.words.length > 500) return "max 500 words per batch";
  for (const w of body.words) {
    if (!w || typeof w !== "object") return "word must be an object";
    if (!String(w.id || "").startsWith("ingested-")) return "bad word id";
    const es = String(w.es || "").trim();
    if (!es || es.length > 80) return "es required (max 80 chars)";
    if (String(w.en || "").length > 200) return "en too long";
    if (w.provenance != null && !Array.isArray(w.provenance))
      return "provenance must be an array";
  }
  return null;
}
export const cleanWord = (w, now = Date.now()) => ({
  id: String(w.id).slice(0, 100),
  es: String(w.es).trim().slice(0, 80),
  en: String(w.en || "").slice(0, 200),
  kind: String(w.kind || "").slice(0, 20),
  category: String(w.category || "ingested").slice(0, 40),
  pending: !!w.pending,
  seen: Math.max(1, Math.floor(Number(w.seen) || 1)),
  first_seen_at: Number(w.first_seen_at) || now,
  last_seen_at: Number(w.last_seen_at) || now,
  provenance: (Array.isArray(w.provenance) ? w.provenance : [])
    .slice(0, 20).map((p) => ({ type: String(p?.type || "").slice(0, 20),
      label: String(p?.label || "").slice(0, 120),
      surface: String(p?.surface || "").slice(0, 80),
      at: Number(p?.at) || now })),
  updated_at: now });
export const cleanBatch = (body, now = Date.now()) =>
  body.words.map((w) => cleanWord(w, now));

// Pure helpers for the opt-in leaderboard Edge Function (unit-tested).
// No fake users: rows exist only when a real user opts in and submits.
export function validateEntry(body) {
  if (!body || typeof body !== "object") return "JSON body required";
  const name = String(body.name || "").trim();
  if (!name || name.length > 40) return "name required (max 40 chars)";
  for (const k of ["points", "streak", "awards"])
    if (typeof body[k] !== "number" || body[k] < 0 || body[k] > 1e7)
      return `${k} must be a non-negative number`;
  return null;
}
export const cleanEntry = (body, now = Date.now()) => ({
  name: String(body.name).trim().slice(0, 40),
  points: Math.round(body.points * 10) / 10,
  streak: Math.floor(body.streak), awards: Math.floor(body.awards),
  at: now });
export const sortRows = (rows) => [...(rows || [])]
  .sort((a, b) => b.points - a.points || b.streak - a.streak).slice(0, 50);

import { DECK, CATEGORIES, CATEGORY_GROUPS } from "./deck.js";
import { GRAMMAR_CARDS, VERB_GROUPS, verbGroupLabel, TENSES, TENSE_LABELS,
  TENSE_NOTES, ADDRESS_NOTES, PERSON_LABELS, paradigm,
  checkConjugation, grammarOptions } from "./grammar.js";
import { MIDNIGHT_PASSAGE, PASSAGE_SEGMENTS, analysisById,
  paradigmRows } from "./passage.js";
import { buildRound, createMatchState, attemptMatch, matchScore }
  from "./match.js";
import { buildOppositesRound, buildOppositesHardRound, answerOpposite,
  nextOpposite, oppositesHardScore } from "./opposites.js";
import { buildFillBlankRound, answerFillBlank, nextFillBlank,
  fillBlankScore } from "./fillblank.js";
import { IG_AUTHORS, IG_POSTS, analyzePassage, tooltipAbove }
  from "./read.js";
import { ocrImage, imageFromTransfer, takeSharedScreenshot, warmOcrEngine,
  ocrEngineReady, savePendingOcr, loadPendingOcr, clearPendingOcr,
  ocrResumeDecision, ocrProgressText } from "./ocr.js";
import { filterByCountry, COUNTRY_LABELS } from "./regional.js";
import { normalizeDialectSettings, presentationFor, addressGuidance,
  dialectSummary, ttsLocale, FOCUS_LABELS } from "./dialect.js";
import { emptyProfile, ensureAreas, recordCardResult, profileSummary,
  areaSummary, areaScores, needsRecalibration, DOMAIN_LABELS,
  startCalibrator, nextCalibratorItem,
  answerCalibrator, checkCalibratorAnswer, profileFromCalibrator,
  CALIBRATOR_LENGTH } from "./profile.js";
import { DEFAULT_ITINERARY, assembleLessons, lessonForDate } from "./itinerary.js";
import { review, applyStretchResult, stats, stageFor, isDue, isMature }
  from "./srs.js";
import { buildSession, sessionComposition, interleave, assignFormats,
  hintFor, MAX_HINT_LEVEL, selectOptions, isDoubleTap,
  elaborationPrompt } from "./learn.js";
import { normalizeSessionMode, normalizeRandomize, rollSessionMode,
  difficultyBreakdown, difficultyText,
  difficultyRange, planNextDifficulty, nextDifficultyLabel,
  difficultyDragPending,
  snapDifficultyPending, normalizeWordDifficultyTarget,
  formatForSessionMode, scoreAttempt, emptyScore, applyScore, scoreText,
  recordModeResult, modeAnalyticsSummary, modeLessonAdvice, lexicalDifficulty,
  SESSION_MODE_LABELS } from "./session-mode.js";
import { loadProgress, saveProgress, loadProfile, saveProfile,
  loadSettings, saveSettings, exportJSON, importBackup } from "./store.js";
import { speak, listenOnce, recognitionAvailable,
  ttsAvailable, rateLabel } from "./speech.js";
import { AREA_LABELS, normalizeSettings, effectiveRate, rateForCard }
  from "./modality.js";
import { PHRASES, phrasesFor, phraseChoices, phrasesByTense,
  PHRASE_GROUPS, phraseSubcategories } from "./phrases.js";
import { normalizePractice, rollPractice, orderQueue, mixedCategoryPool, choicesFor } from "./practice.js";
import { CLOSED_SETS, CLOSED_ITEMS, closedSet, completionText } from "./closed.js";
import { emptyGame, ensureGame, recordStudy, skillsForMode, skillProficiency,
  categoryStatus, PLANS, allPlans, makeCustomPlan, planProgress, recordGate,
  dailyItems, recordDaily, notificationDue, dayKey, AWARDS } from "./gamify.js";
import { buildMesh, neighbors, familyOf, searchMesh, meshStats, norm as meshNorm } from "./mesh.js";
import { wordHeat, heatColor, heatLabel, categoryGraph, hierarchyGraph,
  wordGraph, zoomLevelForScale, scaleForLevel, zoomAt, fitTransform,
  hitTest, toScreen } from "./meshviz.js";
import { GRAPH_NODES, graphStatus, dueRetests, updateGraph, planForGoal,
  recordRetest, RETEST_LABELS, nodeById, nodeStatus, categoryNeighbors,
  categoryItems, searchCategories, randomCategory, categoryMeshStats }
  from "./graph.js";
import { SONGS, timedLines, songDuration, positionAtTime, wordsOf,
  scoreKaraoke, karaokePoints, parseLyrics, applyTapSync, validSong,
  lyricLookupLinks, parseId3, lrclibUrl, parseLrclib,
  importedSong, lyricsToLines, parsePlaylist, matchPlaylist,
  estimateTiming, translateUrl, parseTranslation, songGroups, songInGroup } from "./songs.js";
import { PERSONAS, PERSONALITIES, COUNTRIES, personaById, countryById,
  styledLine, scoreReply, feedbackFor, startTrack, currentNode,
  advanceTrack, personaPoints, templateTurn, validRemoteEndpoint,
  remoteRequest, parseRemoteReply } from "./personas.js";
import { activityLog, historyByDay, historyBySource, awardsCollection,
  wordOfDay, homeSummary, levelsUnlocked, personalBests, leaderboardEntry,
  sortLeaderboard, sourceLabel } from "./home.js";
import { BANDS, BAND_INFO, bandPool, levelTestItems, recordCefrResult, estimateBand, categoryBand } from "./cefr.js";
import { crosswordPool, generateCrossword, checkCrossword, crosswordPoints, buildFillGame, fillGamePoints, answerFillBlank as answerFillGame, nextFillBlank as nextFillGame, gradeHandwriting, handwritingPoints, handwritingPrompt, inkStats } from "./games.js";
import { VERB_PERSONS, VERB_TENSES, VERB_TENSE_LABELS, VERB_MODES, VERB_MODE_LABELS,
  VERB_MATRIX, VERB_PERSON_LABELS, VERB_PERSON_HINTS, conjugateVerb, verbChips, verbPool,
  vocabChoices, createVerbState, answerVocab, setVerbAnswer,
  submitVerbTense, verbTenseProgress, TENSE_FOCUS, tensesForFocus } from "./verb-activity.js";

import { weeklyQuest, knownWords, difficultWords, explainAnswer } from "./competitive.js";
import { CONTRAST_SETS, buildContrastRound, answerContrast, nextContrast,
  contrastScore, contrastPoints, conjugationSteps, handsFreeQueue,
  handsFreeScript, handsFreeMinutes, INPUT_KINDS, addInputMinutes,
  inputSummary, statusForSegment, statusCounts, WORD_STATUS_LABELS,
  formatTime, timedMatchResult, updateBestTime } from "./gaps.js";
import { PACKS_KEY, PACK_KIND_LABELS, RUNTIME_CACHE, buildCatalog,
  normalizePackState, recordInstalled, recordRemoved, installedBytes,
  installPack, removePack, verifyInstalled, cacheUsage, formatBytes,
  storageSummary } from "./packs.js";
import { USERDB_KEY, normalizeSyncConfig, syncConfigured, UserDbAdapter,
  recordsFromSnapshot, snapshotFromRecords, mergeUserCollections,
  countRecords, flatten, makeUserBundle, parseUserBundle } from "./userdb.js";
import { SyncEngine, Outbox, indexedDbStorage, getDeviceId } from "./sync.js";
import { INGEST_KEY, emptyLibrary, normalizeLibrary, candidatesFromText,
  ingestInto, drillableCards, pendingCards, applySyncAck, validSyncUrl }
  from "./ingest.js";

// Lazy ingestion (ingest.js): new words from OCR/passages/lyrics join
// the library as SRS cards; sync to online DB is opt-in + queued.
let ingestLib = (() => { try {
  return normalizeLibrary(JSON.parse(localStorage.getItem(INGEST_KEY) || "null"));
} catch { return emptyLibrary(); } })();
let ALL_CARDS = [...DECK, ...GRAMMAR_CARDS, ...drillableCards(ingestLib)];
let byId = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));
function saveIngestLib() {
  try { localStorage.setItem(INGEST_KEY, JSON.stringify(ingestLib)); } catch {}
  ALL_CARDS = [...DECK, ...GRAMMAR_CARDS, ...drillableCards(ingestLib)];
  byId = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));
}
function ingestText(text, source) {
  if (!text?.trim()) return { added: [], updated: [] };
  const r = ingestInto(ingestLib, candidatesFromText(text, source));
  ingestLib = r.library; saveIngestLib(); renderIngested();
  if (r.added.length) {
    const ready = r.added.filter((c) => !c.pending).length;
    const pend = r.added.length - ready;
    toast(`📥 ${r.added.length} new word${r.added.length === 1 ? "" : "s"} ingested` +
      `${ready ? ` (${ready} into Review)` : ""}${pend ? `, ${pend} awaiting definition` : ""}` +
      `${ingestLib.sync.enabled ? ` · ${ingestLib.queue.length} queued to sync` : ""}`);
    if (ingestLib.sync.enabled) syncIngested().catch(() => {});
  }
  return r;
}
async function syncIngested() {
  const { enabled, url, token } = ingestLib.sync;
  if (!enabled) { setText("#ingest-status", "Sync is off — opt in first, nothing is sent otherwise."); return; }
  if (!validSyncUrl(url)) { setText("#ingest-status", "Set an https backend URL first (see BACKEND.md)."); return; }
  if (!ingestLib.queue.length) { setText("#ingest-status", "Nothing queued — all ingested words synced."); return; }
  try {
    const res = await fetch(url, { method: "POST",
      headers: { "Content-Type": "application/json",
        Authorization: `Bearer ${token}` },
      body: JSON.stringify({ words: ingestLib.queue.map((op) => op.card) }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `backend ${res.status}`);
    ingestLib = applySyncAck(ingestLib, data.acked || []);
    saveIngestLib(); renderIngested();
    setText("#ingest-status", `Synced ${(data.acked || []).length} word(s); ${ingestLib.queue.length} still queued.`);
  } catch (e) {
    setText("#ingest-status", `Sync failed (${e.message}) — ${ingestLib.queue.length} word(s) stay queued offline.`);
  }
}
function renderIngested() {
  const box = $("#ingested-list"); if (!box) return;
  const ready = drillableCards(ingestLib), pend = pendingCards(ingestLib);
  setText("#ingested-summary",
    `${ingestLib.cards.length} ingested word(s): ${ready.length} in Review, ` +
    `${pend.length} awaiting definition, ${ingestLib.queue.length} queued to sync.`);
  const row = (c) => `<div class="row"><span><strong lang="es">${esc(c.es)}</strong>` +
    `${c.en ? ` — ${esc(c.en)}` : " — <em>definition pending</em>"}` +
    ` <span class="badge">${esc(c.category)}</span></span>` +
    `<span class="muted">${esc((c.provenance || []).map((p) =>
      `${p.type}${p.label ? `: ${p.label}` : ""}`).join(" · "))}` +
    `${c.syncedAt ? " · ☁️ synced" : ""}</span></div>`;
  box.innerHTML = ingestLib.cards.length
    ? [...ingestLib.cards].sort((a, b) => b.lastSeenAt - a.lastSeenAt)
        .slice(0, 50).map(row).join("")
    : `<p class="muted">No ingested words yet — OCR a screenshot or save song lyrics and new words land here automatically.</p>`;
  if ($("#ingest-optin")) {
    $("#ingest-optin").checked = !!ingestLib.sync.enabled;
    $("#ingest-url").value = ingestLib.sync.url || "";
    $("#ingest-token").value = ingestLib.sync.token || "";
  }
}
const $ = (s) => document.querySelector(s);
const setText = (s, v) => { const el = $(s); if (el) el.textContent = v; };
let progress = {};
let profile = emptyProfile();
let session = [];
let current = null; // {card, format}
let hintsUsed = 0;
let lastOptionTap = null;
let selectedOption = null;
let spokenAttempt = "";
let currentResult = null;
let sessionScore = emptyScore();
// Queued next WORD difficulty 1-4 (fractional mid-drag). Restored
// synchronously from localStorage at module init: the settings copy
// lives in async IndexedDB, so a service-worker update reload right
// after dragging (or before that save landed) reset the target to 1
// on the next word (Mark, Dec 18: chose 4, next word 2, next reset 1).
const DIFFICULTY_TARGET_KEY = "spanish-word-difficulty-target";
const storedDifficultyTarget = () => {
  try {
    return normalizeWordDifficultyTarget(
      localStorage.getItem(DIFFICULTY_TARGET_KEY));
  } catch { return null; }
};
let pendingNextDifficulty = storedDifficultyTarget();
function persistDifficultyTarget() {
  if (pendingNextDifficulty === null) return;
  try {
    localStorage.setItem(DIFFICULTY_TARGET_KEY,
      String(pendingNextDifficulty));
  } catch {}
  updateSettings({ wordDifficultyTarget: pendingNextDifficulty });
}
let difficultyDrag = null; // {pointerId, startX, startTarget} while dragging
let autoAdvanceTimer = null;
let countryFilter = "all"; // browse/lesson country; review uses dialect focus
// settings: {ttsRate, autoAdvance, dialect:{focusCountry, regionalShare,
// variantDisplay, drillTarget}} — standard (Castilian) base always.
let settings = { ...normalizeSettings(null), dialect: normalizeDialectSettings(null) };
const sessionOpts = () => ({ settings, dialect: settings.dialect,
  areaScores: areaScores(profile) });
const currentRate = () => effectiveRate(settings, areaScores(profile).hearing);

function setNet() {
  $("#net-status").textContent = navigator.onLine
    ? "Online · progress saved on this device"
    : "Offline · progress saved on this device";
}
addEventListener("online", setNet); addEventListener("offline", setNet);

// Tabs. The active view is remembered for the tab session so a reload
// (service-worker update, tab discard under OCR memory pressure)
// returns to where Mark was instead of resetting home to Review.
let activeView = "review";
let ocrBusy = false;       // a screenshot is processing
let ocrWarmPromise = null; // engine warm-up in flight (runOcr awaits it)
let pendingSwReload = false; // update arrived mid-OCR: defer until idle
const NAV_GROUPS = { study: ["review","phrases","browse","grammar"],
  play: ["match","games","mesh","songs","talk","read"],
  home: ["home","stats"] };
function showView(view) {
  activeView = view;
  const main = Object.keys(NAV_GROUPS).find((k) => NAV_GROUPS[k].includes(view)) || "home";
  document.querySelectorAll(".main-tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.main === main));
  document.querySelectorAll("#sub-nav .tab").forEach((t) =>
    t.hidden = !NAV_GROUPS[main].includes(t.dataset.view));
  try { sessionStorage.setItem("spanish-active-view", view); } catch {}
  // A deferred update reload applies once he leaves Read (and OCR is
  // not running); the destination view is already saved above, so the
  // reload lands there, not home.
  if (pendingSwReload && !ocrBusy && !ocrWarmPromise) location.reload();
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.view === view));
  for (const v of ["home", "review", "phrases", "match", "games", "browse", "mesh", "songs", "talk", "grammar", "read", "stats"])
    $(`#view-${v}`).hidden = v !== view;
  if (view === "stats") renderStats();
  if (view === "home") renderHome();
  if (view === "read") warmReadOcr();
}
document.querySelectorAll("#sub-nav .tab").forEach((tab) =>
  tab.addEventListener("click", () => showView(tab.dataset.view)));
document.querySelectorAll(".main-tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    const views = NAV_GROUPS[tab.dataset.main];
    showView(views.includes(activeView) ? activeView : views[0]); }));

// Review — interleaved categories/countries under learner-controlled
// session modes (delivery / recall / response toggles), dynamically
// scored with partial credit. Grammar drills and slang ride the queue.
let reviewCategory = ""; // "" = mixed across categories
// Practice structure (focused/interleaved/ramp), shared Review+Phrases,
// dice rolls per session. Persisted like difficulty target.
let practiceStructure = normalizePractice(localStorage.getItem("spanish-practice"));
let practiceDice = localStorage.getItem("spanish-practice-dice") === "1";
let practiceEffective = practiceStructure;
function syncPracticeControls() {
  document.querySelectorAll("[data-practice]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.practice === practiceStructure)));
  document.querySelectorAll("[data-practice-dice]").forEach((b) =>
    b.setAttribute("aria-pressed", String(practiceDice)));
}
document.querySelectorAll("[data-practice]").forEach((b) =>
  b.addEventListener("click", () => {
    practiceStructure = normalizePractice(b.dataset.practice);
    try { localStorage.setItem("spanish-practice", practiceStructure); } catch {}
    syncPracticeControls(); startSession(); startPhraseSession();
  }));
document.querySelectorAll("[data-practice-dice]").forEach((b) =>
  b.addEventListener("click", () => {
    practiceDice = !practiceDice;
    try { localStorage.setItem("spanish-practice-dice", practiceDice ? "1" : "0"); } catch {}
    syncPracticeControls();
  }));
function startSession() {
  sessionScore = emptyScore();
  // The dial target sticks across cards and sessions (persisted in
  // settings); clearing it here reset the value to 1 on the next word.
  if (pendingNextDifficulty === null)
    pendingNextDifficulty = settings.wordDifficultyTarget ?? null;
  syncSessionModeControls();
  session = buildSession(ALL_CARDS, progress, Date.now(), 10,
    { ...sessionOpts(), category: reviewCategory, practice: practiceEffective = rollPractice(practiceStructure, practiceDice) });
  if (pendingNextDifficulty !== null && session.length) {
    const target = snapDifficultyPending(pendingNextDifficulty);
    pendingNextDifficulty = target;
    const plan = planNextDifficulty(session, target);
    const external = externalDifficultyCandidate(target, plan);
    if (external) session.unshift(externalDifficultyEntry(external));
    else if (plan && plan.index > 0)
      session.unshift(session.splice(plan.index, 1)[0]);
  }
  nextCard();
}
// Category pickers share one hierarchy: alphabetical groups, categories
// alphabetical inside each group (deck.js CATEGORY_GROUPS).
function populateCategorySelect(select, { include = null, counts = false } = {}) {
  for (const group of CATEGORY_GROUPS) {
    const categories = group.categories.filter((c) => !include || include(c));
    if (!categories.length) continue;
    const options = categories.map((c) => {
      const n = counts ? ALL_CARDS.filter((card) => card.category === c).length : null;
      return `<option value="${c}">${c}${counts ? ` (${n})` : ""}</option>`;
    }).join("");
    select.insertAdjacentHTML("beforeend",
      `<optgroup label="${group.label}">${options}</optgroup>`);
  }
}
const reviewCategorySelect = $("#review-category");
populateCategorySelect(reviewCategorySelect, { counts: true });
reviewCategorySelect.addEventListener("change", () => {
  reviewCategory = reviewCategorySelect.value;
  startSession();
});
$("#btn-new-session").addEventListener("click", startSession);
function syncRateControls() {
  document.querySelectorAll(".tts-rate").forEach((btn) => {
    const active = Number(btn.dataset.rate) === settings.ttsRate;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll(".tts-auto").forEach((box) =>
    box.checked = settings.autoAdvance);
  const el = $("#tts-effective");
  if (el) el.textContent = `Hearing level ${areaScores(profile).hearing}: ` +
    `mature cards spoken at ${rateLabel(currentRate())}` +
    (settings.autoAdvance ? " (auto-advance on; your setting is the floor)." : ".") +
    " Younger cards slower; never above native.";
}
async function updateSettings(patch) {
  settings = { ...normalizeSettings({ ...settings, ...patch }),
    dialect: normalizeDialectSettings(patch.dialect || settings.dialect) };
  syncRateControls(); syncDialectControls(); syncSessionModeControls();
  await saveSettings(settings);
  // Re-tag queued cards with new per-card rates without losing position.
  const hearing = areaScores(profile).hearing;
  for (const entry of session)
    entry.ttsRate = rateForCard(settings, hearing, entry.stage);
  if (current) setText("#card-area",
    `${current.stage} word · 🔊 ${rateLabel(settings.ttsRate)}`);
}
document.querySelectorAll(".tts-rate").forEach((btn) =>
  btn.addEventListener("click", async () => {
    // A manual speed choice wins exactly: auto-advance must not raise it
    // back up (that made Slow/Careful sound identical), and replaying the
    // prompt gives immediate audible confirmation at the chosen rate.
    await updateSettings({ ttsRate: Number(btn.dataset.rate), autoAdvance: false });
    if (current && !$("#view-review").hidden) speakPrompt(settings.ttsRate);
    else speak("Así suena esta velocidad.", ttsLocale(settings.dialect), settings.ttsRate);
  }));
document.querySelectorAll(".tts-auto").forEach((box) =>
  box.addEventListener("change", () => updateSettings({ autoAdvance: box.checked })));
function syncDialectControls() {
  const d = settings.dialect;
  $("#dialect-focus").value = d.focusCountry;
  $("#dialect-share").value = String(Math.round(d.regionalShare * 100));
  $("#dialect-share-label").textContent =
    d.focusCountry === "none" ? "(set a focus country)"
    : `${Math.round(d.regionalShare * 100)}% regional`;
  $("#dialect-share").disabled = d.focusCountry === "none";
  $("#dialect-target").value = d.drillTarget;
  $("#dialect-display").value = d.variantDisplay;
  $("#dialect-summary").textContent =
    dialectSummary(d) + ". Standard form shown plain; regional variants " +
    "carry a country tag — tap a chip for usage/register.";
  $("#dialect-address").textContent = addressGuidance(d);
}
async function updateDialect(patch) {
  await updateSettings({ dialect: { ...settings.dialect, ...patch } });
  renderBrowse(); renderGrammar();
  startSession();
}
$("#dialect-focus").addEventListener("change", (e) =>
  updateDialect({ focusCountry: e.target.value }));
$("#dialect-share").addEventListener("input", (e) => {
  $("#dialect-share-label").textContent = `${e.target.value}% regional`;
});
$("#dialect-share").addEventListener("change", (e) =>
  updateDialect({ regionalShare: Number(e.target.value) / 100 }));
$("#dialect-target").addEventListener("change", (e) =>
  updateDialect({ drillTarget: e.target.value }));
$("#dialect-display").addEventListener("change", (e) =>
  updateDialect({ variantDisplay: e.target.value }));
function syncSessionModeControls() {
  const mode = normalizeSessionMode(settings.sessionMode);
  document.querySelectorAll("[data-session-mode]").forEach((btn) => {
    const active = mode[btn.dataset.sessionMode] === btn.dataset.value;
    btn.setAttribute("aria-pressed", String(active));
    // Generation is production from scratch — no list to choose from.
    btn.disabled = btn.dataset.sessionMode === "response" &&
      btn.dataset.value === "choose" && mode.recall === "generation";
    if (btn.disabled) btn.title = "Generation is written or spoken, not chosen";
    else btn.removeAttribute("title");
  });
  const randomize = normalizeRandomize(settings.randomize);
  document.querySelectorAll("[data-randomize]").forEach((btn) => {
    const on = randomize[btn.dataset.randomize];
    btn.setAttribute("aria-pressed", String(on));
    btn.classList.toggle("active", on);
  });
  $("#session-score").textContent = scoreText(sessionScore);
}
document.querySelectorAll("[data-randomize]").forEach((btn) =>
  btn.addEventListener("click", async () => {
    const randomize = normalizeRandomize(settings.randomize);
    randomize[btn.dataset.randomize] = !randomize[btn.dataset.randomize];
    await updateSettings({ randomize });
    syncSessionModeControls();
    // Dice apply from the next card; the live challenge never flips
    // mode under the learner.
  }));
document.querySelectorAll("[data-session-mode]").forEach((btn) =>
  btn.addEventListener("click", async () => {
    const mode = normalizeSessionMode({ ...settings.sessionMode,
      [btn.dataset.sessionMode]: btn.dataset.value });
    await updateSettings({ sessionMode: mode });
    // Flip the current challenge in place (unless already answered —
    // then the new mode starts with the next card). A dimension whose
    // dice is on keeps its rolled value for this card.
    if (current && !currentResult) {
      const randomize = normalizeRandomize(settings.randomize);
      const eff = { ...(current.effectiveMode || mode) };
      // A dimension with its dice on keeps this card's rolled value;
      // the manual click sets the base mode for later cards.
      if (!randomize[btn.dataset.sessionMode])
        eff[btn.dataset.sessionMode] = btn.dataset.value;
      current.effectiveMode = normalizeSessionMode(eff);
      renderCard();
    } else syncNextDifficultyControls();
  }));
// Dual-needle dial: difficulty is the WORD alone (intrinsic lexical
// difficulty 1-4, never SRS stage — mature "hola" is still 1/4). The
// full black needle is this word and never moves while queueing; the
// shorter blue needle is the next word's target difficulty: drag a
// finger left-to-right for a harder word, right-to-left for easier.
// It follows the drag in an animated sweep, then snaps whole and
// sticks on release. The dial NEVER changes delivery/recall/response
// — modes change only by their manual toggles or 🎲 dice;
// harder modes add point weight instead.
const difficultyAngle = (total) =>
  -67.5 + (Math.max(1, Math.min(4, total)) - 1) * (135 / 3);
function nextEntries() {
  if (session.length > 1) return session.slice(1);
  if (current && currentResult?.grade === "again" && !current.retried)
    return [current]; // failed card returns as the retry
  return [];
}
function nextEntry() { return nextEntries()[0] || null; }
// If no queued word is as hard/easy as the dragged target, a card
// outside the queue at a closer intrinsic difficulty can be pulled
// in as the next question.
function externalDifficultyCandidate(target, queuedPlan) {
  if (!queuedPlan || queuedPlan.exact) return null;
  const queuedDistance = Math.abs(queuedPlan.total - target);
  const inSession = new Set(session.map((e) => e.card.id));
  if (current) inSession.add(current.card.id);
  const focus = settings.dialect.focusCountry;
  const filtered = filterByCountry(ALL_CARDS, focus !== "none" ? focus : "all")
    .filter((c) => !reviewCategory || c.category === reviewCategory)
    .filter((c) => !inSession.has(c.id));
  const searchPool = (pool) => {
  let best = null;
  for (const card of pool) {
    const state = progress[card.id];
    const stage = stageFor(state);
    const total = difficultyBreakdown(card).word;
    const distance = Math.abs(total - target);
    if (distance >= queuedDistance) continue;
    const rank = [distance, isDue(state) ? 0 : 1,
      state?.lastReviewed || 0, card.id];
    if (!best || rank[0] < best.rank[0] ||
        (rank[0] === best.rank[0] && (rank[1] < best.rank[1] ||
          (rank[1] === best.rank[1] && (rank[2] < best.rank[2] ||
            (rank[2] === best.rank[2] && rank[3] < best.rank[3]))))))
      best = { card, state, stage, total, rank };
  }
  return best;
  };
  const best = searchPool(filtered);
  if (best?.total === target) return best;
  // A word at the chosen difficulty anywhere in the deck beats a
  // closer-but-wrong word inside the category/country filter:
  // choosing 4 must bring a 4, not land on 2 (Mark, Dec 18).
  const anywhere = searchPool(
    ALL_CARDS.filter((c) => !inSession.has(c.id)));
  if (anywhere && (!best ||
      Math.abs(anywhere.total - target) < Math.abs(best.total - target)))
    return anywhere;
  return best;
}
function externalDifficultyEntry(candidate) {
  const bucket = isMature(candidate.state) && !isDue(candidate.state)
    ? "stretch" : "due";
  return assignFormats([candidate.card], progress,
    { ...sessionOpts(), bucketOf: new Map([[candidate.card.id, bucket]]) })[0];
}
function syncNextDifficultyControls() {
  const dial = $("#difficulty-dial");
  if (!dial) return;
  const entries = nextEntries();
  const range = difficultyRange(entries);
  const currentTotal = current?.difficulty || 1;
  if (range && pendingNextDifficulty !== null)
    pendingNextDifficulty = Math.max(range.min,
      Math.min(range.max, pendingNextDifficulty));
  const snapped = pendingNextDifficulty === null ? null
    : snapDifficultyPending(pendingNextDifficulty);
  const plan = range
    ? planNextDifficulty(entries,
        snapped ?? difficultyBreakdown(entries[0].card).word)
    : null;
  const nextTotal = plan?.total ?? null;
  // The displayed value follows the DRAGGED TARGET, not the closest
  // queued word, which made the value read 1 however far the needle
  // was dragged. The word that arrives keeps its own intrinsic
  // difficulty; the target never relabels it.
  const selectedTotal = snapped ?? nextTotal;
  const external = snapped === null ? null
    : externalDifficultyCandidate(snapped, plan);
  const futureDisplayTotal = pendingNextDifficulty ?? nextTotal ?? currentTotal;
  $("#future-difficulty-needle")?.setAttribute("transform",
    `rotate(${difficultyAngle(futureDisplayTotal)} 50 48)`);
  dial.classList.toggle("no-next", !plan);
  dial.setAttribute("aria-disabled", String(!plan));
  dial.setAttribute("aria-valuenow", String(selectedTotal ?? currentTotal));
  dial.setAttribute("aria-valuetext", plan
    ? `Current word ${currentTotal} of 4, next target ${selectedTotal} of 4` +
      (external ? `, pulling in a ${external.total} of 4 word`
        : plan.exact || snapped === null ? ""
        : `, closest queued word ${nextTotal} of 4`)
    : `Current word ${currentTotal} of 4, no next question`);
  setText("#difficulty-label",
    nextDifficultyLabel(currentTotal, pendingNextDifficulty, plan));
  const randomize = normalizeRandomize(settings.randomize);
  const diceNote = [randomize.delivery && "🎲 delivery",
    randomize.recall && "🎲 recall",
    randomize.response && "🎲 response"].filter(Boolean).join(" · ");
  setText("#next-difficulty-preview", !plan
    ? "No next question in this session."
    : snapped === null
      ? `Next word ${nextTotal}/4 (word difficulty) · mode unchanged` +
        (diceNote ? ` · ${diceNote} rolls per card` : "")
      : `Target word ${snapped}/4 · ` +
        (external
          ? `pulls in a ${external.total}/4 word`
          : plan.exact ? `next word ${nextTotal}/4`
          : `closest queued word ${nextTotal}/4`) +
        ` · mode unchanged` +
        (diceNote ? ` · ${diceNote} rolls per card` : ""));
}
{
  const dial = $("#difficulty-dial");
  const endDrag = (e) => {
    if (!difficultyDrag || e.pointerId !== difficultyDrag.pointerId) return;
    difficultyDrag = null;
    if (pendingNextDifficulty !== null) {
      pendingNextDifficulty = snapDifficultyPending(pendingNextDifficulty);
      persistDifficultyTarget();
    }
    dial.classList.remove("dragging");
    syncNextDifficultyControls();
  };
  dial?.addEventListener("pointerdown", (e) => {
    const entries = nextEntries();
    if (!entries.length) return;
    const startTarget = pendingNextDifficulty ??
      difficultyBreakdown(entries[0].card).word;
    difficultyDrag = { pointerId: e.pointerId, startX: e.clientX,
      startTarget };
    try { dial.setPointerCapture?.(e.pointerId); } catch {}
    dial.classList.add("dragging");
    e.preventDefault();
  });
  dial?.addEventListener("pointermove", (e) => {
    if (!difficultyDrag || e.pointerId !== difficultyDrag.pointerId) return;
    const range = difficultyRange(nextEntries());
    if (!range) return;
    pendingNextDifficulty = difficultyDragPending(
      difficultyDrag.startTarget, e.clientX - difficultyDrag.startX,
      range.min, range.max);
    syncNextDifficultyControls();
    e.preventDefault();
  });
  dial?.addEventListener("pointerup", endDrag);
  dial?.addEventListener("pointercancel", endDrag);
  dial?.addEventListener("keydown", (e) => {
    const entries = nextEntries();
    const range = difficultyRange(entries);
    if (!range) return;
    const startTarget = pendingNextDifficulty ??
      difficultyBreakdown(entries[0].card).word;
    const step = { ArrowLeft: -1, ArrowDown: -1,
      ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (step) pendingNextDifficulty =
      snapDifficultyPending(startTarget) + step;
    else if (e.key === "Home") pendingNextDifficulty = range.min;
    else if (e.key === "End") pendingNextDifficulty = range.max;
    else return;
    e.preventDefault();
    pendingNextDifficulty = snapDifficultyPending(pendingNextDifficulty);
    persistDifficultyTarget();
    syncNextDifficultyControls();
  });
}
function nextCard() {
  clearTimeout(autoAdvanceTimer);
  current = session[0] || null;
  currentResult = null;
  $("#card").hidden = !current;
  $("#review-done").hidden = !!current;
  const comp = sessionComposition(session);
  // Roll each enabled mode dice once per card; with dice off this is
  // exactly the manual mode — nothing auto-switches.
  if (current && !current.effectiveMode)
    current.effectiveMode = rollSessionMode(settings.sessionMode,
      settings.randomize);
  const mode = normalizeSessionMode(current?.effectiveMode ||
    settings.sessionMode);
  $("#queue-info").textContent = current
    ? `${reviewCategory ? reviewCategory + " only · " : "All categories · "}` +
      `${session.length} card(s) left (${comp.new} new · ${comp.due} due · ` +
      `${comp.stretch} mature stretch) · ${SESSION_MODE_LABELS[mode.delivery]} / ` +
      `${SESSION_MODE_LABELS[mode.recall]} / ${SESSION_MODE_LABELS[mode.response]} · ` +
      `${dialectSummary(settings.dialect)}`
    : "";
  if (!current) {
    $("#review-done-text").textContent = reviewCategory
      ? `✅ No ${reviewCategory} cards are due or new right now — ` +
        "pick another category or go back to All categories (mixed)."
      : "✅ Session done. Reflection (30 seconds): what felt hardest, and " +
        "what will you actually say out loud today? Feeling fluent ≠ being " +
        "fluent — the mixed, effortful reps are the ones that stick.";
    $("#session-score-summary").textContent =
      `Final ${scoreText(sessionScore).toLowerCase()}.`;
    return;
  }
  renderCard();
}
// Answer targets for the current mode: aided recall answers with the
// meaning, generation (and grammar) with the Spanish form.
function answerTargets() {
  const { card } = current;
  const promptCard = current.promptCard || card;
  if (card.kind === "grammar")
    return [current.dialect?.targetForm || promptCard.es];
  if (current.sessionMode.recall === "aided")
    return card.en.split("/").map((s) => s.trim()).filter(Boolean);
  return [...new Set([promptCard.es, current.dialect?.standardForm,
    current.dialect?.targetForm].filter(Boolean))];
}
function renderCard() {
  const { card } = current;
  const promptCard = current.promptCard || card;
  const mode = normalizeSessionMode(current.effectiveMode ||
    settings.sessionMode);
  const format = formatForSessionMode(mode);
  const breakdown = difficultyBreakdown(current.card, mode);
  Object.assign(current, { sessionMode: mode, effectiveMode: mode, format,
    difficulty: breakdown.word, points: breakdown.points,
    difficultyBreakdown: breakdown,
    support: mode.recall === "aided" ? "aided" : "pure" });
  hintsUsed = 0; lastOptionTap = null; selectedOption = null;
  spokenAttempt = ""; currentResult = null;
  clearTimeout(autoAdvanceTimer);
  // Core challenge first: a stale/mixed shell must never leave the word
  // and choices blank because secondary fold/badge UI is absent.
  $("#challenge").hidden = false;
  $("#answer").hidden = true;
  $("#btn-reveal").hidden = false;
  $("#btn-next").hidden = true;
  $("#hint-text").textContent = "";
  $("#btn-hint").disabled = false;
  $("#btn-hint").title = "";
  $("#attempt").value = "";
  // Word first, unconditionally: secondary badge/dial UI (which a
  // stale/mixed shell may lack) must never blank the challenge.
  setText("#card-es", mode.delivery === "listening" ? "🎧"
    : card.kind === "grammar" ? card.prompt
    : mode.recall === "aided" ? promptCard.es : card.en);
  setText("#card-prompt-label", card.kind === "grammar"
    ? `Conjugate${mode.delivery === "reading" ? `: ${card.prompt}` : ""}`
    : mode.recall === "aided" ? "What does this mean?"
    : "How do you say this in Spanish?");
  setText("#card-category", card.category);
  setText("#card-country", current.dialect?.target === "regional"
    ? `◆ ${FOCUS_LABELS[settings.dialect.focusCountry]} form`
    : "Standard form");
  setText("#card-format",
    `${SESSION_MODE_LABELS[mode.delivery]} → ${SESSION_MODE_LABELS[mode.response]}`);
  setText("#card-area",
    `${current.stage} word · 🔊 ${rateLabel(settings.ttsRate)}`);
  setText("#card-mode", difficultyText(breakdown));
  // Dual-needle dial: full black needle = this WORD's difficulty
  // (1-4); blue needle = next word. Modes are point weight only.
  $("#difficulty-needle")?.setAttribute("transform",
    `rotate(${difficultyAngle(breakdown.word)} 50 48)`);
  const dialEl = $("#difficulty-dial");
  if (dialEl) dialEl.title =
    `Current: ${difficultyText(breakdown)}. Drag left/right for next.`;
  syncNextDifficultyControls();
  setText("#card-support", SESSION_MODE_LABELS[mode.recall]
    + (current.stretch ? " · ⭐ mature stretch" : ""));
  // Exactly one answer surface: options, typed entry, or speaking —
  // never entry alongside visible options.
  const optsEl = $("#select-options");
  optsEl.hidden = mode.response !== "choose";
  optsEl.innerHTML = mode.response === "choose"
    ? (card.kind === "grammar"
        ? grammarOptions(card, current.dialect?.targetForm || card.es)
        : selectOptions(card, ALL_CARDS, progress[card.id]))
        .map((o) => `<button type="button" aria-pressed="false" data-option="${o.replace(/"/g, "&quot;")}">${o}</button>`).join("")
    : "";
  optsEl.querySelectorAll("[data-option]").forEach((b) =>
    b.addEventListener("click", () => {
      const now = Date.now();
      const submit = isDoubleTap(lastOptionTap, b.dataset.option, now) &&
        !$("#btn-reveal").hidden;
      selectedOption = b.dataset.option;
      optsEl.querySelectorAll("[data-option]").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      lastOptionTap = submit ? null : { option: b.dataset.option, at: now };
      if (submit) $("#btn-reveal").click();
    }));
  $("#attempt-wrap").hidden = mode.response !== "write";
  $("#attempt-label").textContent = card.kind === "grammar" ||
      mode.recall === "generation"
    ? "Your answer (Spanish)" : "Your answer (English)";
  $("#btn-mic").hidden = mode.response !== "speak";
  $("#btn-tts").textContent = mode.delivery === "listening" ? "🔊 Replay" : "🔊 Listen";
  const answerLang = card.kind === "grammar" || mode.recall === "generation"
    ? "Spanish" : "English";
  setText("#card-prompt-label", card.kind === "grammar"
    ? `Conjugate${mode.delivery === "reading" ? `: ${card.prompt}` : ""}` +
      (current.dialect?.target === "regional" ? " — regional (vos) form" : "") +
      ` · ${mode.response === "choose" ? "tap the form; double-tap to submit"
        : mode.response === "write" ? "write the form" : "say the form"}`
    : mode.recall === "aided"
      ? mode.response === "choose"
        ? "What does this mean? Tap the answer; double-tap to submit."
        : `What does this mean? ${mode.response === "write" ? "Write" : "Say"} it in ${answerLang}.`
      : `How do you say this in Spanish? ${mode.response === "write" ? "Write" : "Say"} it from scratch.`);
  $("#card-es").textContent = mode.delivery === "listening" ? "🎧"
    : card.kind === "grammar" ? card.prompt
    : mode.recall === "aided" ? promptCard.es : card.en;
  $("#card-pron").textContent = mode.delivery === "reading" &&
    mode.recall === "aided" && card.kind !== "grammar"
    ? promptCard.pronunciation : "";
  $("#card-dialect").textContent = mode.delivery === "listening" ? ""
    : current.dialect?.target === "regional" && mode.recall === "aided"
      ? `◆ Drilling the ${FOCUS_LABELS[settings.dialect.focusCountry]} form — standard: ${current.dialect.standardForm}`
      : current.dialect?.chips?.length && mode.recall === "aided"
        ? `Standard form · ${current.dialect.chips.map((c) => `${c.countryLabel}: ${c.form}`).join(" · ")}`
        : "";
  $("#challenge").hidden = false;
  $("#answer").hidden = true;
  $("#btn-reveal").hidden = false;
  $("#btn-next").hidden = true;
  $("#review-instructions")?.scrollIntoView({ block: "start" });
  $("#mic-result").textContent = mode.response === "speak" &&
      !recognitionAvailable()
    ? "🎤 Speech recognition isn't available in this browser."
    : "";
  $("#btn-mic").disabled = !recognitionAvailable();
  $("#btn-tts").disabled = !ttsAvailable();
  $("#btn-tts").title = "";
  if (mode.delivery === "listening") speakPrompt();
}
function speakPrompt(rate = current.ttsRate) {
  const { card, sessionMode: mode } = current;
  if (card.kind === "grammar")
    speak(card.prompt, ttsLocale(settings.dialect), rate);
  else if (mode.recall === "generation")
    speak(card.en.split("/")[0], "en-US", rate);
  else speak((current.promptCard || card).es, ttsLocale(settings.dialect), rate);
}
$("#btn-hint").addEventListener("click", () => {
  if (!current || hintsUsed >= MAX_HINT_LEVEL) return;
  hintsUsed += 1;
  const pseudoFormat = current.card.kind === "grammar" ||
    current.sessionMode.recall === "generation" ? "en-es" : "es-en";
  const hint = hintFor(current.promptCard || current.card, pseudoFormat, hintsUsed);
  $("#hint-text").textContent = hint
    ? `${hint.label}: ${hint.text}  (hint ${hintsUsed}/${MAX_HINT_LEVEL} — earns a little less)`
    : "";
  if (hintsUsed >= MAX_HINT_LEVEL) $("#btn-hint").disabled = true;
});
$("#attempt").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !$("#btn-reveal").hidden) {
    e.preventDefault();
    $("#btn-reveal").click();
  }
});
// Dynamic scoring: the answer is graded by how well it matched, never
// by asking how hard it felt. Exact list answers auto-advance; partial
// and missed answers stay up with the correct form and a Next button.
$("#btn-reveal").addEventListener("click", async () => {
  if (!current || currentResult) return;
  const { card, format, sessionMode: mode } = current;
  const promptCard = current.promptCard || card;
  const attempt = mode.response === "choose" ? (selectedOption || "")
    : mode.response === "speak" ? spokenAttempt : $("#attempt").value;
  let accentOnly = false;
  if (card.kind === "grammar" && attempt)
    accentOnly = checkConjugation(card.verb, card.tense, card.person, attempt)
      .accentOnly && current.dialect?.target !== "regional";
  const result = scoreAttempt({ targets: answerTargets(), attempt,
    response: mode.response, recall: mode.recall, hints: hintsUsed,
    accentOnly });
  currentResult = result;
  const points = current.points || current.difficulty;
  const earned = Math.round(result.score * points * 10) / 10;
  sessionScore = applyScore(sessionScore, result.score, points);
  syncSessionModeControls();
  const answerShown = answerTargets()[0];
  $("#attempt-feedback").textContent = !result.attempted
    ? `✗ No answer — 0/${points} pts. It was “${answerShown}”.`
    : result.outcome === "correct"
      ? `✅ Correct — +${earned}/${points} pts.`
      : result.outcome === "partial"
        ? `◐ Partial credit — +${earned}/${points} pts. ` +
          (accentOnly ? "Right form, wrong accent — accents change meaning. "
            : `You ${mode.response === "speak" ? "said" : "wrote"} “${attempt}”. `) +
          `Full answer: “${answerShown}”.`
        : `✗ Not quite — 0/${points} pts. It was “${answerShown}”.`;
  // Standard form primary, regular styling; regional variants as chips
  // with country tag + color, tap/hover for usage/register (title +
  // aria-label + note line — color is never the only indicator).
  const pres = current.dialect || presentationFor(card, settings.dialect);
  $("#card-answer-es").textContent = pres.standardForm;
  $("#card-standard").textContent =
    `Standard (Castilian)${pres.target === "regional"
      ? ` · ◆ drilled form: ${pres.targetForm} (${FOCUS_LABELS[settings.dialect.focusCountry]})` : ""}`;
  const chipsEl = $("#variant-chips");
  chipsEl.className = "variant-chips" +
    (pres.variantDisplay === "separate" ? " separate" : "");
  chipsEl.innerHTML = pres.chips.map((c, i) =>
    `<button type="button" class="chip chip-${c.country.toLowerCase()}" data-chip="${i}"
       aria-pressed="false" aria-label="${c.ariaLabel.replace(/"/g, "&quot;")}"
       title="${(c.note || c.countryLabel + " variant").replace(/"/g, "&quot;")}">
       ◆ <span class="chip-country">${c.countryLabel}</span> ${c.form}${c.isTarget ? " ★" : ""}
     </button>`).join("");
  $("#variant-note").textContent = pres.chips.length
    ? "Tap a ◆ chip for usage/register." : "";
  chipsEl.querySelectorAll("[data-chip]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const c = pres.chips[Number(btn.dataset.chip)];
      const on = btn.getAttribute("aria-pressed") !== "true";
      chipsEl.querySelectorAll("[data-chip]").forEach((b) =>
        b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", String(on));
      $("#variant-note").textContent = on
        ? `${c.countryLabel}: ${c.form}${c.pronunciation ? " (" + c.pronunciation + ")" : ""}` +
          `${c.example ? " — " + c.example : ""}${c.note ? " · " + c.note : ""}`
        : "Tap a ◆ chip for usage/register.";
      if (on) speak(c.form, ttsLocale({ focusCountry: c.country }), currentRate());
    }));
  $("#card-en").textContent = card.kind === "grammar"
    ? `${card.en} · ${card.prompt}`
    : `${card.en} · ${card.pronunciation}`;
  $("#card-example").textContent = promptCard.example || card.example;
  $("#card-note").textContent = card.note
    ? `${COUNTRY_LABELS[card.country || "general"]}: ${card.note}` : "";
  $("#elaboration-prompt").textContent =
    "Relate it: " + elaborationPrompt(progress[card.id]);
  $("#elaboration").value = progress[card.id]?.note || "";
  $("#challenge").hidden = true;
  $("#answer").hidden = false;
  $("#btn-reveal").hidden = true;
  $("#btn-next").hidden = false;
  $("#review-instructions")?.scrollIntoView({ block: "start" });
  // Record the dynamically derived grade; harder modes earn more.
  const weight = Math.round((0.85 + 0.075 * (points - 1)) *
    (hintsUsed ? Math.max(0.6, 0.85 ** hintsUsed) : 1) * 100) / 100;
  const modeOpts = { format, hints: hintsUsed };
  const st = current.stretch
    ? applyStretchResult(progress[card.id], result.grade, Date.now(), weight, modeOpts)
    : review(progress[card.id], result.grade, Date.now(), weight, modeOpts);
  progress[card.id] = st;
  profile = recordCardResult(profile, card, format, result.grade);
  profile = { ...profile, modeAnalytics: recordModeResult(
    profile.modeAnalytics, mode, result, points) };
  awardStudy({ points: earned, score: result.score,
    skills: skillsForMode(mode.delivery, mode.response),
    category: card.category, source: "review", label: `📚 ${card.es} — ${card.en}` });
  await Promise.all([saveProgress(progress), saveProfile(profile)]);
  syncNextDifficultyControls();
  if (result.outcome === "correct" && mode.response === "choose")
    autoAdvanceTimer = setTimeout(advanceAfterResult, 1100);
});
async function advanceAfterResult() {
  if (!current || !currentResult) return;
  clearTimeout(autoAdvanceTimer);
  const note = $("#elaboration").value.trim();
  if (note && progress[current.card.id]?.note !== note) {
    progress[current.card.id] = { ...progress[current.card.id], note };
    await saveProgress(progress);
  }
  const done = current;
  session.shift();
  // Failed recall returns later this session (retrieval again, not rereading).
  if (currentResult.grade === "again" && !done.retried)
    session.splice(Math.min(4, session.length), 0,
      { ...done, retried: true, stretch: false, bucket: "due", effectiveMode: null });
  // Auto-advance can land mid-drag: stick the blue needle first.
  if (pendingNextDifficulty === null)
    pendingNextDifficulty = storedDifficultyTarget() ??
      settings.wordDifficultyTarget ?? null;
  if (pendingNextDifficulty !== null)
    pendingNextDifficulty = snapDifficultyPending(pendingNextDifficulty);
  difficultyDrag = null;
  $("#difficulty-dial")?.classList.remove("dragging");
  if (pendingNextDifficulty !== null && session.length) {
    // Bring the queued word closest to the target difficulty forward,
    // or pull in a closer-stage card from outside the queue when the
    // queue itself cannot reach the target (e.g. all-new queue).
    // Mode is untouched: it changes only manually or by dice.
    const target = pendingNextDifficulty;
    const plan = planNextDifficulty(session, target);
    const external = externalDifficultyCandidate(target, plan);
    if (external) session.unshift(externalDifficultyEntry(external));
    else if (plan && plan.index > 0)
      session.unshift(session.splice(plan.index, 1)[0]);
    // Target sticks for every following word until dragged again;
    // the selected card keeps its own intrinsic difficulty.
  }
  nextCard();
}
$("#btn-next").addEventListener("click", advanceAfterResult);
$("#btn-tts").addEventListener("click", () => current && speakPrompt(settings.ttsRate));
$("#btn-mic").addEventListener("click", async () => {
  if (!current || currentResult) return;
  const spanish = current.card.kind === "grammar" ||
    current.sessionMode.recall === "generation";
  $("#mic-result").textContent =
    `🎤 Listening… answer in ${spanish ? "Spanish" : "English"}`;
  try {
    spokenAttempt = await listenOnce(
      spanish ? ttsLocale(settings.dialect) : "en-US");
    $("#mic-result").textContent = `🎤 Heard: “${spokenAttempt}”`;
    $("#btn-reveal").click(); // spoken answers submit when heard
  } catch (err) {
    $("#mic-result").textContent = err.message === "unsupported"
      ? "🎤 Speech recognition isn't available here — say it aloud, then submit to reveal."
      : "🎤 Didn't catch that — tap Say it and try again.";
  }
});

// Browse / search (vocab + slang + grammar drills)
const filter = $("#category-filter");
populateCategorySelect(filter);
function renderBrowse() {
  const q = $("#search").value.toLowerCase().trim();
  const cat = filter.value;
  const hits = filterByCountry(ALL_CARDS, $("#browse-country").value).filter((c) =>
    (!cat || c.category === cat) &&
    (!q || c.es.toLowerCase().includes(q) || c.en.toLowerCase().includes(q)
      || (c.standard || "").toLowerCase().includes(q)
      || (c.variants || []).some((v) => v.form.toLowerCase().includes(q))));
  $("#browse-count").textContent = `${hits.length} of ${ALL_CARDS.length} cards`;
  // Standard form primary; regional variants as tagged chips (country
  // name in text, color redundant), title = usage/register tooltip.
  $("#deck-list").innerHTML = hits.map((c) => {
    const pres = presentationFor(c, settings.dialect);
    const chips = pres.chips.map((v) =>
      `<span class="chip chip-${v.country.toLowerCase()}" title="${(v.note || "").replace(/"/g, "&quot;")}">◆ <span class="chip-country">${v.countryLabel}</span> ${v.form}</span>`).join(" ");
    return `
    <li><div><strong>${pres.standardForm}</strong> — ${c.en} ${chips}
      <div class="meta">${c.category} · ${COUNTRY_LABELS[c.country || "general"]}${c.pronunciation ? " · " + c.pronunciation : ""} · ${c.example}${c.note ? `<br>${c.note}` : ""}</div></div>
      <button data-say="${c.id}" aria-label="Listen to ${c.es}">🔊</button></li>`;
  }).join("");
  document.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => {
    const c = byId[b.dataset.say];
    speak(c.es, ttsLocale({ focusCountry: c.country === "general" ? settings.dialect.focusCountry : c.country }), currentRate());
  }));
}
$("#search").addEventListener("input", renderBrowse);
filter.addEventListener("change", renderBrowse);
$("#browse-country").addEventListener("change", renderBrowse);

// Dictionary mesh explorer (v73): walk word families up/down/sideways.
const MESH = buildMesh(DECK);
let meshTrail = [];
const escMesh = (t) => String(t ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;");
function meshChip(key, relation) {
  const n = MESH.get(key); if (!n) return "";
  return `<button type="button" class="chip mesh-word" data-mesh="${key}"><strong lang="es">${escMesh(n.es)}</strong> <span class="mesh-rel">${escMesh(n.pos)} · ${escMesh(n.en)}${relation ? " · " + escMesh(relation) : ""}</span></button>`;
}
function renderMesh(key) {
  if (!$("#mesh-detail")) return;
  const nb = neighbors(MESH, key); if (!nb) return;
  const n = nb.node, fam = familyOf(MESH, key);
  $("#mesh-breadcrumb").textContent = meshTrail.map(k => MESH.get(k)?.es).filter(Boolean).join(" → ");
  const group = (title, edges) => edges.length
    ? `<h3>${title}</h3><div class="variant-chips">${edges.map(e => meshChip(e.key, e.relation)).join("")}</div>` : "";
  $("#mesh-detail").innerHTML = `
    <p class="en" lang="es">${escMesh(n.es)} <button type="button" id="mesh-say" aria-label="Listen">🔊</button></p>
    <p>${escMesh(n.en)} · <em>${escMesh(n.pos)}</em>${n.category ? " · " + escMesh(n.category) : ""}${n.inDeck ? "" : " · family word"}</p>
    ${n.etymology ? `<p class="muted">Root <strong>${escMesh(n.root)}</strong> — ${escMesh(n.etymology)}</p>` : ""}
    ${n.example ? `<p lang="es">${escMesh(n.example)}</p>` : ""}
    ${group("↑ Derived from", nb.parents)}
    ${group("↓ Derives", nb.children)}
    ${group("↔ Family / siblings", nb.siblings)}
    <p class="muted">Family size ${fam.length} · mesh ${meshStats(MESH).connected} connected words</p>
    <button type="button" id="mesh-drill-btn" class="primary">Drill this family</button>`;
  $("#mesh-say")?.addEventListener("click", () => speak(n.es, ttsLocale({ focusCountry: settings.dialect.focusCountry }), currentRate()));
  $("#mesh-drill-btn")?.addEventListener("click", () => meshDrill(fam));
  document.querySelectorAll("[data-mesh]").forEach(b =>
    b.addEventListener("click", () => { meshTrail.push(b.dataset.mesh); renderMesh(b.dataset.mesh); }));
}
function meshDrill(fam, mount = "#mesh-drill") {
  const pool = fam.length >= 2 ? fam : [...MESH.values()].filter(x => x.inDeck).slice(0, 20);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = [...MESH.values()].filter(x => x.key !== target.key)
    .sort(() => Math.random() - .5).slice(0, 4);
  const choices = [target, ...others].sort(() => Math.random() - .5);
  $(mount).innerHTML = `<article class="card"><p>Which means “${escMesh(target.en)}”?</p>
    <div class="options">${choices.map(c =>
      `<button type="button" data-drill="${c.key}" lang="es">${escMesh(c.es)}</button>`).join("")}</div>
    <p id="${mount.slice(1)}-feedback" role="status"></p></article>`;
  document.querySelectorAll("[data-drill]").forEach(b => b.addEventListener("click", () => {
    const ok = b.dataset.drill === target.key;
    const fb = $(mount + "-feedback");
    if (fb) fb.textContent = ok ? `✓ ${target.es} — ${target.en}` : `✗ ${target.es} — ${target.en}`;
    if (ok) setTimeout(() => meshDrill(fam, mount), 900);
  }));
}
$("#mesh-search")?.addEventListener("input", (e) => {
  const hits = searchMesh(MESH, e.target.value, 24);
  $("#mesh-results").innerHTML = hits.map(n => meshChip(n.key, "")).join("");
  document.querySelectorAll("#mesh-results [data-mesh]").forEach(b =>
    b.addEventListener("click", () => { meshTrail = [b.dataset.mesh]; renderMesh(b.dataset.mesh); }));
});
$("#mesh-random")?.addEventListener("click", () => {
  const connected = [...MESH.values()].filter(n => n.root);
  const n = connected[Math.floor(Math.random() * connected.length)];
  meshTrail = [n.key]; renderMesh(n.key);
});
$("#mesh-back")?.addEventListener("click", () => {
  if (meshTrail.length > 1) { meshTrail.pop(); renderMesh(meshTrail[meshTrail.length - 1]); }
});
renderMesh(meshNorm("mojado")); meshTrail = [meshNorm("mojado")];

// Category mesh walk (v74): parent/child/prerequisites/unlocks/related,
// items + proficiency/completion, drill or build plan from any node.
let catTrail = ["alpinism"];
function catChip(node, why = "") {
  const st = nodeStatus(game, node);
  const icon = { locked: "🔒", suggested: "💡", unlocked: "▶️", complete: "✅" }[st.state];
  return `<button type="button" class="chip mesh-word" data-catmesh="${node.id}">${icon} <strong>${escMesh(node.label)}</strong> <span class="mesh-rel">level ${node.level}${st.attempts ? ` · ${st.accuracy}%` : ""}${why ? " · " + escMesh(why) : ""}</span></button>`;
}
function renderCatMesh(id) {
  if (!$("#catmesh-detail")) return;
  const nb = categoryNeighbors(id); if (!nb) return;
  const { node } = nb, st = nodeStatus(game, node);
  const items = categoryItems(node, DECK, PHRASES);
  $("#catmesh-breadcrumb").textContent =
    catTrail.map((x) => nodeById(x)?.label).filter(Boolean).join(" → ");
  const group = (title, nodes, why) => nodes.length
    ? `<h3>${title}</h3><div class="variant-chips">${nodes.map((x) => catChip(x, why ? why(x) : "")).join("")}</div>` : "";
  const sample = [...items.vocab.slice(0, 8), ...items.phrases.slice(0, 4)];
  $("#catmesh-detail").innerHTML = `
    <p class="en">${escMesh(node.label)}</p>
    <p>Level ${node.level} · ${st.state} · ${st.accuracy}% · ${st.attempts} attempts${st.completedAt ? ` · completed ${new Date(st.completedAt).toLocaleDateString()}` : ""}${st.retest ? ` · re-test ${RETEST_LABELS[st.retest.stage]}${st.retestDue ? " — DUE" : ` due ${new Date(st.retest.dueAt).toLocaleDateString()}`}` : ""}</p>
    <p class="muted">${items.total} items (${items.vocab.length} vocab + ${items.phrases.length} phrases) · tags: ${node.categories.join(", ")} · ${categoryMeshStats(DECK, PHRASES).nodes} categories in mesh</p>
    ${group("↑ Parent category", nb.parent ? [nb.parent] : [])}
    ${nb.ancestors.length > 1 ? `<p class="muted">Ancestors: ${nb.ancestors.map((x) => escMesh(x.label)).join(" ↑ ")}</p>` : ""}
    ${group("↓ Subcategories", nb.children)}
    ${group("Prerequisites (hard)", nb.prerequisites)}
    ${group("Suggested first", nb.suggested)}
    ${group("Unlocks", nb.unlocks)}
    ${group("Suggested for", nb.suggestedFor)}
    ${nb.related.length ? `<h3>↔ Related</h3><div class="variant-chips">${nb.related.map((r) => catChip(r.node, r.why.join(", "))).join("")}</div>` : ""}
    <h3>Items in this category</h3>
    <ul>${sample.map((c) => `<li><span lang="es">${escMesh(c.es)}</span> — ${escMesh(c.en)}</li>`).join("")}</ul>
    <div class="row"><button type="button" id="catmesh-drill-btn" class="primary">Drill this category</button>
    <button type="button" id="catmesh-plan-btn">Build plan from here</button></div>`;
  document.querySelectorAll("[data-catmesh]").forEach((b) =>
    b.addEventListener("click", () => { catTrail.push(b.dataset.catmesh); renderCatMesh(b.dataset.catmesh); }));
  $("#catmesh-drill-btn")?.addEventListener("click", () => catMeshDrill(node, items));
  $("#catmesh-plan-btn")?.addEventListener("click", () => {
    const plan = planForGoal(node.id);
    game.customPlans = [...(game.customPlans || []), plan]; saveGame();
    toast(`Plan created: ${plan.title} (${plan.units.length} units, prerequisites first) — see Profile`);
  });
}
function catMeshDrill(node, items) {
  const pool = [...items.vocab, ...items.phrases];
  if (pool.length < 2) return;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = [...DECK, ...PHRASES].filter((c) => c.en !== target.en)
    .sort(() => Math.random() - .5).slice(0, 4);
  const choices = [target, ...others].sort(() => Math.random() - .5);
  $("#catmesh-drill").innerHTML = `<article class="card"><p>Which means “${escMesh(target.en)}”?</p>
    <div class="options">${choices.map((c) =>
      `<button type="button" data-catdrill="${escMesh(c.en)}" lang="es">${escMesh(c.es)}</button>`).join("")}</div>
    <p id="catmesh-drill-feedback" role="status"></p></article>`;
  document.querySelectorAll("[data-catdrill]").forEach((b) => b.addEventListener("click", () => {
    const ok = b.dataset.catdrill === target.en;
    awardStudy({ points: ok ? 5 : 0, score: ok ? 1 : 0, skills: ["reading"],
      category: target.category, source: "category-mesh" });
    $("#catmesh-drill-feedback").textContent =
      `${ok ? "✓" : "✗"} ${target.es} — ${target.en}`;
    if (ok) setTimeout(() => { renderCatMesh(node.id); catMeshDrill(node, items); }, 900);
  }));
}
function setMeshMode(mode) {
  $("#mesh-words").hidden = mode !== "words";
  $("#mesh-categories").hidden = mode !== "categories";
  $("#mesh-graph").hidden = mode !== "graph";
  for (const m of ["words", "categories", "graph"])
    $(`#mesh-mode-${m}`)?.setAttribute("aria-pressed", String(mode === m));
  if (mode === "categories") renderCatMesh(catTrail[catTrail.length - 1]);
  if (mode === "graph") openGraph();
}
$("#mesh-mode-words")?.addEventListener("click", () => setMeshMode("words"));
$("#mesh-mode-categories")?.addEventListener("click", () => setMeshMode("categories"));
$("#mesh-mode-graph")?.addEventListener("click", () => setMeshMode("graph"));

// Mesh graph heat map (v78): canvas, pan/pinch/wheel zoom, semantic zoom
// categories -> hierarchy -> words, nodes fill as covered, heat -1..+1
// earned skill decayed by overdue time. Tap = definition + personal
// stats; double-tap / level buttons drill in; drill neighbours from card.
let graphState = null; // {level, focusCat, data, t, selected}
function graphData(level, focusCat) {
  if (level === "categories") return categoryGraph(DECK, progress);
  if (level === "hierarchy") return hierarchyGraph(focusCat, DECK, progress);
  return wordGraph(focusCat, DECK, progress, MESH);
}
function openGraph(level = graphState?.level || "categories",
    focusCat = graphState?.focusCat || "alpinism", fit = true) {
  const canvas = $("#graph-canvas"); if (!canvas) return;
  const data = graphData(level, focusCat);
  graphState = { level, focusCat, data,
    t: graphState?.t || { scale: scaleForLevel(level), tx: 0, ty: 0 },
    selected: graphState?.selected || null };
  if (fit) graphState.t = fitTransform(data.nodes,
    canvas.clientWidth || 600, canvas.clientHeight || 440);
  // semantic zoom: keep scale inside the level's band when switching
  if (zoomLevelForScale(graphState.t.scale) !== level && !fit)
    graphState.t.scale = scaleForLevel(level);
  document.querySelectorAll("[data-graph-level]").forEach((b) =>
    b.classList.toggle("primary", b.dataset.graphLevel === level));
  const focus = nodeById(focusCat);
  const topicSel = $("#graph-topic");
  if (topicSel && !topicSel.options.length) {
    topicSel.innerHTML = `<option value="">All topics</option>` +
      GRAPH_NODES.filter((n) => !n.parent).map((n) =>
        `<option value="${escMesh(n.id)}">${escMesh(n.label)}</option>`).join("");
    topicSel.addEventListener("change", () => {
      if (topicSel.value) openGraph("hierarchy", topicSel.value);
      else openGraph("categories", graphState?.focusCat); });
  }
  if (topicSel) topicSel.value = level === "categories" ? "" : focusCat;
  $("#graph-breadcrumb").textContent = level === "categories"
    ? "All topics · tap a bubble, double-tap to drill in"
    : `${focus?.label || focusCat} · ${data.nodes.length} ${level === "words" ? "words" : "bubbles"}`;
  drawGraph();
}
globalThis.matchMedia?.("(prefers-color-scheme: dark)")
  .addEventListener?.("change", () => drawGraph());
function drawGraph() {
  const canvas = $("#graph-canvas"); if (!canvas || !graphState) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = canvas.clientWidth || 600, H = canvas.clientHeight || 440;
  if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const { data, t, selected, level } = graphState;
  const pos = new Map(data.nodes.map((n) => [n.id, toScreen(t, n.x, n.y)]));
  ctx.lineWidth = 1;
  for (const e of data.edges) {
    const a = pos.get(e.a), b = pos.get(e.b); if (!a || !b) continue;
    ctx.strokeStyle = e.kind === "parent" ? "rgba(20,83,45,.45)"
      : e.kind === "requires" ? "rgba(180,83,9,.35)" : "rgba(100,116,139,.4)";
    ctx.setLineDash(e.kind === "requires" ? [4, 4] : []);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  const drawnLabels = [];
  for (const n of data.nodes) {
    const p = pos.get(n.id), r = Math.max(n.r * t.scale, 5);
    if (p.x < -60 || p.y < -60 || p.x > W + 60 || p.y > H + 60) continue;
    // hollow uncovered disc; covered fills bottom-up by fill fraction
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = dark ? "#1e2421" : "#fff"; ctx.fill();
    if (n.covered || n.fill > 0) {
      ctx.save(); ctx.clip();
      const fh = r * 2 * Math.min(n.fill || 0, 1);
      ctx.fillStyle = heatColor(n.heat, n.outside ? 0.35 : 0.88);
      ctx.fillRect(p.x - r, p.y + r - fh, r * 2, fh);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = selected === n.id ? (dark ? "#fff" : "#111")
      : heatColor(n.heat, 0.9);
    ctx.lineWidth = selected === n.id ? 3 : 1.6; ctx.stroke();
    const showLabel = level !== "words" || t.scale > 1.6 || selected === n.id
      || n.covered;
    if (showLabel && r > 6) {
      ctx.fillStyle = dark ? "#e8ebe9" : "#1c2420";
      ctx.font = `${level === "words" ? 11 : 12}px system-ui`;
      ctx.textAlign = "center";
      const label = n.label.length > 26 ? n.label.slice(0, 25) + "…" : n.label;
      const w = ctx.measureText(label).width, lx = p.x - w / 2, ly = p.y + r + 13;
      const clash = drawnLabels.some((d) => Math.abs(d.y - ly) < 13 &&
        lx < d.x + d.w && d.x < lx + w);
      if (!clash || selected === n.id) {
        // halo for readability over bubbles/lines
        ctx.lineWidth = 3; ctx.strokeStyle = dark ? "#141816" : "#f7f5ef";
        ctx.strokeText(label, p.x, ly); ctx.fillText(label, p.x, ly);
        drawnLabels.push({ x: lx, y: ly, w });
      }
    }
  }
}
function graphDetail(n) {
  const el = $("#graph-detail"); if (!el) return;
  if (!n) { el.innerHTML = `<p class="muted">Tap a node.</p>`; return; }
  graphState.selected = n.id; drawGraph();
  const fmtDate = (ms) => ms ? new Date(ms).toLocaleDateString() : "never";
  if (n.kind === "category") {
    const node = nodeById(n.catId), st = nodeStatus(game, node);
    el.innerHTML = `<p class="en">${escMesh(n.label)}</p>
      <p>Heat <strong>${n.heat === null ? "—" : (n.heat > 0 ? "+" : "") + n.heat}</strong>
      (${heatLabel(n.heat)}) · covered ${n.covered}/${n.total} words
      (${Math.round(n.coverage * 100)}%)</p>
      <p class="muted">Level ${n.level} · ${st.state} · ${st.accuracy}% over
      ${st.attempts} attempts${st.completedAt ? ` · completed ${fmtDate(st.completedAt)}` : ""}</p>
      <div class="row"><button type="button" id="graph-zoom-hier">Hierarchy</button>
      <button type="button" id="graph-zoom-words" class="primary">Words in here</button>
      <button type="button" id="graph-cat-walk">Walk category</button></div>`;
    $("#graph-zoom-hier")?.addEventListener("click", () => openGraph("hierarchy", n.catId));
    $("#graph-zoom-words")?.addEventListener("click", () => openGraph("words", n.catId));
    $("#graph-cat-walk")?.addEventListener("click", () => {
      catTrail.push(n.catId); setMeshMode("categories"); });
    return;
  }
  const card = n.cardId ? byId[n.cardId] : null;
  const meshNode = [...MESH.values()].find((x) =>
    x.es.toLowerCase() === n.label.toLowerCase());
  const nb = meshNode ? neighbors(MESH, meshNode.key) : null;
  el.innerHTML = `<p class="en" lang="es">${escMesh(n.label)}
    <button type="button" id="graph-say" aria-label="Listen">🔊</button></p>
    <p>${escMesh(n.en || card?.en || "")}${meshNode ? ` · <em>${escMesh(meshNode.pos)}</em>` : ""}
    ${n.category ? " · " + escMesh(n.category) : ""}</p>
    ${meshNode?.etymology ? `<p class="muted">Root <strong>${escMesh(meshNode.root)}</strong> — ${escMesh(meshNode.etymology)}</p>` : ""}
    ${card?.example ? `<p lang="es">${escMesh(card.example)}</p>` : ""}
    <p>Heat <strong>${n.heat === null ? "—" : (n.heat > 0 ? "+" : "") + n.heat}</strong>
    (${heatLabel(n.heat)}) · last tested ${fmtDate(n.lastTested)}
    ${n.covered ? `· accuracy ${n.accuracy}% · ${n.reviews} reviews, ${n.lapses} lapses
    · stage ${n.stage} · interval ${n.intervalDays}d · due ${fmtDate(n.due)}
    ${n.overdueDays ? `· ${n.overdueDays}d overdue` : ""}` : "· not covered yet"}</p>
    ${nb ? `<p class="muted">Neighbours: ${[...nb.parents, ...nb.children, ...nb.siblings]
      .slice(0, 8).map((e) => escMesh(MESH.get(e.key)?.es || "")).filter(Boolean).join(" · ") || "none yet"}</p>` : ""}
    <div class="row"><button type="button" id="graph-drill-btn" class="primary">Drill neighbours</button>
    ${meshNode ? `<button type="button" id="graph-walk-btn">Walk in Words mesh</button>` : ""}</div>`;
  $("#graph-say")?.addEventListener("click", () =>
    speak(n.label, ttsLocale({ focusCountry: settings.dialect.focusCountry }), currentRate()));
  $("#graph-drill-btn")?.addEventListener("click", () =>
    meshDrill(meshNode ? familyOf(MESH, meshNode.key) : [], "#graph-drill"));
  $("#graph-walk-btn")?.addEventListener("click", () => {
    meshTrail.push(meshNode.key); setMeshMode("words"); renderMesh(meshNode.key); });
}
document.querySelectorAll("[data-graph-level]").forEach((b) =>
  b.addEventListener("click", () => openGraph(b.dataset.graphLevel)));
$("#graph-fit")?.addEventListener("click", () =>
  openGraph(graphState?.level, graphState?.focusCat, true));
{ // pan / pinch / wheel / tap / double-tap on the canvas
  const canvas = $("#graph-canvas");
  if (canvas) {
    const pointers = new Map(); let moved = 0, lastTap = 0, lastNode = null;
    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); moved = 0;
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId) || !graphState) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (pointers.size === 1) {
        const dx = e.offsetX - prev.x, dy = e.offsetY - prev.y;
        moved += Math.abs(dx) + Math.abs(dy);
        graphState.t.tx += dx; graphState.t.ty += dy; drawGraph();
      } else if (pointers.size === 2) {
        const [p1, p2] = [...pointers.values()];
        const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (canvas._pinchD) {
          graphState.t = zoomAt(graphState.t, (p1.x + p2.x) / 2,
            (p1.y + p2.y) / 2, d / canvas._pinchD);
          moved += 10; drawGraph(); maybeSemanticZoom();
        }
        canvas._pinchD = d;
      }
    });
    const endPointer = (e) => {
      const wasPinch = pointers.size > 1;
      pointers.delete(e.pointerId); canvas._pinchD = null;
      if (wasPinch || moved > 6 || !graphState) return;
      const n = hitTest(graphState.data.nodes, graphState.t, e.offsetX, e.offsetY);
      const now = Date.now();
      if (n && lastNode === n.id && now - lastTap < 400) { // double-tap drill in
        if (n.kind === "category")
          openGraph(graphState.level === "categories" ? "hierarchy" : "words", n.catId);
        else graphDetail(n);
        lastNode = null; return;
      }
      lastTap = now; lastNode = n?.id || null;
      if (n) graphDetail(n);
    };
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault(); if (!graphState) return;
      graphState.t = zoomAt(graphState.t, e.offsetX, e.offsetY,
        e.deltaY < 0 ? 1.12 : 1 / 1.12);
      drawGraph(); maybeSemanticZoom();
    }, { passive: false });
    function maybeSemanticZoom() {
      // Crossing a scale band switches level around the focus category.
      const lvl = zoomLevelForScale(graphState.t.scale);
      if (lvl !== graphState.level) {
        const keep = graphState.t;
        openGraph(lvl, graphState.focusCat, false);
        graphState.t = { ...keep, scale: Math.max(keep.scale, 0.3) };
        drawGraph();
      }
    }
  }
}
$("#catmesh-search")?.addEventListener("input", (e) => {
  const hits = searchCategories(e.target.value);
  $("#catmesh-results").innerHTML = hits.map((x) => catChip(x)).join("");
  document.querySelectorAll("#catmesh-results [data-catmesh]").forEach((b) =>
    b.addEventListener("click", () => { catTrail = [b.dataset.catmesh]; renderCatMesh(b.dataset.catmesh); }));
});
$("#catmesh-random")?.addEventListener("click", () => {
  const n = randomCategory(); catTrail = [n.id]; renderCatMesh(n.id);
});
$("#catmesh-back")?.addEventListener("click", () => {
  if (catTrail.length > 1) { catTrail.pop(); renderCatMesh(catTrail[catTrail.length - 1]); }
});


// Match — index-card strips, Spanish onto English. Drag with mouse or
// finger, or tap a Spanish strip then tap its translation (also the
// keyboard path: strips are buttons). Aided recall, so no SRS change.
const matchCategory = $("#match-category");
populateCategorySelect(matchCategory, {
  include: (c) => CATEGORIES.includes(c) &&
    !["slang", "cussing", "idioms"].includes(c),
});
let matchState = null;
let oppositesHardState = null;
let fillBlankState = null;
let fillBlankChoice = "";
let lastFillTap = null;
let fillBlankAdvanceTimer = null;
function clearFillBlankAdvance() {
  clearTimeout(fillBlankAdvanceTimer);
  fillBlankAdvanceTimer = null;
}
function advanceFillBlank() {
  clearFillBlankAdvance();
  if (!fillBlankState) return;
  nextFillBlank(fillBlankState); fillBlankChoice = ""; lastFillTap = null;
  renderFillBlank();
}
const matchMode = () => $("#match-mode").value;
function newMatchRound() {
  clearFillBlankAdvance(); startMatchTimer();
  const mode = matchMode(), size = Number($("#match-size").value);
  const fillMode = mode === "fill-easy" || mode === "fill-hard";
  $("#match-category-label").hidden = mode !== "translation" && !fillMode;
  $("#match-size-label").textContent = fillMode || mode === "opposites-hard"
    ? "Questions" : "Pairs";
  $("#match-board").hidden = mode === "opposites-hard" || fillMode;
  $("#opposites-hard").hidden = mode !== "opposites-hard";
  $("#fill-blank").hidden = !fillMode;
  $("#match-done").hidden = true;
  if (mode === "translation") {
    $("#match-title").textContent = "Match the strips";
    $("#match-instructions").textContent =
      "Drag each Spanish strip onto its English match — or tap a Spanish " +
      "strip, then tap its translation. Aided recall: all the answers are " +
      "in front of you, so this doesn't change your review intervals.";
    matchState = createMatchState(buildRound(DECK, {
      category: matchCategory.value, size }));
    renderMatch();
  } else if (mode === "opposites-pairs") {
    $("#match-title").textContent = "Opposites — pairs";
    $("#match-instructions").textContent =
      "Drag each Spanish strip onto its opposite — or tap a strip, then " +
      "tap its opposite. Aided recall: every answer is in front of you.";
    matchState = createMatchState(buildOppositesRound({ size }));
    renderMatch();
  } else if (fillMode) {
    const easy = mode === "fill-easy";
    $("#match-title").textContent =
      `Fill in the blank — ${easy ? "easy" : "hard"}`;
    $("#match-instructions").textContent = easy
      ? "Choose the Spanish word or phrase that completes each sentence — " +
        "tap to select, double-tap to submit and move on after a second. " +
        "Aided recall: the answer is among the options."
      : "No options: write the missing Spanish word or phrase from scratch, " +
        "then submit.";
    fillBlankState = buildFillBlankRound(DECK, {
      category: matchCategory.value, size, mode: easy ? "easy" : "hard" });
    fillBlankChoice = ""; lastFillTap = null;
    renderFillBlank();
  } else {
    $("#match-title").textContent = "Opposites — hard";
    $("#match-instructions").textContent =
      "No strips to choose from: recall the opposite in Spanish and type it.";
    oppositesHardState = buildOppositesHardRound({ size });
    renderOppositesHard();
  }
}
function renderOppositesHard() {
  const q = oppositesHardState.questions[oppositesHardState.index];
  $("#match-score").textContent = oppositesHardScore(oppositesHardState);
  const input = $("#opposites-answer"), submit = $("#btn-opposites-submit"),
    next = $("#btn-opposites-next"), feedback = $("#opposites-feedback");
  if (!q) {
    $("#opposites-prompt").textContent = "Round done";
    $("#opposites-prompt-en").textContent = "";
    input.hidden = submit.hidden = next.hidden = true;
    feedback.textContent = oppositesHardState.correct ===
      oppositesHardState.questions.length
      ? "✅ Perfect round — every opposite recalled. New round?"
      : `✅ Round done: ${oppositesHardScore(oppositesHardState)}. New round?`;
    return;
  }
  $("#opposites-prompt").textContent = q.prompt;
  $("#opposites-prompt-en").textContent = `(${q.promptEn})`;
  input.hidden = false; input.value = ""; input.disabled = false;
  submit.hidden = false; submit.disabled = false; next.hidden = true;
  feedback.textContent = "";
  input.focus();
}
function submitOpposite() {
  if (!oppositesHardState || oppositesHardState.locked) return;
  const { correct, question: q } = answerOpposite(
    oppositesHardState, $("#opposites-answer").value);
  $("#match-score").textContent = oppositesHardScore(oppositesHardState);
  const answers = (q.answers || [q.answer]).join(" / ");
  const answerEns = (q.answerEns || [q.answerEn]).join(" / ");
  $("#opposites-feedback").textContent = correct
    ? `✅ ${q.prompt} ↔ ${answers} (${q.promptEn} ↔ ${answerEns})`
    : `❌ ${q.prompt} ↔ ${answers} (${q.promptEn} ↔ ${answerEns})`;
  $("#opposites-answer").disabled = true;
  $("#btn-opposites-submit").hidden = true;
  const next = $("#btn-opposites-next");
  next.hidden = false;
  next.textContent = oppositesHardState.index >=
    oppositesHardState.questions.length - 1 ? "Finish" : "Next";
  next.focus();
}
function renderFillBlank() {
  const q = fillBlankState.questions[fillBlankState.index];
  $("#match-score").textContent = fillBlankScore(fillBlankState);
  const input = $("#fill-answer"), submit = $("#btn-fill-submit"),
    next = $("#btn-fill-next"), listen = $("#btn-fill-listen"),
    feedback = $("#fill-feedback"), options = $("#fill-options");
  if (!q) {
    $("#fill-prompt").textContent = "Round done";
    $("#fill-meta").textContent = "";
    options.innerHTML = "";
    input.hidden = submit.hidden = next.hidden = listen.hidden = true;
    feedback.textContent = fillBlankState.correct ===
      fillBlankState.questions.length
      ? "✅ Perfect round — every blank completed. New round?"
      : `✅ Round done: ${fillBlankScore(fillBlankState)}. New round?`;
    return;
  }
  $("#fill-prompt").textContent = q.prompt;
  $("#fill-meta").textContent = `${q.category} · ${q.en}`;
  const easy = fillBlankState.mode === "easy";
  options.hidden = !easy;
  options.innerHTML = easy ? q.options.map((option) =>
    `<button type="button" data-fill-option="${option.replace(/"/g, "&quot;")}" ` +
    `aria-pressed="${option === fillBlankChoice}"` +
    `${option === fillBlankChoice ? ' class="selected"' : ""}>${option}</button>`
  ).join("") : "";
  options.querySelectorAll("[data-fill-option]").forEach((button) =>
    button.addEventListener("click", () => {
      if (fillBlankState.locked) return;
      // Same fast path as flashcards: double-tap/click the same option
      // within 500 ms to submit it, no trip to Submit answer.
      const now = Date.now();
      const submit = isDoubleTap(lastFillTap, button.dataset.fillOption, now);
      fillBlankChoice = button.dataset.fillOption;
      lastFillTap = submit ? null
        : { option: button.dataset.fillOption, at: now };
      renderFillBlank();
      if (submit) submitFillBlank({ autoAdvance: true });
    }));
  input.hidden = easy;
  input.value = ""; input.disabled = false;
  submit.hidden = false;
  submit.disabled = easy && !fillBlankChoice;
  next.hidden = true; listen.hidden = true;
  feedback.textContent = "";
  if (!easy) input.focus();
}
function submitFillBlank({ autoAdvance = false } = {}) {
  if (!fillBlankState || fillBlankState.locked) return;
  const response = fillBlankState.mode === "easy"
    ? fillBlankChoice : $("#fill-answer").value;
  if (!response.trim()) return;
  const { correct, question: q } = answerFillBlank(fillBlankState, response);
  $("#match-score").textContent = fillBlankScore(fillBlankState);
  $("#fill-feedback").textContent = correct
    ? `✅ ${q.sentence} (${q.es} = ${q.en})`
    : `❌ ${q.sentence} (${q.es} = ${q.en})`;
  $("#fill-answer").disabled = true;
  $("#btn-fill-submit").hidden = true;
  $("#btn-fill-listen").hidden = false;
  document.querySelectorAll("[data-fill-option]").forEach((button) => {
    button.disabled = true;
    if (button.dataset.fillOption === q.answer)
      button.classList.add("correct");
    else if (button.dataset.fillOption === response)
      button.classList.add("wrong");
  });
  const next = $("#btn-fill-next");
  next.hidden = false;
  next.textContent = fillBlankState.index >=
    fillBlankState.questions.length - 1 ? "Finish" : "Next";
  next.focus();
  if (autoAdvance) {
    // Double-tap is the fast path: show the result briefly, then load
    // the next question (or the round-done screen) automatically.
    // Capture state+index so a stale timer can never skip a question
    // after a manual Next, Listen, or new round.
    const submittedState = fillBlankState;
    const submittedIndex = fillBlankState.index;
    clearFillBlankAdvance();
    fillBlankAdvanceTimer = setTimeout(() => {
      fillBlankAdvanceTimer = null;
      if (fillBlankState === submittedState && fillBlankState.locked &&
          fillBlankState.index === submittedIndex)
        advanceFillBlank();
    }, 1000);
  }
}
function renderMatch() {
  const strip = (p, lang) => {
    const matched = matchState.matched.has(p.id);
    const selected = lang === "es" && matchState.selected === p.id;
    return `<button class="strip strip-${lang}${matched ? " matched" : ""}` +
      `${selected ? " selected" : ""}" data-match-${lang}="${p.id}"` +
      `${matched ? " disabled" : ""} aria-pressed="${selected}">` +
      `${lang === "es" ? p.es : p.en}${matched ? " ✓" : ""}</button>`;
  };
  $("#match-es").innerHTML =
    matchState.round.spanish.map((p) => strip(p, "es")).join("");
  $("#match-en").innerHTML =
    matchState.round.english.map((p) => strip(p, "en")).join("");
  $("#match-score").textContent = matchScore(matchState);
  const done = $("#match-done");
  const finished = matchState.matched.size === matchState.round.pairs.length;
  done.hidden = !finished;
  if (finished) finishMatchTimer();
  if (finished)
    done.textContent = matchState.mistakes === 0
      ? "✅ Perfect round — every pair matched first try. New round?"
      : `✅ Round done with ${matchState.mistakes} ` +
        `mistake${matchState.mistakes === 1 ? "" : "s"}. New round?`;
  wireMatchStrips();
}
function tryMatch(esId, enId) {
  const { correct, already } = attemptMatch(matchState, esId, enId);
  renderMatch();
  if (!correct && !already) {
    // Flash the two strips that don't belong together.
    for (const sel of [`[data-match-es="${esId}"]`,
                       `[data-match-en="${enId}"]`]) {
      const el = document.querySelector(sel);
      if (el) { el.classList.add("wrong");
        setTimeout(() => el.classList.remove("wrong"), 600); }
    }
  }
}
function wireMatchStrips() {
  document.querySelectorAll("[data-match-es]").forEach((el) => {
    el.addEventListener("click", () => {
      if (el.dataset.dragged) { delete el.dataset.dragged; return; }
      matchState.selected =
        matchState.selected === el.dataset.matchEs
          ? null : el.dataset.matchEs;
      renderMatch();
    });
    // Pointer drag: strip follows the finger/cursor; dropping on an
    // English strip attempts the pair. Movement under the slop is a tap.
    el.addEventListener("pointerdown", (e) => {
      if (el.disabled) return;
      const startX = e.clientX, startY = e.clientY;
      let dragging = false;
      el.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) < 6) return;
        dragging = true;
        el.classList.add("dragging");
        el.style.transform = `translate(${dx}px, ${dy}px) rotate(-1.5deg)`;
      };
      const up = (ev) => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        el.classList.remove("dragging");
        el.style.transform = "";
        if (!dragging) return;
        el.dataset.dragged = "1"; // swallow the click after a drag
        el.style.visibility = "hidden";
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        el.style.visibility = "";
        const target = under?.closest?.("[data-match-en]");
        if (target && !target.disabled)
          tryMatch(el.dataset.matchEs, target.dataset.matchEn);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    });
  });
  document.querySelectorAll("[data-match-en]").forEach((el) =>
    el.addEventListener("click", () => {
      if (matchState.selected)
        tryMatch(matchState.selected, el.dataset.matchEn);
    }));
}
$("#btn-match-new").addEventListener("click", newMatchRound);
$("#match-mode").addEventListener("change", newMatchRound);
$("#btn-opposites-submit").addEventListener("click", submitOpposite);
$("#opposites-answer").addEventListener("keydown", (e) => {
  if (e.key === "Enter") submitOpposite();
});
$("#btn-opposites-next").addEventListener("click", () => {
  nextOpposite(oppositesHardState); renderOppositesHard();
});
$("#btn-fill-submit").addEventListener("click", submitFillBlank);
$("#fill-answer").addEventListener("keydown", (e) => {
  if (e.key === "Enter") submitFillBlank();
});
$("#btn-fill-next").addEventListener("click", advanceFillBlank);
$("#btn-fill-listen").addEventListener("click", () => {
  clearFillBlankAdvance(); // stay on this result while listening
  const q = fillBlankState?.questions[fillBlankState.index];
  if (q && fillBlankState.locked)
    speak(q.sentence, ttsLocale(settings.dialect), currentRate());
});
$("#btn-opposites-listen").addEventListener("click", () => {
  const q = oppositesHardState?.questions[oppositesHardState.index];
  if (q) speak(q.prompt, ttsLocale(settings.dialect), currentRate());
});
matchCategory.addEventListener("change", newMatchRound);
$("#match-size").addEventListener("change", newMatchRound);

// Verb activity: infinitive vocab gate, then the 3x3 conjugation
// matrix. State persists in localStorage per verb/tense, so moving
// between verbs or tenses and back never loses answers; each tense
// saves (draft, autosaved on every edit + Save button) and submits
// separately.
const VERB_ACTIVITY_KEY = "spanish-verb-activity-v1";
const verbPoolList = verbPool(DECK);
let verbActivity = { index: 0, tense: "present", mode: "aided", tenseFocus: "all",
  byVerb: {} };
try {
  const saved = JSON.parse(localStorage.getItem(VERB_ACTIVITY_KEY) || "null");
  if (saved && typeof saved === "object") verbActivity = {
    index: Math.min(Math.max(0, saved.index || 0), verbPoolList.length - 1),
    tense: VERB_TENSES.includes(saved.tense) ? saved.tense : "present",
    mode: VERB_MODES.includes(saved.mode) ? saved.mode : "aided", tenseFocus: TENSE_FOCUS[saved.tenseFocus] ? saved.tenseFocus : "all",
    byVerb: saved.byVerb || {} };
} catch {}
let selectedVerbChip = null;
let selectedVerbVocabChoice = null;
let lastVerbVocabTap = null;
const currentVerb = () => verbPoolList[verbActivity.index];
function currentVerbState() {
  const verb = currentVerb();
  if (!verbActivity.byVerb[verb.id])
    verbActivity.byVerb[verb.id] = createVerbState(verb);
  const state = verbActivity.byVerb[verb.id];
  // Older/partial saves: fill any missing tense slots.
  for (const tense of VERB_TENSES)
    if (!state.tenses[tense])
      state.tenses[tense] = { answers: {}, submitted: null, savedAt: null };
  return state;
}
function persistVerbActivity() {
  try { localStorage.setItem(VERB_ACTIVITY_KEY,
    JSON.stringify(verbActivity)); } catch {}
}
function renderVerbActivity() {
  const verb = currentVerb();
  const state = currentVerbState();
  const tf=$("#verb-tense-focus"); if(tf) tf.value=verbActivity.tenseFocus;
  setText("#verb-position",
    `Verb ${verbActivity.index + 1} of ${verbPoolList.length}`);
  setText("#verb-infinitive", verb.es);
  $("#verb-prev").disabled = verbActivity.index <= 0;
  $("#verb-next").disabled =
    verbActivity.index >= verbPoolList.length - 1;
  const choices = $("#verb-vocab-choices");
  choices.innerHTML = vocabChoices(verb, verbPoolList).map((choice) =>
    `<button type="button" data-vocab-choice="${choice.replace(/"/g, "&quot;")}"
      class="${choice === selectedVerbVocabChoice ? "active" : ""}"
      aria-pressed="${choice === selectedVerbVocabChoice}">${choice}</button>`)
    .join("");
  $("#verb-vocab-attempt").value =
    vocabChoices(verb, verbPoolList).includes(state.vocab.attempt)
      ? "" : state.vocab.attempt || "";
  setText("#verb-vocab-feedback", state.vocab.unlocked
    ? `✓ ${verb.es} = ${verb.en}. Matrix unlocked.`
    : state.vocab.tries
      ? `✗ Not yet — try again. The matrix unlocks when the meaning is right.`
      : "");
  $("#verb-matrix-wrap").hidden = !state.vocab.unlocked;
  if (state.vocab.unlocked) renderVerbMatrix();
  persistVerbActivity();
}
function renderVerbMatrix() {
  const verb = currentVerb();
  const state = currentVerbState();
  const tense = verbActivity.tense;
  const slot = state.tenses[tense];
  $("#verb-tense-tabs").innerHTML = tensesForFocus(verbActivity.tenseFocus).map((t) => {
    const progress = verbTenseProgress(state, t);
    const mark = progress.submitted
      ? ` ✓${progress.submitted.correct}/${progress.submitted.total}`
      : progress.filled ? ` ·${progress.filled}` : "";
    return `<button type="button" role="tab" data-verb-tense="${t}"
      aria-selected="${t === tense}">${VERB_TENSE_LABELS[t]}${mark}</button>`;
  }).join("");
  $("#verb-mode-tabs").innerHTML = VERB_MODES.map((m) =>
    `<button type="button" data-verb-mode="${m}"
      aria-pressed="${m === verbActivity.mode}">${VERB_MODE_LABELS[m]}</button>`)
    .join("");
  setText("#verb-matrix-title",
    `${verb.es} (${verb.en}) — ${VERB_TENSE_LABELS[tense]}` +
    (slot.submitted
      ? ` · submitted ${slot.submitted.correct}/${slot.submitted.total}`
      : slot.savedAt ? " · draft saved" : ""));
  // Aided chips: correct forms + distractors; placed chips leave the
  // tray, tapping a filled cell returns its chip.
  const placed = Object.values(slot.answers).filter(Boolean);
  const chips = verbChips(verb.es, tense);
  const tray = [...chips];
  for (const form of placed) {
    const i = tray.findIndex((chip) => chip.form === form);
    if (i >= 0) tray.splice(i, 1);
  }
  $("#verb-chips").hidden = verbActivity.mode !== "aided";
  $("#verb-chips").innerHTML = verbActivity.mode === "aided"
    ? tray.map((chip) =>
      `<button type="button" class="verb-answer-chip" draggable="true"
        data-verb-chip="${chip.form.replace(/"/g, "&quot;")}"
        aria-pressed="${selectedVerbChip === chip.form}">${chip.form}</button>`)
      .join("") || `<span class="muted">All chips placed — tap a cell to return one.</span>`
    : "";
  const cellHtml = (person) => {
    const answer = conjugateVerb(verb.es, tense, person);
    if (!answer) return `<span class="muted">—</span>`;
    const value = slot.answers[person] || "";
    const result = slot.submitted?.results?.[person];
    const verdict = result
      ? result.correct ? `<span class="verb-ok">✓</span>`
        : `<span class="verb-bad">✗ ${result.answer}` +
          `${result.accentOnly ? " (accent)" : ""}</span>`
      : "";
    const label = `<label>${VERB_PERSON_LABELS[person]}</label>`;
    const hint = VERB_PERSON_HINTS[person];
    if (verbActivity.mode === "aided")
      return `${label}<button type="button" class="verb-cell-drop"
        data-verb-cell="${person}">${value || `${hint} — drop here`}</button>${verdict}`;
    if (verbActivity.mode === "speak")
      return `${label}<button type="button" class="verb-cell-speak"
        data-verb-speak="${person}">🎤 ${value || `${hint} — tap to speak`}</button>${verdict}`;
    return `${label}<input type="text" autocomplete="off"
      autocapitalize="off" lang="es" data-verb-input="${person}"
      placeholder="${hint}"
      value="${value.replace(/"/g, "&quot;")}"
      aria-label="${VERB_PERSON_LABELS[person]} (${hint}) ${VERB_TENSE_LABELS[tense]}">${verdict}`;
  };
  $("#verb-matrix").innerHTML =
    `<tr><th></th><th>Singular</th><th>Plural</th></tr>` +
    VERB_MATRIX.map((row) =>
      `<tr><th>${row.label}</th>${row.cells.map((persons) =>
        `<td>${persons.map(cellHtml).join("")}</td>`).join("")}</tr>`)
      .join("");
  setText("#verb-matrix-feedback", slot.submitted
    ? `${VERB_TENSE_LABELS[tense]} submitted: ` +
      `${slot.submitted.correct}/${slot.submitted.total} correct. ` +
      `Edit any cell to retry it; other tenses keep their own answers.`
    : verbActivity.mode === "aided"
      ? "Drag a chip into a cell, or tap a chip then tap a cell."
      : verbActivity.mode === "speak"
        ? "Tap a cell and say the form."
        : "Type each form; accents count.");
}
function checkVerbVocab(attempt) {
  if (!String(attempt || "").trim()) {
    setText("#verb-vocab-feedback",
      "Tap a meaning to select it, then submit — or double-tap it.");
    return;
  }
  const verb = currentVerb();
  const state = currentVerbState();
  selectedVerbVocabChoice =
    vocabChoices(verb, verbPoolList).includes(attempt) ? attempt : null;
  lastVerbVocabTap = null;
  answerVocab(state, verb, attempt);
  persistVerbActivity();
  renderVerbActivity();
}
// Same selection as the other vocab: a single tap only selects the
// meaning; Submit answer checks it. Double-tapping/clicking the same
// choice within 500 ms submits it directly. A different choice, or a
// slower repeat tap, only changes/keeps the selection — no try counted.
$("#verb-vocab-choices")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-vocab-choice]");
  if (!btn) return;
  const now = Date.now();
  const submit = isDoubleTap(lastVerbVocabTap, btn.dataset.vocabChoice, now);
  selectedVerbVocabChoice = btn.dataset.vocabChoice;
  lastVerbVocabTap = submit ? null
    : { option: btn.dataset.vocabChoice, at: now };
  $("#verb-vocab-attempt").value = "";
  document.querySelectorAll("[data-vocab-choice]").forEach((x) => {
    x.classList.toggle("active", x === btn);
    x.setAttribute("aria-pressed", String(x === btn));
  });
  if (submit) checkVerbVocab(btn.dataset.vocabChoice);
  else setText("#verb-vocab-feedback",
    `Selected “${btn.dataset.vocabChoice}” — tap it again or press Submit answer.`);
});
$("#verb-vocab-choices")?.addEventListener("dblclick", (e) => {
  const btn = e.target.closest("[data-vocab-choice]");
  if (btn) { checkVerbVocab(btn.dataset.vocabChoice); }
});
$("#verb-vocab-attempt")?.addEventListener("input", (e) => {
  if (!e.target.value) return;
  selectedVerbVocabChoice = null; lastVerbVocabTap = null;
  document.querySelectorAll("[data-vocab-choice]").forEach((x) => {
    x.classList.remove("active");
    x.setAttribute("aria-pressed", "false");
  });
});
$("#verb-vocab-check")?.addEventListener("click", () =>
  checkVerbVocab($("#verb-vocab-attempt").value.trim()
    ? $("#verb-vocab-attempt").value : selectedVerbVocabChoice));
$("#verb-vocab-attempt")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") checkVerbVocab(e.target.value);
});
$("#verb-vocab-say")?.addEventListener("click", () =>
  speak(currentVerb().es, ttsLocale(settings.dialect), settings.ttsRate));
$("#verb-prev")?.addEventListener("click", () => {
  verbActivity.index = Math.max(0, verbActivity.index - 1);
  selectedVerbChip = null; selectedVerbVocabChoice = null;
  lastVerbVocabTap = null; renderVerbActivity();
});
$("#verb-next")?.addEventListener("click", () => {
  verbActivity.index = Math.min(verbPoolList.length - 1,
    verbActivity.index + 1);
  selectedVerbChip = null; selectedVerbVocabChoice = null;
  lastVerbVocabTap = null; renderVerbActivity();
});
$("#verb-tense-focus")?.addEventListener("change", (e) => {
  verbActivity.tenseFocus = e.target.value;
  const allowed = tensesForFocus(verbActivity.tenseFocus);
  if (!allowed.includes(verbActivity.tense)) verbActivity.tense = allowed[0];
  selectedVerbChip = null; persistVerbActivity(); renderVerbActivity();
});
$("#verb-tense-tabs")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-verb-tense]");
  if (!btn) return;
  verbActivity.tense = btn.dataset.verbTense;
  selectedVerbChip = null; persistVerbActivity(); renderVerbMatrix();
});
$("#verb-mode-tabs")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-verb-mode]");
  if (!btn) return;
  verbActivity.mode = btn.dataset.verbMode;
  selectedVerbChip = null; persistVerbActivity(); renderVerbMatrix();
});
$("#verb-chips")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-verb-chip]");
  if (!btn) return;
  selectedVerbChip = selectedVerbChip === btn.dataset.verbChip
    ? null : btn.dataset.verbChip;
  renderVerbMatrix();
});
$("#verb-chips")?.addEventListener("dragstart", (e) => {
  const btn = e.target.closest("[data-verb-chip]");
  if (!btn) return;
  selectedVerbChip = btn.dataset.verbChip;
  e.dataTransfer?.setData("text/plain", selectedVerbChip);
});
$("#verb-matrix")?.addEventListener("click", async (e) => {
  const state = currentVerbState();
  const drop = e.target.closest("[data-verb-cell]");
  if (drop) {
    const person = drop.dataset.verbCell;
    if (selectedVerbChip) {
      setVerbAnswer(state, verbActivity.tense, person, selectedVerbChip);
      selectedVerbChip = null;
    } else if (state.tenses[verbActivity.tense].answers[person]) {
      setVerbAnswer(state, verbActivity.tense, person, "");
    }
    persistVerbActivity(); renderVerbMatrix(); return;
  }
  const speakBtn = e.target.closest("[data-verb-speak]");
  if (speakBtn) {
    const person = speakBtn.dataset.verbSpeak;
    speakBtn.textContent = "🎤 Listening…";
    try {
      const heard = await listenOnce(ttsLocale(settings.dialect));
      setVerbAnswer(state, verbActivity.tense, person, heard.trim());
    } catch {
      setText("#verb-matrix-feedback",
        "Speech recognition unavailable here — use text entry or aided chips.");
    }
    persistVerbActivity(); renderVerbMatrix();
  }
});
$("#verb-matrix")?.addEventListener("dragover", (e) => {
  if (e.target.closest("[data-verb-cell]")) e.preventDefault();
});
$("#verb-matrix")?.addEventListener("drop", (e) => {
  const drop = e.target.closest("[data-verb-cell]");
  if (!drop) return;
  e.preventDefault();
  const form = e.dataTransfer?.getData("text/plain") || selectedVerbChip;
  if (form) setVerbAnswer(currentVerbState(), verbActivity.tense,
    drop.dataset.verbCell, form);
  selectedVerbChip = null; persistVerbActivity(); renderVerbMatrix();
});
$("#verb-matrix")?.addEventListener("input", (e) => {
  const input = e.target.closest("[data-verb-input]");
  if (!input) return;
  // Autosave draft on every keystroke without re-rendering (focus).
  setVerbAnswer(currentVerbState(), verbActivity.tense,
    input.dataset.verbInput, input.value);
  persistVerbActivity();
});
$("#verb-save")?.addEventListener("click", () => {
  const state = currentVerbState();
  state.tenses[verbActivity.tense].savedAt = Date.now();
  persistVerbActivity(); renderVerbMatrix();
  setText("#verb-matrix-feedback",
    `${VERB_TENSE_LABELS[verbActivity.tense]} draft saved. ` +
    "Switch tense or verb and back — answers stay.");
});
$("#verb-submit")?.addEventListener("click", () => {
  submitVerbTense(currentVerbState(), currentVerb(), verbActivity.tense);
  persistVerbActivity(); renderVerbMatrix();
});
$("#verb-clear")?.addEventListener("click", () => {
  const slot = currentVerbState().tenses[verbActivity.tense];
  slot.answers = {}; slot.submitted = null; slot.savedAt = Date.now();
  selectedVerbChip = null; persistVerbActivity(); renderVerbMatrix();
});

// Grammar reference
$("#address-notes").textContent = ADDRESS_NOTES;
$("#tense-notes").innerHTML = TENSES.map((t) =>
  `<p><strong>${TENSE_LABELS[t]}.</strong> ${TENSE_NOTES[t]}</p>`).join("");
const verbSelect = $("#grammar-verb");
for (const group of VERB_GROUPS)
  verbSelect.insertAdjacentHTML("beforeend",
    `<optgroup label="${group.label}">` +
    group.verbs.map((v) => `<option value="${v}">${v}</option>`).join("") +
    `</optgroup>`);
// Visible index of the same groups; tapping a verb selects it below.
$("#verb-groups").innerHTML = VERB_GROUPS.map((group) => `
  <p class="verb-group"><strong>${group.label}:</strong>
  ${group.verbs.map((v) =>
    `<button type="button" class="verb-chip" data-verb="${v}" aria-pressed="false">${v}</button>`).join(" ")}</p>`).join("");
$("#verb-groups")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-verb]");
  if (!btn) return;
  verbSelect.value = btn.dataset.verb;
  renderGrammar();
});
function renderGrammar() {
  // A mixed/stale shell can leave the select empty; never throw here —
  // init renders grammar before the first flashcard.
  const verb = VERB_GROUPS.some((g) => g.verbs.includes(verbSelect.value))
    ? verbSelect.value : VERB_GROUPS[0].verbs[0];
  document.querySelectorAll("#verb-groups [data-verb]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.verb === verb)));
  $("#grammar-tables").innerHTML =
    `<p><span class="badge">${verbGroupLabel(verb)}</span></p>` +
    TENSES.map((tense) => `
    <h3>${verb} — ${TENSE_LABELS[tense]}</h3>
    <table class="conj">${paradigm(verb, tense).map(({ person, form }) =>
      `<tr><th>${PERSON_LABELS[person]}${person === "vos"
        ? ' <span class="chip chip-ar">◆ <span class="chip-country">Argentina</span> vos</span>'
        : person === "tu" ? ' <span class="badge">standard informal</span>'
        : person === "usted" ? ' <span class="badge">standard formal</span>' : ""}</th><td>${form}</td></tr>`).join("")}
    </table>`).join("");
}
verbSelect.addEventListener("change", renderGrammar);

// Passage verb layer: curated midnight-arrival passage, each verb tappable
// into its conjugation dialogue (infinitive, form, why, paradigm with the
// passage form highlighted). Data/analyses live in passage.js.
function renderPassage() {
  $("#passage-text").innerHTML = PASSAGE_SEGMENTS.map((seg) => seg.verb
    ? `<button type="button" class="passage-verb" data-verb="${seg.verb}"` +
      ` aria-haspopup="dialog">${seg.text}</button>`
    : seg.text).join("");
  $("#passage-translation").textContent = MIDNIGHT_PASSAGE.translation;
}
function openVerbDialogue(id) {
  const a = analysisById(id);
  $("#verb-dialog-title").textContent =
    `${a.surface} — ${a.infinitive} (${a.gloss})`;
  $("#verb-dialog-form").textContent = a.form;
  $("#verb-dialog-construction").textContent = a.construction;
  $("#verb-dialog-why").textContent = a.why;
  $("#verb-dialog-paradigm").innerHTML =
    `<table class="conj">${paradigmRows(a).map((row) =>
      `<tr${row.highlighted ? ' class="paradigm-hit"' : ""}>` +
      `<th>${row.label}</th><td>${row.form}</td></tr>`).join("")}</table>`;
  $("#verb-dialog-note").textContent = a.paradigmNote;
  const dlg = $("#verb-dialog");
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}
$("#passage-text").addEventListener("click", (e) => {
  const btn = e.target.closest(".passage-verb");
  if (btn) openVerbDialogue(btn.dataset.verb);
});
$("#verb-dialog-close")?.addEventListener("click", () => {
  const dlg = $("#verb-dialog");
  if (typeof dlg.close === "function") dlg.close();
  else dlg.removeAttribute("open");
});

// Read — screenshot OCR into tappable drill-down text, plus the curated
// Instagram alpine sample posts. OCR routes live in ocr.js: TextDetector
// fast path where exposed, Tesseract.js (Spanish WASM) in every other
// browser — paste is not a fallback for unselectable IG text, so the
// image itself is always read on-device. Analysis is read.js (pure).
const esc = (t) => String(t ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" }[c]));
let readSegments = [];
let readSelected = null;
function renderReadOutput() {
  const out = $("#read-output");
  out.innerHTML = readSegments.map((seg, i) => seg.token
    ? `<button type="button" class="read-token token-${seg.token.kind} status-${statusForSegment(seg, progress)}` +
      `${i === readSelected ? " selected" : ""}" data-read-token="${i}"` +
      ` aria-haspopup="dialog" aria-expanded="${i === readSelected}">` +
      `${esc(seg.text)}</button>`
    : esc(seg.text)).join("");
  const counts = statusCounts(readSegments, progress);
  const el = $("#read-status-counts");
  if (el) el.textContent = readSegments.some((x) => x.token)
    ? "— " + counts.map((n, i) => `${WORD_STATUS_LABELS[i]} ${n}`).join(" · ")
    : "";
}
function analyzeReadText() {
  const text = $("#read-text").value.trim();
  try { sessionStorage.setItem("spanish-read-text", text); } catch {}
  readSegments = text ? analyzePassage(text) : [];
  if (text) ingestText(text, { type: "ocr", label: "Read passage" });
  readSelected = null;
  $("#read-detail").hidden = true;
  renderReadOutput();
  if (text)
    $("#ocr-status").textContent =
      "Tap any word to drill down. Edit the text and re-run any time.";
}
function openReadDetail(i) {
  const seg = readSegments[i];
  if (!seg?.token) return;
  readSelected = i;
  renderReadOutput();
  const t = seg.token;
  $("#read-detail-title").textContent = seg.text;
  $("#read-detail-kind").textContent =
    { verb: "verb", noun: "noun", adjective: "adjective", phrase: "phrase",
      adverb: "adverb", function: "function word" }[t.kind] || t.kind;
  const lines = [];
  // Definition first, always: an inflected OCR form resolves to its
  // lemma's meaning instead of showing grammar with no definition.
  if (t.definition)
    lines.push(`<strong>Definition:</strong> ${esc(t.definition)}`);
  if (t.lemma && t.lemma.toLowerCase() !== seg.text.toLowerCase() &&
      !t.card)
    lines.push(`Lemma: ${esc(t.lemma)}`);
  if (t.article && !t.definition) lines.push(`Article — ${t.article}.`);
  if (t.functionNote && t.functionNote !== t.definition)
    lines.push(t.functionNote + ".");
  if (t.verbForm) {
    const v = t.verbForm;
    lines.push(v.tense === "infinitive"
      ? `Infinitive ${v.infinitive}.`
      : `${v.infinitive} — ${v.tenseLabel}, ${v.personLabel}.`);
  }
  if (t.deckVerb)
    lines.push(`${t.deckVerb.infinitive} — ${t.deckVerb.tenseLabel}` +
      `${t.deckVerb.personLabel ? ", " + t.deckVerb.personLabel : ""}.`);
  if (t.card) {
    const c = t.card;
    lines.push(`<strong>${esc(c.es)}</strong>` +
      `${c.pronunciation ? " · " + esc(c.pronunciation) : ""}`);
    lines.push(`Category: ${esc(c.category)} · ` +
      `${esc(COUNTRY_LABELS[c.country || "general"])}`);
    if (c.example) lines.push(`Example: ${esc(c.example)}`);
    if (c.note) lines.push(esc(c.note));
    const pres = presentationFor(c, settings.dialect);
    if (pres.chips.length)
      lines.push("Variants: " + pres.chips.map((chip) =>
        `${esc(chip.countryLabel)} ${esc(chip.form)}`).join(" · "));
  }
  if (t.genderNumber) lines.push(`Gender/number: ${t.genderNumber}.`);
  if (t.endingAnalysis) lines.push(t.endingAnalysis + ".");
  if (!lines.length) lines.push("Say it aloud in the sentence.");
  $("#read-detail-body").innerHTML =
    lines.map((l) => `<p>${l}</p>`).join("");
  const detail = $("#read-detail");
  detail.hidden = false;
  positionReadTooltip();
}
// Detail as a tooltip anchored above the tapped word: no scrolling
// down away from the word, and the text after it stays visible.
function positionReadTooltip() {
  const detail = $("#read-detail");
  const btn = document.querySelector(
    `[data-read-token="${readSelected}"]`);
  if (detail.hidden || !btn) return;
  const place = () => tooltipAbove(btn.getBoundingClientRect(),
    { width: detail.offsetWidth, height: detail.offsetHeight },
    { width: innerWidth, scrollX, scrollY });
  let pos = place();
  if (pos.scrollDeltaY) { scrollBy(0, pos.scrollDeltaY); pos = place(); }
  detail.style.left = pos.left + "px";
  detail.style.top = pos.top + "px";
  detail.style.setProperty("--arrow-x", pos.arrowX + "px");
}
function closeReadDetail() {
  $("#read-detail").hidden = true; readSelected = null; renderReadOutput();
}
addEventListener("resize", positionReadTooltip);
addEventListener("click", (e) => {
  if (!$("#read-detail").hidden &&
      !e.target.closest("#read-detail,[data-read-token]"))
    closeReadDetail();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#read-detail").hidden) closeReadDetail();
});
$("#read-output").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-read-token]");
  if (!btn) return;
  const i = Number(btn.dataset.readToken);
  if (i === readSelected && !$("#read-detail").hidden) closeReadDetail();
  else openReadDetail(i);
});
$("#btn-read-analyze").addEventListener("click", analyzeReadText);
$("#btn-read-clear").addEventListener("click", () => {
  try { sessionStorage.removeItem("spanish-read-text"); } catch {}
  $("#read-text").value = ""; readSegments = []; readSelected = null;
  $("#read-detail").hidden = true; renderReadOutput();
  $("#ocr-status").textContent = "";
});
for (const [id, key] of [["#ingest-optin", "enabled"], ["#ingest-url", "url"],
    ["#ingest-token", "token"]])
  $(id)?.addEventListener("change", () => {
    ingestLib.sync[key] = key === "enabled" ? $(id).checked : $(id).value.trim();
    saveIngestLib();
    if (key === "enabled" && ingestLib.sync.enabled) syncIngested();
  });
$("#btn-ingest-sync")?.addEventListener("click", () => syncIngested());
addEventListener("online", () => {
  if (ingestLib.sync.enabled && ingestLib.queue.length) syncIngested();
});
try { renderIngested(); } catch {}
$("#btn-read-listen").addEventListener("click", () => {
  const text = $("#read-text").value.trim();
  if (text) speak(text, ttsLocale(settings.dialect), settings.ttsRate);
});
$("#btn-read-say").addEventListener("click", () => {
  const seg = readSegments[readSelected];
  if (seg) speak(seg.text, ttsLocale(settings.dialect), settings.ttsRate);
});
$("#btn-read-close").addEventListener("click", closeReadDetail);
$("#btn-read-example").addEventListener("click", () => {
  $("#read-text").value =
    "Que no nos falten las ganas de subir. La cumbre está despejada y " +
    "el glaciar tiene grietas, pero la cordada llega al campamento base " +
    "antes del atardecer.";
  analyzeReadText();
});
let ocrWarmed = false;
function warmReadOcr() {
  if (ocrWarmed || ocrBusy) return;
  ocrWarmed = true;
  const status = $("#ocr-status");
  if (ocrEngineReady()) {
    status.textContent = "OCR engine ready on this device (works offline).";
    return;
  }
  status.textContent = "🔎 Downloading the Spanish OCR engine " +
    "(first time only, then it works offline)…";
  ocrWarmPromise = warmOcrEngine((t) => { status.textContent = "🔎 " + t; })
    .then(() => { status.textContent =
      "✅ OCR engine ready — submit a screenshot."; })
    .catch((e) => { ocrWarmed = false; status.textContent =
      "⚠️ " + (e?.message || "OCR engine could not download yet."); })
    .finally(() => { ocrWarmPromise = null; maybeApplySwReload(); });
}
let ocrPreviewUrl = null;
async function runOcr(file, { attempt = 1, recovered = false } = {}) {
  if (!file || ocrBusy) return;
  ocrBusy = true;
  const preview = $("#ocr-preview");
  if (ocrPreviewUrl) URL.revokeObjectURL(ocrPreviewUrl);
  ocrPreviewUrl = URL.createObjectURL(file);
  preview.src = ocrPreviewUrl;
  preview.hidden = false;
  const status = $("#ocr-status");
  status.textContent = recovered
    ? "🔎 Recovered your screenshot after the app reset — resuming OCR…"
    : "🔎 Reading the screenshot…";
  // Stash before processing: if the tab is discarded/reloaded partway
  // (memory pressure, SW update), init restores Read and resumes this
  // exact screenshot instead of resetting home and losing it.
  const jobId = await savePendingOcr(file, attempt);
  try {
    if (ocrWarmPromise) await ocrWarmPromise.catch(() => {});
    const { text, removedTokens = 0 } = await ocrImage(file, {
      onProgress: (t) => { status.textContent = "🔎 " + t; } });
    await clearPendingOcr(jobId);
    if (!text) {
      status.textContent = "No text found in that image — try a tighter " +
        "crop around the Spanish text.";
      return;
    }
    $("#read-text").value = text;
    try { sessionStorage.setItem("spanish-read-text", text); } catch {}
    analyzeReadText();
    status.textContent = "✅ OCR done" +
      (removedTokens
        ? ` — cleared ${removedTokens} garbled fragment` +
          `${removedTokens === 1 ? "" : "s"};`
        : " —") +
      " check the text, fix any errors, then tap words to drill down.";
  } catch (e) {
    await clearPendingOcr(jobId);
    status.textContent = "⚠️ " + (e?.message ||
      "OCR failed on that image — try a tighter crop.");
  } finally {
    ocrBusy = false;
    maybeApplySwReload();
  }
}
// Resume an OCR job interrupted by a reset/reload. Attempt-capped: a
// screenshot that reliably kills the tab is shown back with an
// explanation instead of looping resets forever.
async function recoverPendingOcr() {
  if (ocrBusy) return false;
  const job = await loadPendingOcr();
  if (!job) return false;
  showView("read");
  const decision = ocrResumeDecision(
    { attempts: job.attempts, ageMs: Date.now() - job.startedAt });
  if (decision === "resume") {
    runOcr(job.file, { attempt: job.attempts + 1, recovered: true });
  } else {
    const preview = $("#ocr-preview");
    if (ocrPreviewUrl) URL.revokeObjectURL(ocrPreviewUrl);
    ocrPreviewUrl = URL.createObjectURL(job.file);
    preview.src = ocrPreviewUrl;
    preview.hidden = false;
    await clearPendingOcr(job.id);
    $("#ocr-status").textContent = decision === "stop"
      ? "⚠️ OCR was interrupted twice on this screenshot, so it won't " +
        "auto-retry (that would just reset again). Crop tighter around " +
        "the Spanish text and submit the crop."
      : "Recovered an earlier screenshot — submit it again to OCR it.";
  }
  return true;
}
function maybeApplySwReload() {
  if (pendingSwReload && !ocrBusy && !ocrWarmPromise) {
    // Preserve the Read draft across the update reload; init restores
    // it and re-analyzes with the new shell (definitions included).
    try { sessionStorage.setItem("spanish-read-text",
      $("#read-text").value.trim()); } catch {}
    location.reload();
  }
}
$("#ocr-file").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  runOcr(file);
});
// Paste or drop a screenshot anywhere in Read (copied IG image, desktop
// snip) — no file-picker round trip.
$("#view-read").addEventListener("paste", (e) => {
  const file = imageFromTransfer(e.clipboardData);
  if (file) { e.preventDefault(); runOcr(file); }
});
$("#view-read").addEventListener("dragover", (e) => e.preventDefault());
$("#view-read").addEventListener("drop", (e) => {
  const file = imageFromTransfer(e.dataTransfer);
  if (file) { e.preventDefault(); runOcr(file); }
});
// Screenshot shared into the installed PWA from Instagram/Photos
// (manifest share_target): land on Read and OCR it immediately.
if (typeof location !== "undefined" &&
    new URLSearchParams(location.search).has("shared")) {
  history.replaceState(null, "", location.pathname);
  takeSharedScreenshot().then((file) => {
    if (file) { showView("read"); runOcr(file); }
  }).catch(() => {});
}

// Instagram alpine samples: linked, not copied (permission first).
const igAuthorSelect = $("#ig-author");
for (const a of IG_AUTHORS)
  igAuthorSelect.insertAdjacentHTML("beforeend",
    `<option value="${a.id}">${a.handle} — ${a.name}</option>`);
function renderIgPosts() {
  const author = igAuthorSelect.value;
  $("#ig-posts").innerHTML = IG_AUTHORS
    .filter((a) => !author || a.id === author)
    .map((a) => `
      <h3 class="ig-author">${esc(a.name)} · ${esc(a.handle)}</h3>
      <p class="muted">${esc(a.note)}</p>
      ${IG_POSTS.filter((post) => post.author === a.id).map((post) => `
        <article class="ig-post">
          <strong>${esc(post.theme)}</strong>
          <div class="meta">${esc(post.date)} · ${esc(post.focus)}</div>
          <div class="ig-vocab">${post.vocab.map((v) =>
            `<span lang="es">${esc(v)}</span>`).join("")}</div>
          <div class="row">
            <a class="button" href="${esc(post.url)}" target="_blank"
               rel="noopener">Open post ↗</a>
            <button data-ig-study="${esc(post.url)}">Study vocab</button>
          </div>
        </article>`).join("")}`).join("");
  document.querySelectorAll("[data-ig-study]").forEach((b) =>
    b.addEventListener("click", () => {
      const post = IG_POSTS.find((x) => x.url === b.dataset.igStudy);
      if (!post) return;
      $("#read-text").value = post.vocab.join(". ") + ".";
      analyzeReadText();
      $("#view-read").scrollIntoView({ behavior: "smooth" });
    }));
}
igAuthorSelect.addEventListener("change", renderIgPosts);


// Offline packs & storage (packs.js): modular downloads for
// capabilities / lessons / categories / word sets. Core shell stays
// precached by sw.js; packs are explicit, removable offline slices.
let packState = (() => { try {
  return normalizePackState(JSON.parse(localStorage.getItem(PACKS_KEY) || "null"));
} catch { return normalizePackState(null); } })();
const savePackState = () => { try {
  localStorage.setItem(PACKS_KEY, JSON.stringify(packState)); } catch {} };
function packCatalog() {
  const categories = CATEGORIES.map((id) => {
    const cards = DECK.filter((c) => c.category === id);
    const phrases = PHRASES.filter((p) =>
      p.category === id || (p.categories || []).includes(id));
    return { id, label: id, items: cards.length + phrases.length,
      payload: { cards, phrases } };
  }).filter((c) => c.items > 0);
  return buildCatalog({ categories, plans: allPlans(game),
    closedSets: CLOSED_SETS, ingested: ingestLib.cards,
    capabilities: [
      { id: "capability-ocr", title: "Photo OCR engine + Spanish data",
        detail: "Screenshot/handwriting OCR offline (several MB, one-time)",
        assets: [], payloadKey: "capability:ocr", bytes: 6 * 1024 * 1024 },
      { id: "capability-read", title: "Read / passage analysis",
        detail: "Lexicon, morphology, diagramming", assets: ["read.js", "passage.js"], bytes: 152000 },
      { id: "capability-talk", title: "Talk personas (embedded)",
        detail: "Offline dialogue tracks; remote AI stays online",
        assets: ["personas.js", "phrases.js"], bytes: 61000 },
      { id: "capability-songs", title: "Songs & karaoke (built-in)",
        detail: "Traditional songs; your MP3s stay on device", assets: ["songs.js"], bytes: 11000 },
      { id: "capability-games", title: "Games",
        detail: "Crossword, fill-blanks, handwriting", assets: ["games.js", "fillblank.js"], bytes: 17000 },
      { id: "capability-mesh", title: "Dictionary & category mesh",
        detail: "Word families, category walk, heat graph", assets: ["mesh.js", "meshviz.js", "graph.js"], bytes: 50000 },
      { id: "capability-grammar", title: "Grammar & verb matrix",
        detail: "Conjugation activity + tables", assets: ["grammar.js", "verb-activity.js"], bytes: 38000 },
    ] });
}
function packPayload(pack) {
  const [kind, id] = [pack.payloadKey.split(":")[0],
    pack.payloadKey.slice(pack.payloadKey.indexOf(":") + 1)];
  if (kind === "category") return {
    cards: DECK.filter((c) => c.category === id),
    phrases: PHRASES.filter((p) => p.category === id ||
      (p.categories || []).includes(id)) };
  if (kind === "lesson") {
    const plan = allPlans(game).find((p) => p.id === id);
    const cats = [...new Set((plan?.units || []).flatMap((u) => u.categories || []))];
    return { plan, categories: cats.map((c) => ({ id: c,
      cards: DECK.filter((x) => x.category === c),
      phrases: PHRASES.filter((p) => p.category === c ||
        (p.categories || []).includes(c)) })) };
  }
  if (kind === "closed") return CLOSED_SETS.find((s) => s.id === id) || null;
  if (pack.payloadKey === "ingested") return ingestLib.cards;
  if (pack.payloadKey === "capability:ocr") return { ocr: "engine warmed" };
  return null;
}
async function renderPacks() {
  const list = $("#packs-list"); if (!list) return;
  const packs = packCatalog();
  if ("caches" in window)
    packState = await verifyInstalled(packs, packState, { caches })
      .catch(() => packState);
  savePackState();
  const kind = $("#pack-kind-filter")?.value || "";
  const shown = packs.filter((p) => !kind || p.kind === kind);
  setText("#packs-summary",
    `${Object.keys(packState.installed).length} downloaded · ` +
    `${formatBytes(installedBytes(packState))} in packs`);
  list.innerHTML = shown.map((p) => {
    const rec = packState.installed[p.id];
    return `<div class="row"><span><span class="badge">${PACK_KIND_LABELS[p.kind]}</span>
      <strong>${esc(p.title)}</strong> <span class="muted">${esc(p.detail)} ·
      ~${formatBytes(p.bytes)}</span></span>
      ${rec ? `<span>✅ offline · ${formatBytes(rec.bytes)}
        <button data-pack-remove="${esc(p.id)}">Remove</button></span>`
        : `<button data-pack-install="${esc(p.id)}">⬇ Download</button>`}
      </div>`;
  }).join("") || `<p class="muted">No packs in this group.</p>`;
  list.querySelectorAll("[data-pack-install]").forEach((b) =>
    b.addEventListener("click", () => downloadPack(b.dataset.packInstall)));
  list.querySelectorAll("[data-pack-remove]").forEach((b) =>
    b.addEventListener("click", () => deletePack(b.dataset.packRemove)));
  // Storage estimate + per-cache usage (actual, from Cache Storage).
  try {
    const est = await navigator.storage?.estimate?.();
    const persisted = await navigator.storage?.persisted?.();
    setText("#storage-summary", storageSummary(
      { usage: est?.usage, quota: est?.quota, persisted }).text +
      (navigator.onLine ? " · online" : " · offline"));
  } catch { setText("#storage-summary", "Storage estimate unavailable."); }
  if ("caches" in window) {
    const rows = await cacheUsage({ caches }).catch(() => []);
    $("#cache-usage").innerHTML = rows.map((r) =>
      `<div class="row"><span>${esc(r.name)}</span><span class="muted">` +
      `${r.entries} entries · ${formatBytes(r.bytes)}</span></div>`).join("");
  }
}
async function downloadPack(id) {
  const pack = packCatalog().find((p) => p.id === id); if (!pack) return;
  if (!("caches" in window)) {
    setText("#packs-status", "Cache Storage unavailable in this browser."); return; }
  setText("#packs-status", `Downloading ${pack.title}…`);
  try {
    if (pack.id === "capability-ocr") await warmOcrEngine();
    const bytes = await installPack(pack,
      { caches, fetchFn: (u) => fetch(u), payloadFor: packPayload });
    packState = recordInstalled(packState, pack, bytes); savePackState();
    setText("#packs-status",
      `✅ ${pack.title} available offline (${formatBytes(bytes)}).`);
  } catch (e) {
    setText("#packs-status",
      `Download failed (${e.message}) — needs a connection; nothing half-installed is claimed.`);
  }
  renderPacks();
}
async function deletePack(id) {
  const pack = packCatalog().find((p) => p.id === id); if (!pack) return;
  if ("caches" in window) await removePack(pack, { caches }).catch(() => {});
  if (pack.id === "capability-ocr" && "caches" in window)
    await caches.delete("spanish-ocr-v1").catch(() => {});
  packState = recordRemoved(packState, id); savePackState();
  setText("#packs-status", `Removed ${pack.title}; progress untouched.`);
  renderPacks();
}
$("#pack-kind-filter")?.addEventListener("change", renderPacks);
$("#btn-storage-persist")?.addEventListener("click", async () => {
  const ok = await navigator.storage?.persist?.().catch(() => false);
  setText("#packs-status", ok
    ? "Persistent storage granted — browser won't evict offline data."
    : "Persistent storage not granted (browser decides; installing the PWA helps).");
  renderPacks();
});
$("#btn-runtime-clear")?.addEventListener("click", async () => {
  if ("caches" in window) await caches.delete(RUNTIME_CACHE).catch(() => {});
  setText("#packs-status",
    "Temporary-offline cache cleared; packs and progress untouched.");
  renderPacks();
});

// Profile: stats, decayed domain levels, calibrator, trip lessons, backup
function renderStats() {
  const s = stats(ALL_CARDS, progress);
  $("#stats-grid").innerHTML = [
    ["Total", s.total], ["Due now", s.due], ["New", s.new],
    ["Learning", s.learning], ["Mastered", s.mastered], ["Reviews", s.reviews],
  ].map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join("");
  $("#profile-areas").innerHTML = areaSummary(profile).map((r) => `
    <div class="domain"><span>${r.label}</span>
      <span class="bar"><i style="width:${r.score}%"></i></span>
      <span>${r.score} · ${r.band}${r.daysSinceUse === null ? " · unused"
        : r.daysSinceUse > 0 ? ` · ${r.daysSinceUse}d ago` : " · today"}</span></div>`).join("");
  syncRateControls();
  const rows = profileSummary(profile);
  $("#profile-domains").innerHTML = rows.map((r) => `
    <div class="domain"><span>${DOMAIN_LABELS[r.domain]}</span>
      <span class="bar"><i style="width:${r.score}%"></i></span>
      <span>${r.score} · ${r.band}${r.daysSinceUse === null ? " · unused"
        : r.daysSinceUse > 0 ? ` · ${r.daysSinceUse}d ago` : " · today"}</span></div>`).join("");
  $("#profile-msg").textContent = !profile.calibratedAt
    ? "No placement yet — run the 27-item calibrator to set your levels."
    : needsRecalibration(profile)
      ? "It's been 3+ weeks since placement — scores have decayed; re-running the calibrator re-anchors them."
      : `Placement ${new Date(profile.calibratedAt).toLocaleDateString()}. Weakest: ${DOMAIN_LABELS[rows[0].domain]} (${rows[0].score}).`;
  const modeRows = modeAnalyticsSummary(profile.modeAnalytics);
  const analyticsEl = $("#mode-analytics");
  if (analyticsEl) analyticsEl.innerHTML = modeRows.map((r) => `
    <div class="domain"><span>${r.dimension}: ${r.label}</span>
      <span class="bar"><i style="width:${r.accuracy ?? 0}%"></i></span>
      <span>${r.attempts ? `${r.accuracy}% · ${r.attempts} attempts · ` +
        `${r.correct}✓ ${r.partial}◐ ${r.missed}✗ · ${r.earned}/${r.possible} pts`
        : "unused"}</span></div>`).join("");
  setText("#mode-advice", modeLessonAdvice(profile.modeAnalytics));
  renderLessons(); renderGame(); renderPacks();
}

let calState = null, calItem = null;
$("#btn-calibrate").addEventListener("click", () => {
  calState = startCalibrator();
  $("#calibrator").hidden = false;
  nextCalItem();
});
function nextCalItem() {
  calItem = nextCalibratorItem(calState);
  if (!calItem) { finishCalibrator(); return; }
  $("#cal-progress").textContent =
    `Item ${calState.asked + 1} of ${CALIBRATOR_LENGTH} · ${DOMAIN_LABELS[calItem.domain]} · ${AREA_LABELS[calItem.area]} · difficulty ${calItem.difficulty}/4`;
  $("#cal-prompt").textContent = calItem.kind === "speak"
    ? calItem.prompt + " — then type what you said (self-check)."
    : calItem.prompt;
  $("#btn-cal-listen").hidden = calItem.kind !== "listen";
  $("#cal-attempt").value = "";
  $("#cal-feedback").textContent = "";
  $("#btn-cal-check").hidden = false;
  $("#btn-cal-next").hidden = true;
  if (calItem.kind === "listen") speak(calItem.say, "es-ES", currentRate());
  $("#cal-attempt").focus();
}
$("#btn-cal-listen").addEventListener("click", () => calItem && speak(calItem.say, "es-ES", currentRate()));
$("#btn-cal-check").addEventListener("click", () => {
  if (!calItem) return;
  const correct = checkCalibratorAnswer(calItem, $("#cal-attempt").value);
  $("#cal-feedback").textContent = correct
    ? "✅ Correct." : `❌ Answer: ${calItem.answer}`;
  calState = answerCalibrator(calState, calItem, correct);
  $("#btn-cal-check").hidden = true;
  $("#btn-cal-next").hidden = false;
});
$("#btn-cal-next").addEventListener("click", nextCalItem);
async function finishCalibrator() {
  profile = profileFromCalibrator(calState);
  await saveProfile(profile);
  $("#calibrator").hidden = true;
  renderStats(); startSession();
}

function renderLessons() {
  const lessons = assembleLessons(DEFAULT_ITINERARY, ALL_CARDS, progress, profile);
  const today = new Date().toISOString().slice(0, 10);
  const start = Math.max(0, lessons.findIndex((l) => l === lessonForDate(lessons, today)));
  $("#lessons").innerHTML = lessons.slice(start, start + 7).map((l, i) => `
    <div class="lesson"><strong>${l.date} — ${l.title}</strong>
      <div class="meta">${l.place} · ${l.cardIds.length} cards · grammar: ${l.grammarFocus}<br>${l.rationale}</div>
      <button data-lesson="${start + i}">Study this lesson</button></div>`).join("")
      + `<p class="muted">${lessons.length} daily lessons planned (${lessons[0].date} → ${lessons[lessons.length - 1].date}); showing the next 7. Mode plan: ${modeLessonAdvice(profile.modeAnalytics)}</p>`;
  document.querySelectorAll("[data-lesson]").forEach((b) =>
    b.addEventListener("click", () => {
      const lesson = lessons[Number(b.dataset.lesson)];
      countryFilter = lesson.country;
      settings = { ...settings, dialect: normalizeDialectSettings(
        { ...settings.dialect, focusCountry: lesson.country }) };
      syncDialectControls(); saveSettings(settings);
      reviewCategory = ""; reviewCategorySelect.value = "";
      session = assignFormats(
        interleave(lesson.cardIds.map((id) => byId[id]).filter(Boolean)),
        progress, sessionOpts());
      showView("review");
      nextCard();
    }));
}

$("#btn-export").addEventListener("click", async () => {
  const { syncEngine } = await import("./sync-ui.js");
  const blob = new Blob([exportJSON(progress, profile, settings,
    { engine: syncEngine.exportState(),
      userDb: makeUserBundle(userDbState.records) })], { type: "application/json" });
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(blob), download: "spanish-progress.json",
  });
  a.click(); URL.revokeObjectURL(a.href);
});
$("#file-import").addEventListener("change", async (e) => {
  try {
    const backup = importBackup(await e.target.files[0].text());
    progress = backup.progress;
    if (backup.profile) profile = ensureAreas(backup.profile);
    if (backup.settings) settings = { ...normalizeSettings(backup.settings),
      dialect: normalizeDialectSettings(backup.settings.dialect) };
    syncRateControls(); syncDialectControls(); syncSessionModeControls(); renderBrowse(); renderGrammar();
    await Promise.all([saveProgress(progress), saveProfile(profile), saveSettings(settings)]);
    // v85 bundles carry personal-DB records: merge LWW (not overwrite),
    // queue the result so it syncs onward when opted in.
    if (backup.sync?.userDb) { const { collections } =
        parseUserBundle(backup.sync.userDb);
      userDbState.records = mergeUserCollections(
        userDbState.records || {}, collections);
      applyPersonalSnapshot(snapshotFromRecords(userDbState.records));
      await userDbEngine.outbox.enqueueMany(flatten(collections));
      saveUserDbState(); renderUserDbStatus(); }
    $("#backup-msg").textContent = "✅ Progress imported.";
    renderStats(); startSession();
  } catch (err) {
    $("#backup-msg").textContent = `⚠️ Import failed: ${err.message}`;
  }
});

(async () => {
  let savedSettings;
  [progress, profile, savedSettings] =
    await Promise.all([loadProgress(), loadProfile(), loadSettings()]);
  profile = ensureAreas(profile || emptyProfile());
  settings = { ...normalizeSettings(savedSettings),
    dialect: normalizeDialectSettings(savedSettings?.dialect) };
  // Each secondary render is isolated: a throw in browse/grammar/read/
  // match (e.g. mixed-version shell) must never blank the flashcard
  // word and choices, so the session starts no matter what.
  const safe = (fn) => { try { fn(); } catch { /* secondary UI only */ } };
  safe(syncRateControls); safe(syncDialectControls); safe(syncSessionModeControls); safe(syncPracticeControls); safe(setNet);

// Phrases tab (v60 first slice): reading prompt, aided choose-5 /
// generative write, mini-dialogue reply in feedback, SRS + score.
let phraseQueue=[], phraseCurrent=null, phraseMode={recall:"aided",response:"choose"};
let phraseDice={recall:false,response:false}, phraseScore=emptyScore();
let phraseSelected=null, phraseLastTap=null, phraseDone=false;
function phraseEffectiveMode(){
  let {recall,response}=phraseMode;
  if(phraseDice.recall) recall=Math.random()<0.5?"generation":"aided";
  if(phraseDice.response) response=recall==="generation"?"write":(Math.random()<0.5?"choose":"write");
  if(recall==="generation") response="write";
  return {recall,response};
}
let phrasePool=PHRASES;
function startPhraseSession(){
  phraseScore=emptyScore();
  const cat=$("#phrase-category")?.value||"";
  // Orthogonal categories: a plain category mixes vocab+phrases(+closed
  // sets); "set:x" is phrases of that set only; "" is all phrases.
  phrasePool = !cat ? PHRASES
    : cat.startsWith("tense:") ? phrasesByTense(cat.slice(6))
    : cat.startsWith("closed:") ? (closedSet(cat.slice(7))?.items || [])
    : cat.startsWith("set:") ? phrasesFor(cat.slice(4))
    : mixedCategoryPool(cat,{cards:ALL_CARDS,phrases:PHRASES,closed:CLOSED_ITEMS});
  const due=[...phrasePool].sort((a,b)=>
    ((progress[a.id]?.due??0)-(progress[b.id]?.due??0))||Math.random()-0.5).slice(0,12);
  phraseQueue=orderQueue(due, rollPractice(practiceStructure,practiceDice));
  nextPhrase();
}
function nextPhrase(){
  phraseCurrent=phraseQueue.shift()||null; phraseSelected=null; phraseLastTap=null; phraseDone=false;
  const fb=$("#phrase-feedback"); if(fb) fb.hidden=true;
  $("#btn-phrase-submit").hidden=!phraseCurrent; $("#btn-phrase-next").hidden=true;
  setText("#phrase-score",scoreText(phraseScore));
  if(!phraseCurrent){ setText("#phrase-instruction","Session done — start a new one."); setText("#phrase-prompt","✅"); $("#phrase-options").hidden=true; $("#phrase-attempt-wrap").hidden=true; setText("#phrase-queue",""); return; }
  phraseCurrent={...phraseCurrent, mode:phraseEffectiveMode()};
  const {recall,response}=phraseCurrent.mode;
  setText("#phrase-queue",`${phraseQueue.length+1} phrases left · ${phraseCurrent.category}`);
  setText("#phrase-badge",`${phraseCurrent.type||"phrase"} · ${phraseCurrent.category}${phraseCurrent.tense?` · ${phraseCurrent.tense}`:""} · difficulty ${phraseCurrent.difficulty}/4`);
  setText("#phrase-instruction", recall==="aided"
    ? (response==="choose"?"What does this phrase mean?":"Write this phrase in Spanish.")
    : `Say it in Spanish: ${phraseCurrent.situation}`);
  setText("#phrase-prompt", recall==="aided"?phraseCurrent.es:phraseCurrent.en);
  const opts=$("#phrase-options"); opts.innerHTML="";
  opts.hidden=response!=="choose"; $("#phrase-attempt-wrap").hidden=response!=="write";
  if(response==="write") $("#phrase-attempt").value="";
  if(response==="choose") for(const o of choicesFor(phraseCurrent, phrasePool.length>=5?phrasePool:PHRASES)){
    const b=document.createElement("button"); b.type="button"; b.textContent=o; b.setAttribute("aria-pressed","false");
    b.addEventListener("click",()=>{ const now=Date.now();
      if(isDoubleTap(phraseLastTap,o,now)){phraseSelected=o; submitPhrase(); return;}
      phraseLastTap={option:o,at:now}; phraseSelected=o;
      opts.querySelectorAll("button").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b));});});
    (opts.append?opts.append(b):opts.appendChild?.(b));
  }
}
function renderClosedSets(){
  const el=$("#closed-sets"); if(!el) return; el.innerHTML="";
  for(const set of CLOSED_SETS){ const b=document.createElement("button"); b.type="button";
    b.textContent=completionText(set,progress);
    b.addEventListener("click",()=>{ const sel=$("#phrase-category");
      if(sel){ if(![...sel.options].some(o=>o.value===`closed:${set.id}`)){
        const o=document.createElement("option"); o.value=`closed:${set.id}`;
        o.textContent=set.label; (sel.append?sel.append(o):sel.appendChild?.(o));} sel.value=`closed:${set.id}`; }
      startPhraseSession(); });
    (el.append?el.append(b):el.appendChild?.(b)); }
}
function submitPhrase(){
  if(!phraseCurrent||phraseDone) return;
  const {recall,response}=phraseCurrent.mode;
  const attempt=response==="choose"?(phraseSelected||""):$("#phrase-attempt").value;
  if(!attempt) return;
  const targets=response==="choose"?[phraseCurrent.en]:[phraseCurrent.es];
  const r=scoreAttempt({targets,attempt,response,recall});
  phraseDone=true;
  phraseScore=applyScore(phraseScore,r.score,phraseCurrent.difficulty+(recall==="generation"?1:0)+(response==="write"?1:0));
  progress[phraseCurrent.id]=review(progress[phraseCurrent.id],r.grade,Date.now(),1,{format:`phrase-${recall}-${response}`});
  awardStudy({points:Math.round(r.score*(phraseCurrent.difficulty+1)*10)/10,score:r.score,
    skills:skillsForMode("reading",response),category:phraseCurrent.category,source:"phrases",label:`💬 ${phraseCurrent.es}`});
  saveProgress(progress); renderClosedSets();
  setText("#phrase-score",scoreText(phraseScore));
  setText("#phrase-result",r.outcome==="correct"?"✓ Correct":r.outcome==="partial"?"◐ Close":"✗ Not quite");
  setText("#phrase-answer",`${phraseCurrent.es} — ${phraseCurrent.en}`);
  setText("#phrase-reply",phraseCurrent.replyEs?`Likely reply: “${phraseCurrent.replyEs}”${phraseCurrent.replyEn?` (${phraseCurrent.replyEn})`:""}`:"");
  $("#phrase-feedback").hidden=false;
  $("#btn-phrase-submit").hidden=true; $("#btn-phrase-next").hidden=false;
}
document.querySelectorAll("[data-phrase-mode]").forEach(b=>b.addEventListener("click",()=>{
  phraseMode[b.dataset.phraseMode]=b.dataset.value;
  if(phraseMode.recall==="generation") phraseMode.response="write";
  document.querySelectorAll("[data-phrase-mode]").forEach(x=>
    x.setAttribute("aria-pressed",String(phraseMode[x.dataset.phraseMode]===x.dataset.value)));
  if(phraseCurrent&&!phraseDone){phraseQueue.unshift(phraseCurrent); nextPhrase();}
}));
document.querySelectorAll("[data-phrase-dice]").forEach(b=>b.addEventListener("click",()=>{
  const k=b.dataset.phraseDice; phraseDice[k]=!phraseDice[k]; b.setAttribute("aria-pressed",String(phraseDice[k]));}));
$("#btn-phrase-submit")?.addEventListener("click",submitPhrase);
$("#btn-phrase-next")?.addEventListener("click",nextPhrase);
$("#btn-phrase-new")?.addEventListener("click",startPhraseSession);
$("#phrase-category")?.addEventListener("change",startPhraseSession);
function renderPhrasePicker(){
  const groupSel=$("#phrase-group"), catSel=$("#phrase-category");
  if(!groupSel||!catSel) return;
  if(!(groupSel.options?.length)) for(const g of PHRASE_GROUPS){
    const o=document.createElement("option"); o.value=g.id;
    o.textContent=g.id==="all"?`${g.label} (${PHRASES.length})`:g.label;
    (groupSel.append?groupSel.append(o):groupSel.appendChild?.(o)); }
  const subs=phraseSubcategories(groupSel.value||"all");
  catSel.innerHTML="";
  for(const sub of subs){ const o=document.createElement("option");
    o.value=sub.value; o.textContent=sub.label;
    (catSel.append?catSel.append(o):catSel.appendChild?.(o)); }
}
$("#phrase-group")?.addEventListener("change",()=>{ renderPhrasePicker(); startPhraseSession(); });
renderPhrasePicker();
$("#phrase-attempt")?.addEventListener("keydown",e=>{if(e.key==="Enter")submitPhrase();});

  renderClosedSets(); startPhraseSession();
  startSession();
  safe(renderBrowse); safe(renderGrammar); safe(renderPassage);
  safe(renderVerbActivity);
  safe(renderIgPosts); safe(newMatchRound);
  // Restore where he was (a reload must not reset home to Review),
  // restore any OCR'd/pasted Read text, then resume an interrupted
  // OCR job if one was stashed before the reset.
  safe(() => {
    const draft = sessionStorage.getItem("spanish-read-text");
    if (draft && !$("#read-text").value) {
      $("#read-text").value = draft;
      readSegments = analyzePassage(draft);
      renderReadOutput();
    }
    const view = sessionStorage.getItem("spanish-active-view");
    if (["home", "review", "phrases", "match", "games", "browse", "mesh", "songs", "talk", "grammar", "read", "stats"]
      .includes(view)) showView(view);
  });
  recoverPendingOcr().catch(() => {});
  if (needsRecalibration(profile))
    $("#queue-info").textContent += " · Tip: run the placement in Profile to set your levels.";
  if ("serviceWorker" in navigator) {
    // Reload once when a new SW takes over, so a rapid-push update
    // actually reaches the running page instead of stranding it on a
    // stale/mixed shell (altitude-app lesson, Dec 17 2026).
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return;
      // Never reload partway through OCR: that reset home and lost
      // the image. But do NOT defer merely for being on Read — that
      // stranded the running page on the old shell indefinitely while
      // tapping OCR words, so fixes (e.g. tooltip definitions) never
      // arrived. View + Read draft are restored on init, and an
      // interrupted OCR job is stashed, so reloading on Read is safe.
      if (ocrBusy || ocrWarmPromise) {
        pendingSwReload = true;
        return;
      }
      try { sessionStorage.setItem("spanish-read-text",
        document.querySelector("#read-text")?.value.trim() || ""); }
      catch {}
      reloaded = true; location.reload();
    });
    // updateViaCache:"none": GitHub Pages serves sw.js with a
    // 10-minute HTTP cache; without this the update check itself
    // can be answered from cache and miss a dozen rapid pushes.
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then((reg) => {
        const check = () => reg.update().catch(() => {});
        check();
        document.addEventListener?.("visibilitychange", () => {
          if (document.visibilityState === "visible") check();
        });
        window.addEventListener("focus", check);
        const btn = document.querySelector("#btn-check-update");
        if (btn) btn.addEventListener("click", async () => {
          btn.textContent = "Checking…";
          await check();
          // Cache-first shell: if a new SW was found it precaches,
          // activates, and controllerchange reloads into it; this
          // reload covers the already-current case.
          setTimeout(() => location.reload(), 600);
        });
      }).catch(() => {});
  }
})();

// ---- Gamification / personalization (gamify.js) ----
let game = ensureGame(JSON.parse(localStorage.getItem("spanish-gamify-v1") || "null"));
function saveGame(){ try{ localStorage.setItem("spanish-gamify-v1", JSON.stringify(game)); }catch{} }
function toast(msg){ const t=$("#toast"); if(!t) return; t.textContent=msg; t.hidden=false;
  clearTimeout(toast._t); toast._t=setTimeout(()=>{t.hidden=true;},5000); }
function awardStudy(opts){ const r=recordStudy(game,opts); game=r.game; saveGame();
  if(r.streakBonus) toast(`🔥 ${game.streak.current}-day streak +${r.streakBonus} pts`);
  for(const a of r.newAwards) toast(`Award: ${a.label}`);
  if(!$("#view-stats")?.hidden) renderGame(); if(!$("#view-home")?.hidden) renderHome(); }
function renderGame(){
  const el=$("#game-summary"); if(!el) return;
  el.innerHTML=[["Points",game.points],["Day streak",game.streak.current],
    ["Longest streak",game.streak.longest],["Awards",game.awards.length]]
    .map(([k,v])=>`<div><b>${v}</b>${k}</div>`).join("");
  setText("#game-awards", game.awards.length ?
    AWARDS.filter(a=>game.awards.includes(a.id)).map(a=>a.label).join(" · ") :
    "No awards yet — study, keep a streak, pass a gate.");
  setText("#daily-status", game.daily.date===dayKey()&&game.daily.done ?
    `Done today: ${game.daily.score}%` : "Not done today.");
  $("#skill-proficiency").innerHTML=skillProficiency(game).map(r=>`
    <div class="domain"><span>${r.label}</span><span class="bar"><i style="width:${r.score}%"></i></span>
    <span>${r.score} · ${r.band} · ${r.attempts} attempts · ${r.accuracy}% acc</span></div>`).join("");
  { const cefr=game.cefr||{best:{},badges:[]};
    const est=skillProficiency(game).map(r=>`${r.label} ~${estimateBand(r.score,r.attempts)}`).join(" · ");
    $("#cefr-levels").innerHTML=`<p class="muted">Estimated from drills: ${est}</p>`+BANDS.map(b=>{
      const info=BAND_INFO[b], best=cefr.best?.[b];
      return `<div class="row"><span>${cefr.badges?.includes(b)?"🏅":"▫️"} <strong>${b}</strong> ${info.name} · ${info.dele} · ${info.siele} · ${info.vocab} · ${info.grammar}<br><span class="muted">R: ${info.canDo.reading} · W: ${info.canDo.writing} · L: ${info.canDo.listening} · S: ${info.canDo.speaking}${best?` · best test ${best.pct}% ${new Date(best.at).toLocaleDateString()}`:""}</span></span><button data-cefr="${b}">Take ${b} test</button></div>`;}).join("");
    document.querySelectorAll("[data-cefr]").forEach(btn=>btn.addEventListener("click",()=>startQuiz({kind:"cefr",band:btn.dataset.cefr}))); }
  const cats=categoryStatus(game);
  $("#category-status").innerHTML=cats.length?cats.map(r=>`
    <div class="domain"><span>${r.category}</span><span class="bar"><i style="width:${r.accuracy}%"></i></span>
    <span>${r.accuracy}% · ${r.attempts} attempts</span></div>`).join("")
    :`<p class="muted">No category data yet — drills feed this.</p>`;
  { const up=updateGraph(game); if(up.newly.length){ game=up.game; saveGame();
      for(const id of up.newly) toast(`✅ Category complete: ${id}`); }
    const due=dueRetests(game);
    $("#due-retests").innerHTML=due.length?`<p><strong>⏰ Re-tests due:</strong> ${due.map(r=>r.node.label).join(", ")}</p>`:"";
    const icon={locked:"🔒",suggested:"💡",unlocked:"▶️",complete:"✅"};
    $("#category-graph").innerHTML=[0,1,2,3].map(lv=>`<h3>Level ${lv}</h3>`+
      graphStatus(game).filter(r=>r.node.level===lv).map(r=>`<div class="row"><span>${icon[r.state]} ${r.node.label}
        · ${r.accuracy}% · ${r.attempts} attempts${r.completedAt?` · completed ${new Date(r.completedAt).toLocaleDateString()}`:""}
        ${r.hardMissing.length?` · needs: ${r.hardMissing.join(", ")}`:""}${r.softMissing.length?` · suggested: ${r.softMissing.join(", ")}`:""}
        ${r.retest?` · re-test ${RETEST_LABELS[r.retest.stage]}${r.retestDue?" — DUE":` due ${new Date(r.retest.dueAt).toLocaleDateString()}`}`:""}</span>
        <button data-node-test="${r.node.id}" ${r.state==="locked"?"disabled":""}>${r.retestDue?"Re-test":"Test"}</button>
        <button data-node-plan="${r.node.id}">Build plan</button></div>`).join("")).join("");
    document.querySelectorAll("[data-node-test]").forEach(b=>b.addEventListener("click",()=>{
      const node=GRAPH_NODES.find(x=>x.id===b.dataset.nodeTest);
      startQuiz({kind:"node",node}); }));
    document.querySelectorAll("[data-node-plan]").forEach(b=>b.addEventListener("click",()=>{
      const plan=planForGoal(b.dataset.nodePlan);
      game.customPlans=[...(game.customPlans||[]),plan]; saveGame(); renderGame();
      toast(`Plan created: ${plan.title} (${plan.units.length} units, prerequisites first)`); })); }
  $("#lesson-plans").innerHTML=allPlans(game).map(plan=>{
    const pr=planProgress(game,plan);
    return `<div class="lesson"><strong>${plan.title}</strong>${plan.custom?" (custom)":""}
      <div class="meta">${pr.completed.length}/${plan.units.length} units passed${pr.complete?" · 🎓 complete":""}</div>
      ${plan.units.map((u,i)=>`<div class="row"><span>${pr.completed.includes(i)?"✅":i===pr.unlocked?"▶️":"🔒"}
        ${u.title} · ${u.skill} · ${u.categories.join(", ")}${pr.best[i]!=null?` · best ${pr.best[i]}%`:""}</span>
        <button data-gate="${plan.id}:${i}" ${i>pr.unlocked?"disabled":""}>${pr.completed.includes(i)?"Repeat gate":"Take gate"}</button></div>`).join("")}
      </div>`;}).join("");
  document.querySelectorAll("[data-gate]").forEach(b=>b.addEventListener("click",()=>{
    const [pid,i]=b.dataset.gate.split(":"); const plan=allPlans(game).find(p=>p.id===pid);
    startQuiz({kind:"gate",plan,unitIndex:Number(i)}); }));
  const cc=$("#custom-plan-cats");
  if(cc&&!cc.children.length) cc.innerHTML=CATEGORIES.map(c=>
    `<label><input type="checkbox" value="${c}"> ${c}</label>`).join("");
  const n=game.notify;
  if($("#notify-enabled")){ $("#notify-enabled").checked=!!n.enabled;
    $("#notify-time").value=n.time||"08:00"; $("#notify-interval").value=String(n.intervalHours||24); }
}

// ---- Home / history / awards / levels / leaderboard (home.js, v82) ----
function renderHome(){
  const el=$("#home-summary"); if(!el) return;
  const sum=homeSummary(game);
  el.innerHTML=[["Points",sum.points],["Day streak",`🔥 ${sum.streak}`],
    ["Longest streak",sum.longestStreak],["Awards",`${sum.awards}/${awardsCollection(game).total}`],
    ["Today",`${sum.todayCount} activities · ${sum.todayPoints} pts`]]
    .map(([k,v])=>`<div><b>${v}</b>${k}</div>`).join("");
  setText("#home-daily-status", sum.dailyDone?`Done today: ${sum.dailyScore}%`:"Not done today.");
  const w=wordOfDay(ALL_CARDS);
  $("#word-of-day").innerHTML=w?`<p class="es">${esc(w.es)} <button id="btn-wotd-listen" type="button">🔊</button></p>
    <p>${esc(w.en)} <span class="badge">${esc(w.category)}</span></p>
    ${w.example?`<p class="muted">${esc(w.example)}</p>`:""}`:"";
  $("#btn-wotd-listen")?.addEventListener("click",()=>w&&speak(w.es,"es-ES",currentRate()));
  const cont=sum.continuePlan;
  $("#home-continue").innerHTML=cont?`<div class="row"><span>▶️ <strong>${esc(cont.plan.title)}</strong>
    unit ${cont.unitIndex+1}/${cont.total}: ${esc(cont.unit.title)} · ${cont.unit.skill}</span>
    <button id="btn-home-continue" class="primary">Continue plan</button></div>`
    :`<p class="muted">🎓 All lesson plans complete — build a custom plan in Profile.</p>`;
  $("#btn-home-continue")?.addEventListener("click",()=>{ if(!cont) return;
    showView("stats"); startQuiz({kind:"gate",plan:cont.plan,unitIndex:cont.unitIndex}); });
  $("#home-due").innerHTML=sum.dueRetests.length?
    `<p><strong>⏰ Re-tests due:</strong> ${sum.dueRetests.map(esc).join(", ")}
     <button id="btn-home-due">Review in Profile</button></p>`:"";
  $("#btn-home-due")?.addEventListener("click",()=>showView("stats"));
  $("#history-days").innerHTML=historyByDay(game,7).map(d=>
    `<div><b>${d.count}</b>${d.date.slice(5)} · ${d.points} pts${d.accuracy!=null?` · ${d.accuracy}%`:""}</div>`).join("");
  const bySrc=historyBySource(game);
  $("#history-sources").innerHTML=bySrc.length?bySrc.map(r=>
    `<div class="domain"><span>${esc(r.label)}</span><span>${r.count}× · ${r.points} pts${r.accuracy!=null?` · ${r.accuracy}% acc`:""}</span></div>`).join("")
    :`<p class="muted">No activity yet — your drills, gates, games, songs and conversations will log here.</p>`;
  const filter=$("#history-filter");
  if(filter?.options&&filter.options.length<=1&&filter.append) for(const r of bySrc){
    const o=document.createElement("option"); o.value=r.source; o.textContent=r.label; filter.append(o); }
  const log=activityLog(game,{limit:100,source:filter?.value||null});
  $("#history-log").innerHTML=log.length?log.map(l=>
    `<div class="row"><span>${new Date(l.at).toLocaleString()} · ${esc(l.label)}${l.category?` <span class="badge">${esc(l.category)}</span>`:""}</span>
     <span>${l.scorePct!=null?l.scorePct+"% · ":""}+${l.points} pts</span></div>`).join("")
    :`<p class="muted">Nothing logged${filter?.value?" for that filter":" yet"}.</p>`;
  const coll=awardsCollection(game);
  setText("#awards-progress",`${coll.earned}/${coll.total} awards filled in.`);
  $("#awards-collection").innerHTML=coll.items.map(a=>
    `<div class="row"><span>${a.earned?"":"▫️ "}${esc(a.label)}${a.hint?` <span class="muted">— ${esc(a.hint)}</span>`:""}</span>
     <span>${a.earned?(a.earnedAt?new Date(a.earnedAt).toLocaleDateString():"earned"):"to fill in"}</span></div>`).join("");
  const lv=levelsUnlocked(game);
  $("#levels-unlocked").innerHTML=
    lv.graph.map(g=>`<div class="row"><span>Category level ${g.level}</span>
      <span>${g.unlocked}/${g.total} unlocked · ${g.complete} complete · ${g.locked} 🔒</span></div>
      <p class="muted">${g.nodes.map(n=>`${n.state==="complete"?"✅":n.state==="locked"?"🔒":n.state==="suggested"?"💡":"▶️"} ${esc(n.label)}${n.completedAt?` (${new Date(n.completedAt).toLocaleDateString()})`:""}`).join(" · ")}</p>`).join("")
    +`<div class="row"><span>CEFR bands</span><span>${lv.cefr.map(c=>`${c.badge?"🏅":"▫️"} ${c.band}${c.best?` best ${c.best.pct}%`:""}`).join(" · ")}</span></div>`
    +lv.plans.map(pl=>`<div class="row"><span>${esc(pl.title)}</span>
      <span>${pl.done}/${pl.total} units · ${pl.complete?"🎓 complete":`unit ${pl.unlocked+1} unlocked`}</span></div>`).join("");
  $("#personal-bests").innerHTML=personalBests(game).map(r=>
    `<div class="row"><span>${esc(r.label)}</span><span><strong>${esc(r.value)}</strong></span></div>`).join("");
  const wq=weeklyQuest(game);
  $("#weekly-quest").innerHTML=wq.quests.map(q=>`<div class="row"><span>${q.complete?"✅":"▫️"} ${esc(q.label)}</span><span>${q.done}/${q.target} · ${q.pct}%</span></div>`).join("")
    +`<p class="muted">🧊 Streak freezes banked: ${game.streak.freezes||0} (earn one every 7 streak days, auto-used on a missed day)</p>`;
  const kw=knownWords(ALL_CARDS,progress);
  $("#known-words").innerHTML=`<p><strong>${kw.known}</strong> known · ${kw.learning} learning · ${kw.seen} seen of ${kw.total} words</p>`;
  const dw=difficultWords(ALL_CARDS,progress);
  $("#difficult-words").innerHTML=dw.length?dw.map(d=>`<div class="row"><span>${esc(d.card.es)} — ${esc(d.card.en)}</span><span>${d.lapses} lapses · ease ${d.ease.toFixed(2)}</span></div>`).join("")
    :`<p class="muted">No difficult words yet — words you lapse on will collect here.</p>`;
  const lb=(k)=>localStorage.getItem("spanish-lb-"+k)||"";
  if($("#lb-optin")){ $("#lb-optin").checked=lb("optin")==="1";
    $("#lb-name").value=lb("name"); $("#lb-url").value=lb("url"); $("#lb-token").value=lb("token"); }
}
try{ renderHome(); }catch{}
$("#btn-home-daily")?.addEventListener("click",()=>{ showView("stats"); startQuiz({kind:"daily"}); });
$("#history-filter")?.addEventListener("change",renderHome);
for(const [id,key] of [["#lb-optin","optin"],["#lb-name","name"],["#lb-url","url"],["#lb-token","token"]])
  $(id)?.addEventListener("change",()=>{ try{ localStorage.setItem("spanish-lb-"+key,
    key==="optin"?($(id).checked?"1":"0"):$(id).value.trim()); }catch{} });
async function leaderboardFetch(method,body){
  const url=$("#lb-url").value.trim();
  if(!/^https:\/\//.test(url)) throw new Error("Set an https backend URL first (see BACKEND.md).");
  const res=await fetch(url,{method,headers:{"Content-Type":"application/json",
    Authorization:`Bearer ${$("#lb-token").value.trim()}`},
    body:body?JSON.stringify(body):undefined});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error||`backend ${res.status}`);
  return data;
}
function renderLeaderboardRows(rows){
  const sorted=sortLeaderboard(rows);
  $("#leaderboard-rows").innerHTML=sorted.length?sorted.map((r,i)=>
    `<div class="row"><span>${i+1}. ${esc(r.name)}</span>
     <span>${r.points} pts · 🔥 ${r.streak||0} · 🏆 ${r.awards||0}</span></div>`).join("")
    :`<p class="muted">Board is empty — no submissions yet.</p>`;
}
$("#btn-lb-refresh")?.addEventListener("click",async()=>{
  try{ const d=await leaderboardFetch("GET"); renderLeaderboardRows(d.rows);
    setText("#lb-status","Board refreshed."); }
  catch(e){ setText("#lb-status",`Leaderboard unavailable: ${e.message}`); } });
$("#btn-lb-submit")?.addEventListener("click",async()=>{
  if(!$("#lb-optin").checked){ setText("#lb-status","Opt in first — nothing is sent otherwise."); return; }
  const entry=leaderboardEntry(game,$("#lb-name").value);
  if(entry.error){ setText("#lb-status",entry.error); return; }
  try{ await leaderboardFetch("POST",entry);
    setText("#lb-status","Submitted. Refreshing board…");
    renderLeaderboardRows((await leaderboardFetch("GET")).rows); }
  catch(e){ setText("#lb-status",`Submit failed: ${e.message}`); } });

// Quiz runner: daily challenge + lesson gates, skill-shaped items.
let quiz=null;
function quizPool(categories){
  const cards=ALL_CARDS.filter(c=>!categories||categories.includes(c.category));
  const ph=PHRASES.filter(p=>!categories||categories.some(c=>
    p.category===c||(c==="mountaineering"&&p.category==="refugio")||(c==="lodging"&&p.category==="refugio")));
  return [...cards.map(c=>({id:c.id,es:c.es,en:c.en,category:c.category})),
          ...ph.map(p=>({id:p.id,es:p.es,en:p.en,category:p.category}))];
}
function startQuiz(ctx){
  const unit=ctx.kind==="gate"?ctx.plan.units[ctx.unitIndex]:null;
  const skill=unit?unit.skill:"reading";
  const pool=quizPool(unit?unit.categories:ctx.kind==="node"?ctx.node.categories:null);
  const items=ctx.kind==="cefr"?levelTestItems(bandPool(quizPool(null),ctx.band,(it)=>lexicalDifficulty(it)),ctx.band,Date.now()%997)
    :ctx.kind==="daily"?dailyItems(pool,dayKey(),10)
    :ctx.kind==="node"?dailyItems(pool,`${ctx.node.id}-${Date.now()}`,10)
    :dailyItems(pool,`${ctx.plan.id}-${ctx.unitIndex}-${Date.now()}`,unit.gateItems||8);
  quiz={...ctx,skill,items,idx:0,score:0,selected:null,answered:false,spoken:"",results:[]};
  $("#quiz").hidden=false; $("#quiz").scrollIntoView({block:"start"}); renderQuizItem();
}
function renderQuizItem(){
  const item=quiz.items[quiz.idx]; quiz.answered=false; quiz.selected=null; quiz.spoken="";
  const skill=item.skill||quiz.skill;
  setText("#quiz-progress",`${quiz.kind==="daily"?"Daily challenge":quiz.kind==="cefr"?`CEFR ${quiz.band} level test`:quiz.kind==="node"?`${quiz.node.label} test`:`${quiz.plan.title} gate`} · ${quiz.idx+1}/${quiz.items.length} · ${skill}`);
  setText("#quiz-instruction", skill==="listening"?"Listen, then choose the meaning."
    :skill==="writing"?"Write it in Spanish.":skill==="speaking"?"Say it in Spanish."
    :"What does this mean?");
  setText("#quiz-prompt", skill==="listening"?"🔊":(skill==="writing"||skill==="speaking")?item.en:item.es);
  $("#btn-quiz-listen").hidden=skill!=="listening";
  $("#btn-quiz-mic").hidden=skill!=="speaking";
  const choose=skill==="reading"||skill==="listening";
  $("#quiz-options").hidden=!choose; $("#quiz-attempt-wrap").hidden=choose;
  if(!choose) $("#quiz-attempt").value="";
  if(choose){ const pool=quizPool(null);
    const opts=[item.en,...dailyItems(pool.filter(p=>p.en!==item.en),item.id,4).map(p=>p.en)]
      .sort((a,b)=>a.length-b.length);
    $("#quiz-options").innerHTML="";
    for(const o of opts){ const b=document.createElement("button"); b.type="button"; b.textContent=o;
      b.setAttribute("aria-pressed","false");
      b.addEventListener("click",()=>{ quiz.selected=o;
        $("#quiz-options").querySelectorAll("button").forEach(x=>
          x.setAttribute("aria-pressed",String(x===b))); });
      $("#quiz-options").append(b); } }
  if(skill==="listening") speak(item.es,"es-ES",currentRate());
  setText("#quiz-feedback",""); $("#btn-quiz-submit").hidden=false; $("#btn-quiz-next").hidden=true;
}
$("#btn-quiz-listen")?.addEventListener("click",()=>quiz&&speak(quiz.items[quiz.idx].es,"es-ES",currentRate()));
$("#btn-quiz-mic")?.addEventListener("click",async()=>{ if(!quiz) return;
  try{ quiz.spoken=await listenOnce("es-ES"); $("#quiz-attempt").value=quiz.spoken; }
  catch{ toast("Mic unavailable — type what you said (self-check)."); } });
$("#btn-quiz-submit")?.addEventListener("click",()=>{
  if(!quiz||quiz.answered) return; const item=quiz.items[quiz.idx];
  const skill=item.skill||quiz.skill; const choose=skill==="reading"||skill==="listening";
  const attempt=choose?(quiz.selected||""):$("#quiz-attempt").value;
  if(!attempt) return;
  const r=scoreAttempt({targets:[choose?item.en:item.es],attempt,
    response:choose?"choose":"write",recall:choose?"aided":"generation"});
  quiz.answered=true; quiz.score+=r.score; quiz.results.push({skill,score:r.score});
  awardStudy({points:Math.round(r.score*5*10)/10,score:r.score,
    skills:[skill],category:item.category,source:quiz.kind});
  setText("#quiz-feedback",`${r.outcome==="correct"?"✅":r.outcome==="partial"?"◐":"✗"} ${item.es} — ${item.en}`);
  $("#btn-quiz-submit").hidden=true; $("#btn-quiz-next").hidden=false;
});
$("#btn-quiz-next")?.addEventListener("click",()=>{
  if(!quiz) return; quiz.idx+=1;
  if(quiz.idx<quiz.items.length) return renderQuizItem();
  const total=quiz.items.length, score=quiz.score;
  if(quiz.kind==="cefr"){ const r=recordCefrResult(game,quiz.band,quiz.results); game=r.game;
    if(r.bonus) awardStudy({points:r.bonus,score:r.result.pct/100,skills:[],source:"cefr"});
    saveGame();
    toast(r.result.passed?`🏅 CEFR ${quiz.band} test ${r.result.pct}% — badge earned${r.bonus?` +${r.bonus} pts`:""} (study guide, not official certification).`
      :`CEFR ${quiz.band} test ${r.result.pct}% — need 80% overall, 50%+ per skill. Review and retry.`); }
  else if(quiz.kind==="daily"){ const r=recordDaily(game,score,total); game=r.game; saveGame();
    toast(r.already?"Daily already done — no bonus.":`📅 Daily done +${r.bonus} pts`);
    for(const a of r.newAwards) toast(`Award: ${a.label}`); }
  else if(quiz.kind==="node"){ const r=recordRetest(game,quiz.node.id,score,total); game=r.game;
    const up=updateGraph(game); game=up.game; saveGame();
    toast(r.passed?`✅ ${quiz.node.label} ${r.pct}% — next re-test ${r.nextLabel}.`
      :`↩️ ${quiz.node.label} ${r.pct}% — refresher plan created from weakest parts.`); }
  else { const r=recordGate(game,quiz.plan,quiz.unitIndex,score,total); game=r.game; saveGame();
    toast(`${r.message}${r.bonus?` +${r.bonus} pts`:""}`);
    for(const a of r.newAwards) toast(`Award: ${a.label}`); }
  $("#quiz").hidden=true; quiz=null; renderGame();
});
$("#btn-daily")?.addEventListener("click",()=>startQuiz({kind:"daily"}));
$("#btn-custom-plan")?.addEventListener("click",()=>{
  const cats=[...document.querySelectorAll("#custom-plan-cats input:checked")].map(i=>i.value);
  const plan=makeCustomPlan($("#custom-plan-name").value,cats,$("#custom-plan-skill").value);
  game.customPlans=[...(game.customPlans||[]),plan]; saveGame(); renderGame();
  toast(`Plan created: ${plan.title}`); });
// Notifications: PWA toast + Notification API while open/installed.
async function notifyChallenge(){
  toast("📅 Daily Spanish challenge is ready.");
  try{ if("Notification" in window&&Notification.permission==="granted"){
    const reg=await navigator.serviceWorker?.getRegistration();
    if(reg?.showNotification) await reg.showNotification("Español de Montaña",
      {body:"Daily challenge ready — 10 items, streak on the line."});
    else new Notification("Español de Montaña",{body:"Daily challenge ready."}); } }catch{}
  game.notify.lastNotified=Date.now(); saveGame();
}
function checkNotify(){ if(notificationDue(game.notify)&&
  !(game.daily.date===dayKey()&&game.daily.done)) notifyChallenge(); }
$("#btn-notify-permission")?.addEventListener("click",async()=>{
  if(!("Notification" in window)){ setText("#notify-status","Notifications not supported in this browser; in-app toast still works."); return; }
  const p=await Notification.requestPermission();
  setText("#notify-status",p==="granted"?"Notifications enabled.":"Notification permission: "+p); });
for(const id of ["#notify-enabled","#notify-time","#notify-interval"])
  $(id)?.addEventListener("change",()=>{ game.notify={...game.notify,
    enabled:$("#notify-enabled").checked,time:$("#notify-time").value,
    intervalHours:Number($("#notify-interval").value)}; saveGame(); checkNotify(); });
const notifyTimer=setInterval(checkNotify,60000); notifyTimer.unref?.(); checkNotify();

// ---- Songs / karaoke (songs.js) ----
// Bouncing ball / section highlight synced to a clock: TTS vocal track
// (line by line) + generated backing tones, or no vocals (karaoke
// testing). Own audio file plays through <audio> with tap-sync timings.
// Mic = continuous SpeechRecognition, scored on lyric words produced.
const customSongs = () => { try {
  return JSON.parse(localStorage.getItem("spanish-custom-songs") || "[]").filter(validSong);
} catch { return []; } };
// Imported MP3s: audio + lyrics in IndexedDB so they play offline
// (airplane mode). Metadata mirrors into importedSongs for the list;
// the blob is loaded on selection. Nothing leaves the device.
let importedSongs = [];
const songDb = () => new Promise((res, rej) => {
  const r = indexedDB.open("spanish-songs-db", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("songs", { keyPath: "id" });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const songDbTx = async (mode, fn) => {
  const db = await songDb();
  return new Promise((res, rej) => {
    const tx = db.transaction("songs", mode);
    const out = fn(tx.objectStore("songs"));
    tx.oncomplete = () => res(out?.result);
    tx.onerror = () => rej(tx.error);
  });
};
const loadImportedSongs = async () => {
  try {
    const rows = await songDbTx("readonly", (st) => st.getAll()) || [];
    importedSongs = rows.map(({ blob, ...meta }) => meta);
  } catch { importedSongs = []; }
  renderSongOptions(); renderImportStatus();
};
function renderImportStatus(){
  const el=$("#song-import-status"); if(!el) return;
  const mb=importedSongs.reduce((a,s)=>a+(s.sizeBytes||0),0)/1048576;
  el.textContent=importedSongs.length
    ? `${importedSongs.length} imported song(s) on this device (${mb.toFixed(1)} MB) — play offline, no signal needed.`
    : "No imported songs yet — pick MP3s from your phone and they stay on this device for offline play.";
}
let songState = { song: SONGS[0], vocals: true, ball: true, hide: false,
  translation: false, playing: false, t: 0, timer: null, lastLine: -1,
  lastWordKey: "", audioCtx: null, mic: null, heard: "", scored: false,
  ownAudioUrl: null, taps: [], followLyrics: true, editTiming: false };
function allSongs(){ return [...SONGS, ...customSongs(), ...importedSongs]; }
let songGroupFilter="All songs";
function renderSongOptions(){
  const sel=$("#song-select"); if(!sel) return;
  const grp=$("#song-group");
  if(grp){ const cur=grp.value||songGroupFilter;
    grp.innerHTML=songGroups(allSongs()).map(g=>
      `<option value="${esc(g.name)}">${esc(g.name)} (${g.count})</option>`).join("");
    grp.value=[...(grp.options||[])].some(o=>o.value===cur)?cur:"All songs";
    songGroupFilter=grp.value; }
  const list=allSongs().filter(s=>songInGroup(s,songGroupFilter));
  sel.innerHTML=list.map(s=>`<option value="${esc(s.id)}">${esc(s.title)}${s.artist?` — ${esc(s.artist)}`:""}${s.custom?" (mine)":""}</option>`).join("");
  if(list.some(s=>s.id===songState.song.id)) sel.value=songState.song.id;
}
$("#song-group")?.addEventListener("change",e=>{ songGroupFilter=e.target.value; renderSongOptions(); });
function renderSongLookup(){
  const el=$("#song-lookup"); if(!el) return;
  el.innerHTML=lyricLookupLinks(songState.song.title)
    .map(l=>`<a href="${l.url}" target="_blank" rel="noopener">${l.site}</a>`).join(" · ");
}
function renderLyrics(){
  const box=$("#song-lyrics"); if(!box) return;
  setText("#song-origin", songState.song.origin||"");
  renderSongLookup();
  if(songState.hide){ box.innerHTML=`<p class="muted">🙈 Lyrics hidden — sing from memory. The ball still keeps time.</p>`; return; }
  if(!(songState.song.lines||[]).length){
    box.innerHTML=`<p class="muted">No lyrics yet for this song — add them below (Find lyrics online, or paste), or just listen.</p>`;
    setText("#song-progress",`${songState.song.title} · your MP3`);
    return;
  }
  const pos=positionAtTime(songState.song, songState.t);
  box.innerHTML=timedLines(songState.song).map((l,i)=>{
    const words=wordsOf(l).map((w,j)=>{
      const active=i===pos.line&&j===pos.word;
      const ball=active&&songState.ball?`<span class="ball">⚽</span>`:"";
      return `<span class="song-word${active?" active":""}">${ball}${esc(w)}</span>`;
    }).join(" ");
    const en=songState.translation&&l.en?`<span class="song-en">${esc(l.en)}</span>`:"";
    const nudge=songState.editTiming?` <button type="button" data-nudge="-0.5" data-line="${i}">−0.5s</button><button type="button" data-nudge="0.5" data-line="${i}">+0.5s</button>`:"";
    return `<div class="song-line${i===pos.line?" active":i<pos.line?" done":""}" data-line="${i}">${words}${en}${nudge}</div>`;
  }).join("");
  setText("#song-progress",`${songState.song.title} · ${Math.min(songState.t,songDuration(songState.song)).toFixed(0)}s / ${songDuration(songState.song).toFixed(0)}s${songState.vocals?" · with vocals":" · karaoke, no vocals"}`);
  if(songState.followLyrics && pos.line>=0){
    const el=box.querySelector(`[data-line="${pos.line}"]`);
    if(el) box.scrollTop=Math.max(0,el.offsetTop-box.clientHeight/3);
  }
}
function backingTone(wordIndex){
  try{
    songState.audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
    const ctx=songState.audioCtx, scale=[261.63,293.66,329.63,392,440,523.25];
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.frequency.value=scale[wordIndex%scale.length]; o.type="sine";
    g.gain.setValueAtTime(0.06,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.35);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+0.4);
  }catch{}
}
function songTick(step=0.1){
  const player=$("#custom-song-player");
  if(songState.song.custom&&songState.ownAudioUrl&&player&&!player.paused)
    songState.t=player.currentTime;
  else songState.t+=step;
  const pos=positionAtTime(songState.song,songState.t);
  const lines=timedLines(songState.song);
  if(pos.line!==songState.lastLine){
    songState.lastLine=pos.line;
    if(songState.playing&&songState.vocals&&!songState.song.custom&&lines[pos.line])
      speak(lines[pos.line].es,"es-ES",0.9);
  }
  const key=`${pos.line}:${pos.word}`;
  if(songState.playing&&key!==songState.lastWordKey){
    songState.lastWordKey=key;
    if(!songState.song.custom) backingTone(Math.max(0,pos.word)+Math.max(0,pos.line)*2);
  }
  renderLyrics();
  const playerDur=player&&songState.song.custom&&Number.isFinite(player.duration)?player.duration:0;
  const dur=Math.max(songDuration(songState.song),playerDur);
  if(dur>0&&(pos.done&&songState.t>=dur||songState.t>=dur)) stopSong(true);
}
function playSong(){
  if(songState.playing) return pauseSong();
  songState.followLyrics=true;
  songState.playing=true; songState.scored=false;
  setText("#btn-song-play","⏸ Pause");
  const player=$("#custom-song-player");
  if(songState.song.custom&&songState.ownAudioUrl&&player){ player.currentTime=songState.t; player.play().catch(()=>{}); }
  songState.timer=setInterval(()=>songTick(0.1),100);
}
function pauseSong(){
  songState.playing=false; clearInterval(songState.timer);
  setText("#btn-song-play","▶ Play");
  $("#custom-song-player")?.pause();
  try{ window.speechSynthesis?.cancel(); }catch{}
}
function stopSong(finished=false){
  pauseSong();
  if(finished){ setText("#song-progress",`✅ ${songState.song.title} finished — sing it again or score your take.`);
    if(songState.mic) stopMicAndScore(); }
}
function scoreTake(transcript){
  const r=scoreKaraoke(songState.song,transcript);
  const pts=karaokePoints(songState.song,r.score,{vocals:songState.vocals});
  awardStudy({points:pts,score:r.score,
    skills:songState.vocals?["listening","speaking"]:["speaking"],
    category:songState.song.category||"entertainment",source:"karaoke"});
  setText("#song-score",`🎤 ${Math.round(r.score*100)}% — ${r.hits}/${r.total} lyric words (+${pts} pts${songState.vocals?"":", no-vocal bonus"})${r.missed.length?` · missed: ${r.missed.join(", ")}`:""}`);
  songState.scored=true; return r;
}
function stopMicAndScore(){
  try{ songState.mic?.stop(); }catch{} songState.mic=null;
  setText("#btn-song-mic","🎤 Mic: sing & score");
  if(songState.heard.trim()) scoreTake(songState.heard);
}
async function loadImportedAudio(song){
  const player=$("#custom-song-player"); if(!player) return;
  if(songState.ownAudioUrl) URL.revokeObjectURL(songState.ownAudioUrl);
  songState.ownAudioUrl=null; player.hidden=true; player.removeAttribute("src");
  if(!song.imported) return;
  try{
    const row=await songDbTx("readonly",(st)=>st.get(song.id));
    if(row?.blob){
      songState.ownAudioUrl=URL.createObjectURL(row.blob);
      player.src=songState.ownAudioUrl; player.hidden=false;
    }
  }catch{}
}
$("#song-select")?.addEventListener("change",async e=>{
  stopSong(); songState.song=allSongs().find(s=>s.id===e.target.value)||SONGS[0];
  await loadImportedAudio(songState.song);
  const lt=$("#custom-song-title"); if(lt) lt.value=songState.song.custom?songState.song.title:"";
  const la=$("#custom-song-artist"); if(la) la.value=songState.song.artist||"";
  const ll=$("#custom-song-lyrics");
  if(ll) ll.value=songState.song.custom?(songState.song.lines||[]).map(l=>l.es).join("\n"):"";
  ingestText(songState.song.lines.map((l)=>l.es).join("\n"),
    { type: "lyrics", label: songState.song.title,
      category: songState.song.category || "entertainment" });
  songState.t=0; songState.lastLine=-1; songState.heard=""; setText("#song-score",""); renderLyrics(); });
for(const [id,fn] of [["#song-vocals",()=>songState.vocals=true],
    ["#song-novocals",()=>songState.vocals=false]]){
  $(id)?.addEventListener("click",()=>{ fn();
    $("#song-vocals").setAttribute("aria-pressed",String(songState.vocals));
    $("#song-novocals").setAttribute("aria-pressed",String(!songState.vocals));
    renderLyrics(); }); }
$("#song-highlight")?.addEventListener("click",e=>{ songState.ball=!songState.ball;
  e.currentTarget.textContent=songState.ball?"⚽ Bouncing ball":"▦ Section highlight";
  e.currentTarget.setAttribute("aria-pressed",String(songState.ball)); renderLyrics(); });
$("#song-hide")?.addEventListener("click",e=>{ songState.hide=!songState.hide;
  e.currentTarget.setAttribute("aria-pressed",String(songState.hide)); renderLyrics(); });
$("#song-translation")?.addEventListener("click",async e=>{ songState.translation=!songState.translation;
  e.currentTarget.setAttribute("aria-pressed",String(songState.translation));
  if(songState.translation) await ensureTranslation(songState.song);
  renderLyrics(); });
async function ensureTranslation(song){
  if(!navigator.onLine||!(song.lines||[]).some(l=>l.es&&!l.en)) return;
  for(const l of song.lines){ if(l.en||!l.es) continue;
    try{ const r=await fetch(translateUrl(l.es)); if(r.ok) l.en=parseTranslation(await r.json()); }catch{} }
  if(song.imported){ try{ const row=await songDbTx("readonly",st=>st.get(song.id));
    if(row) await songDbTx("readwrite",st=>st.put({...row,lines:song.lines})); }catch{} }
}
$("#song-edit-timing")?.addEventListener("click",e=>{ songState.editTiming=!songState.editTiming;
  e.currentTarget.setAttribute("aria-pressed",String(songState.editTiming)); renderLyrics(); });
$("#song-lyrics")?.addEventListener("scroll",()=>{ if(songState.playing) songState.followLyrics=false; },{passive:true});
$("#song-lyrics")?.addEventListener("click",async e=>{
  const b=e.target.closest("[data-nudge]"); if(!b) return;
  const i=Number(b.dataset.line), d=Number(b.dataset.nudge);
  const lines=timedLines(songState.song);
  songState.song.lines=lines.map((l,j)=>j===i?{...l,start:Math.max(0,l.start+d)}:l);
  if(songState.song.imported){ try{ const row=await songDbTx("readonly",st=>st.get(songState.song.id));
    if(row) await songDbTx("readwrite",st=>st.put({...row,lines:songState.song.lines})); }catch{} }
  renderLyrics(); });
for(const [id,mic] of [["#song-score-mic-mode",true],["#song-score-type-mode",false]])
  $(id)?.addEventListener("click",()=>{
    $("#song-mic-score").hidden=!mic; $("#song-type-score").hidden=mic;
    $("#song-score-mic-mode").setAttribute("aria-pressed",String(mic));
    $("#song-score-type-mode").setAttribute("aria-pressed",String(!mic)); });
{ const box=$("#song-lyrics");
  const saved=Number(localStorage.getItem("spanish-lyric-height"));
  if(box&&saved>120) box.style.height=saved+"px";
  box?.addEventListener("mouseup",()=>{ try{localStorage.setItem("spanish-lyric-height",String(box.clientHeight));}catch{} });
  box?.addEventListener("touchend",()=>{ try{localStorage.setItem("spanish-lyric-height",String(box.clientHeight));}catch{} },{passive:true});
}
$("#btn-song-play")?.addEventListener("click",playSong);
$("#btn-song-restart")?.addEventListener("click",()=>{ stopSong();
  songState.t=0; songState.lastLine=-1; songState.lastWordKey=""; renderLyrics(); playSong(); });
$("#btn-song-mic")?.addEventListener("click",()=>{
  if(songState.mic) return stopMicAndScore();
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!R){ toast("Mic recognition unavailable here — type what you sang below."); return; }
  const rec=new R(); rec.lang="es-ES"; rec.continuous=true; rec.interimResults=true;
  songState.heard="";
  rec.onresult=e=>{ let final="",interim="";
    for(const res of e.results){ if(res.isFinal) final+=res[0].transcript+" "; else interim+=res[0].transcript; }
    songState.heard=final+interim;
    setText("#song-heard",`🎧 Heard: ${songState.heard}`); };
  rec.onerror=()=>{ toast("Mic stopped — score what was heard or type it."); stopMicAndScore(); };
  songState.mic=rec; setText("#btn-song-mic","⏹ Stop mic & score");
  try{ rec.start(); }catch{ songState.mic=null; }
  if(!songState.playing) playSong();
});
$("#btn-song-score-typed")?.addEventListener("click",()=>{
  const v=$("#song-typed").value.trim(); if(v) scoreTake(v); });
// Own audio + lyrics, tap-sync; imported MP3s persist in IndexedDB.
async function fetchLyricsOnline(title, artist){
  const url=lrclibUrl(title,artist);
  if(!url||!navigator.onLine) return null;
  try{
    const res=await fetch(url,{headers:{"Lrclib-Client":"spanish-travel PWA (personal study)"}});
    if(!res.ok) return null;
    return parseLrclib(await res.json());
  }catch{ return null; }
}
async function importAudioFiles(files, metaByFile=null, playlistName=""){
  const list=[...files].filter(f=>/\.(mp3|m4a|ogg|wav)$/i.test(f.name)||f.type.startsWith("audio/"));
  if(!list.length){ toast("No audio files in that selection."); return; }
  try{ await navigator.storage?.persist?.(); }catch{}
  const listEl=$("#song-import-list"); if(listEl) listEl.innerHTML="";
  const rowFor=(f)=>{ const li=document.createElement("li");
    li.textContent=`⏳ ${f.name}`; listEl?.appendChild(li); return li; };
  let added=0, withLyrics=0, first=null, already=0;
  const have=new Set(importedSongs.map(s=>`${(s.title||"").toLowerCase()}|${(s.artist||"").toLowerCase()}`));
  for(const f of list){
    const row=rowFor(f);
    setText("#song-tap-status",`Importing ${added+1} of ${list.length}: ${f.name}…`);
    let tags={title:"",artist:"",lyrics:""};
    try{
      const head=new Uint8Array(await f.slice(0,Math.min(f.size,512*1024)).arrayBuffer());
      const tail=f.size>128?new Uint8Array(await f.slice(f.size-128).arrayBuffer()):null;
      tags=parseId3(head,tail);
    }catch{}
    const meta=metaByFile?.get(f);
    const song=importedSong({title:tags.title||meta?.title,artist:tags.artist||meta?.artist,fileName:f.name,
      genre:tags.genre,playlist:playlistName,
      lyricsText:tags.lyrics,lyricsSource:tags.lyrics?"embedded":"none"});
    const key=`${song.title.toLowerCase()}|${song.artist.toLowerCase()}`;
    if(have.has(key)){ already+=1; row.textContent=`↪ ${song.title} — already in library, skipped`; continue; }
    have.add(key);
    if(!song.lines.length&&navigator.onLine){
      const found=await fetchLyricsOnline(song.title,song.artist);
      if(found){ song.lines=found.lines; song.lyricsSource=found.synced?"lrclib-synced":"lrclib"; }
    }
    if(song.lines.length&&!song.lines.some(l=>Number.isFinite(l.start)))
      song.lines=estimateTiming(song.lines, meta?.duration||0);
    if(song.lines.length) await ensureTranslation(song);
    song.sizeBytes=f.size;
    try{
      await songDbTx("readwrite",(st)=>st.put({...song,blob:f}));
      importedSongs=[...importedSongs.filter(x=>x.id!==song.id),song];
      added+=1; if(song.lines.length) withLyrics+=1; first??=song;
      row.textContent=`✅ ${song.title}${song.artist?` — ${song.artist}`:""} · audio stored · `+
        (song.lines.length
          ? `lyrics ${song.lyricsSource==="embedded"?"embedded":song.lyricsSource.includes("synced")?"found, synced":"found"} (${song.lines.length} lines)`
          : "lyrics missing — Find lyrics online or paste");
    }catch{ row.textContent=`❌ ${f.name} — could not store (storage full?)`;
      toast(`Could not store ${f.name} — device storage may be full.`); }
  }
  renderSongOptions(); renderImportStatus();
  if(first){
    songState.song=first; songState.t=0; songState.lastLine=-1;
    await loadImportedAudio(first); renderSongOptions(); renderLyrics();
    if(first.lines.length) ingestText(first.lines.map(l=>l.es).join("\n"),
      {type:"lyrics",label:first.title,category:"entertainment"});
  }
  setText("#song-tap-status",
    `Imported ${added} new song(s)${already?`, ${already} already in library`:``}, ${withLyrics} with lyrics. Stored on this device — plays offline. `+
    (withLyrics<added?"For the rest: select the song, then Find lyrics online or paste lyrics below.":""));
}
for(const id of ["#custom-song-audio","#custom-song-folder"])
  $(id)?.addEventListener("change",e=>{
    importAudioFiles(e.target.files||[]); e.target.value=""; });
// Playlist-first import: the playlist file is the map through Android's
// flat audio list. Parse it, show tracks, then auto-match selected
// MP3s/folder and import only the matches.
let pendingPlaylist=null;
function renderPlaylistTracks(tracks, matchedKeys=null){
  const ul=$("#song-playlist-tracks"); if(!ul) return;
  ul.innerHTML=tracks.map((t,i)=>{
    const mark=matchedKeys?(matchedKeys.has(i)?"✅":"⚠️ no file selected"):"🎵";
    const label=t.title?`${t.title}${t.artist?` — ${t.artist}`:""}`:t.fileName;
    return `<li>${mark} ${esc(label)}</li>`; }).join("");
}
for(const pid of ["#custom-song-playlist","#custom-song-playlist-all"]) $(pid)?.addEventListener("change",async e=>{
  const f=e.target.files?.[0]; e.target.value="";
  if(!f) return;
  // accept="*/*" on purpose: Android hides .m3u files whose MIME type is
  // unknown/text when accept filters by audio types, so validate here.
  let tracks=[];
  if(!/\.(m3u8?|pls)$/i.test(f.name)){
    pendingPlaylist=null; renderPlaylistTracks([]);
    $("#song-playlist-match-row")?.setAttribute("hidden","");
    setText("#song-playlist-status",
      `“${f.name}” isn't a playlist file — pick an .m3u, .m3u8 or .pls `+
      `file (browse Internal storage → iSyncr → Playlists; picker search `+
      `won't find them).`);
    return;
  }
  try{ tracks=parsePlaylist(await f.text(), f.name); }catch{}
  if(!tracks.length){
    pendingPlaylist=null; renderPlaylistTracks([]);
    $("#song-playlist-match-row")?.setAttribute("hidden","");
    setText("#song-playlist-status",
      `No tracks found in ${f.name} — is it an .m3u/.m3u8/.pls playlist?`);
    return;
  }
  pendingPlaylist={name:f.name,tracks,matchedIdx:new Set()};
  renderPlaylistTracks(tracks);
  $("#song-playlist-match-row")?.removeAttribute("hidden");
  setText("#song-playlist-status",
    `“${f.name}”: ${tracks.length} track(s). Now select the matching MP3s `+
    `or a whole folder (e.g. Internal storage → Music) — only playlist `+
    `tracks are imported, everything else is ignored.`);
});
for(const id of ["#custom-song-playlist-audio","#custom-song-playlist-folder"])
  $(id)?.addEventListener("change",e=>{
    const files=[...(e.target.files||[])]; e.target.value="";
    if(!pendingPlaylist){ toast("Pick a playlist file first."); return; }
    // Accumulate across picks: Android folder pickers may only allow a
    // leaf (artist/album) folder at a time, so each selection adds its
    // matches to the pending playlist instead of resetting it.
    const remaining=pendingPlaylist.tracks.filter(
      (_,i)=>!pendingPlaylist.matchedIdx.has(i));
    const {matched,unmatchedTracks,unmatchedFiles}=
      matchPlaylist(remaining,files);
    for(const m of matched)
      pendingPlaylist.matchedIdx.add(pendingPlaylist.tracks.indexOf(m.track));
    renderPlaylistTracks(pendingPlaylist.tracks,pendingPlaylist.matchedIdx);
    setText("#song-playlist-status",
      `Matched ${pendingPlaylist.matchedIdx.size} of ${pendingPlaylist.tracks.length} playlist track(s) so far`+
      (unmatchedTracks.length?`; still no file for: ${unmatchedTracks.map(t=>t.title||t.fileName).join(", ")} — pick another folder to keep matching`:"")+
      (unmatchedFiles.length?`; ${unmatchedFiles.length} selected file(s) not in the playlist, ignored.`:"")+
      (matched.length?" Importing new matches…":""));
    if(matched.length)
      importAudioFiles(matched.map(m=>m.file),
        new Map(matched.map(m=>[m.file,m.track])),
        pendingPlaylist.name.replace(/\.[^.]+$/,""));
  });
$("#btn-song-find-lyrics")?.addEventListener("click",async()=>{
  const song=songState.song;
  const title=$("#custom-song-title").value.trim()||song.title;
  const artist=$("#custom-song-artist")?.value.trim()||song.artist||"";
  if(!navigator.onLine){ toast("Offline — lyric lookup needs a connection. Paste lyrics instead."); return; }
  setText("#song-tap-status",`Looking up lyrics for “${title}”…`);
  const found=await fetchLyricsOnline(title,artist);
  if(!found){ setText("#song-tap-status","No lyrics found online — paste them below, or use the Genius/Musixmatch/Letras links above."); return; }
  $("#custom-song-lyrics").value=found.lines.map(l=>l.es).join("\n");
  songState.pendingLines=found.lines;
  setText("#song-tap-status",found.synced
    ?"Synced lyrics found — Save my song to keep them with the audio."
    :"Lyrics found (untimed) — tap-sync while it plays, then Save my song.");
});
$("#btn-song-delete-imported")?.addEventListener("click",async()=>{
  const song=songState.song;
  if(!song.imported){ toast("Select an imported song first."); return; }
  stopSong();
  try{ await songDbTx("readwrite",(st)=>st.delete(song.id)); }catch{}
  importedSongs=importedSongs.filter(x=>x.id!==song.id);
  songState.song=SONGS[0]; songState.t=0; songState.lastLine=-1;
  await loadImportedAudio(songState.song);
  renderSongOptions(); renderImportStatus(); renderLyrics();
  toast(`Removed “${song.title}” from this device.`);
});
$("#btn-song-tap")?.addEventListener("click",()=>{
  const player=$("#custom-song-player");
  const t=player&&!player.hidden?player.currentTime:songState.t;
  songState.taps.push(Math.round(t*10)/10);
  setText("#song-tap-status",`Tapped ${songState.taps.length} line(s), last at ${t.toFixed(1)}s.`); });
$("#btn-song-save-custom")?.addEventListener("click",async()=>{
  const title=$("#custom-song-title").value;
  const artist=$("#custom-song-artist")?.value||"";
  const text=$("#custom-song-lyrics").value;
  // Editing an imported song: keep its audio, replace title/artist/lyrics.
  if(songState.song.imported){
    const song={...songState.song,title:title.trim()||songState.song.title,
      artist:artist.trim(),
      origin:artist.trim()?`${artist.trim()} · your MP3, on this device`:"Your MP3, on this device",
      lines:songState.taps.length?applyTapSync({lines:lyricsToLines(text)},songState.taps).lines
        :(songState.pendingLines||lyricsToLines(text)),
      lyricsSource:songState.taps.length?"tap-sync":(songState.pendingLines?"lrclib":"pasted")};
    try{
      const row=await songDbTx("readonly",(st)=>st.get(song.id));
      await songDbTx("readwrite",(st)=>st.put({...song,blob:row?.blob}));
      importedSongs=importedSongs.map(x=>x.id===song.id?song:x);
    }catch{ toast("Could not save — device storage may be full."); return; }
    songState.song=song; songState.taps=[]; songState.pendingLines=null;
    if(song.lines.length) ingestText(song.lines.map(l=>l.es).join("\n"),
      {type:"lyrics",label:song.title,category:"entertainment"});
    renderSongOptions(); renderLyrics();
    toast(`Saved “${song.title}” with its audio — plays offline.`); return;
  }
  const parsed=parseLyrics(text,title);
  if(!validSong(parsed)){ toast("Paste lyrics first — one line per row."); return; }
  const song=applyTapSync(parsed,songState.taps);
  const saved=[...customSongs().filter(s=>s.title!==song.title),song];
  try{ localStorage.setItem("spanish-custom-songs",JSON.stringify(saved)); }catch{}
  songState.song=song; songState.t=0; songState.lastLine=-1; songState.taps=[];
  ingestText(song.lines.map((l)=>l.es).join("\n"),
    { type: "lyrics", label: song.title, category: song.category || "entertainment" });
  renderSongOptions(); renderLyrics();
  toast(`Saved “${song.title}” — press Play for the bouncing ball.`); });
loadImportedSongs();
renderSongOptions(); renderLyrics();


// ---- Talk / AI personas (personas.js) ----
// Embedded offline dialogue engine by default; remote only to a
// user-configured HTTPS backend (key lives there, never in the PWA).
let personaState = { track: startTrack("climber"), mode: "embedded",
  history: [], lastSay: "", busy: false };
const personaCfg = () => ({ personaId: $("#persona-select")?.value || "climber",
  personality: $("#personality-select")?.value || "layperson",
  country: $("#persona-country")?.value || "EC" });
function personaLog(who, es, en = "") {
  const box = $("#persona-chat"); if (!box?.appendChild) return;
  const d = document.createElement("div");
  d.className = `persona-msg ${who}`;
  d.innerHTML = `<span lang="es">${esc(es)}</span>` +
    (en ? `<span class="song-en">${esc(en)}</span>` : "");
  box.appendChild(d); box.scrollTop = box.scrollHeight;
  personaState.history.push({ role: who === "me" ? "user" : "assistant", content: es });
}
function personaSay(es, en = "") {
  const { personality, country } = personaCfg();
  const line = styledLine(es, { personality, country });
  personaState.lastSay = line; personaLog("them", line, en);
  speak(line, countryById(country).locale, 0.85);
}
function renderPersonaChoices(node) {
  const box = $("#persona-choices"); if (!box?.appendChild) return;
  box.innerHTML = "";
  if (!node || personaState.mode !== "embedded") return;
  for (const ch of node.choices) {
    const b = document.createElement("button");
    b.type = "button"; b.lang = "es"; b.textContent = ch.es;
    b.title = ch.en;
    b.addEventListener("click", () => personaReply(ch.es, { choice: ch }));
    box.appendChild(b);
  }
}
function personaPrompt() {
  const p = personaById(personaState.track.personaId);
  const unit = p.track[personaState.track.unit];
  const node = currentNode(personaState.track);
  setText("#persona-track",
    `${p.label} · ${unit.title} · step ${personaState.track.node + 1}/${unit.nodes.length} · ${personaState.mode}`);
  setText("#persona-blurb", `${p.blurb} ${countryById(personaCfg().country).note}.`);
  if (node) { personaSay(node.say, node.en); renderPersonaChoices(node); }
}
function startPersonaTrack() {
  const { personaId } = personaCfg();
  personaState.track = startTrack(personaId);
  personaState.history = [];
  const box = $("#persona-chat"); if (box) box.innerHTML = "";
  setText("#persona-status", "");
  personaPrompt();
}
async function personaReply(text, { mic = false, choice = null } = {}) {
  const reply = String(text || "").trim();
  if (!reply || personaState.busy) return;
  personaLog("me", reply);
  $("#persona-input").value = "";
  const cfg = personaCfg(), p = personaById(cfg.personaId);
  if (personaState.mode === "remote") {
    const endpoint = localStorage.getItem("spanish-ai-endpoint") || "";
    if (!validRemoteEndpoint(endpoint)) {
      setText("#persona-status", "🌐 Remote needs a saved HTTPS endpoint (below) — staying embedded until then.");
      personaState.mode = "embedded"; renderAiMode(); personaPrompt(); return;
    }
    personaState.busy = true; setText("#persona-status", "🌐 Asking remote AI…");
    try {
      const token = localStorage.getItem("spanish-ai-token") || "";
      const res = await fetch(endpoint, { method: "POST",
        headers: { "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(remoteRequest({ ...cfg,
          provider: localStorage.getItem("spanish-ai-provider") || "anthropic",
          history: personaState.history, message: reply })) });
      const parsed = parseRemoteReply(await res.json());
      if (!parsed) throw new Error("bad reply");
      personaSay(parsed.reply, parsed.replyEn);
      const score = parsed.score ?? 0.6;
      awardStudy({ points: personaPoints(score, { mic }), score,
        skills: ["listening", mic ? "speaking" : "writing"],
        category: p.category, source: "persona-remote" });
      setText("#persona-status",
        `${parsed.correction ? `✏️ ${parsed.correction} · ` : ""}+${personaPoints(score, { mic })} pts`);
    } catch {
      setText("#persona-status", "🌐 Remote unreachable — embedded engine answers instead.");
      personaState.mode = "embedded"; renderAiMode(); personaPrompt();
    } finally { personaState.busy = false; }
    return;
  }
  const node = currentNode(personaState.track);
  if (!node) { // track done: open template chat from phrases deck
    const pool = phrasesFor(p.category).length ? phrasesFor(p.category) : PHRASES;
    const turn = templateTurn(pool[Math.floor(Math.random() * pool.length)], cfg);
    const { score } = scoreReply(turn, reply);
    personaSay(turn.say, turn.en);
    awardStudy({ points: personaPoints(score, { mic }), score,
      skills: ["listening", mic ? "speaking" : "writing"],
      category: p.category, source: "persona-template" });
    setText("#persona-status", `Open practice · ${Math.round(score * 100)}% · ${turn.hint}`);
    return;
  }
  const score = choice ? (choice.ok ? 1 : 0.15) : scoreReply(node, reply).score;
  awardStudy({ points: personaPoints(score, { mic }), score,
    skills: ["listening", mic ? "speaking" : choice ? "reading" : "writing"],
    category: p.category, source: "persona" });
  personaSay(feedbackFor(node, score));
  personaState.track = advanceTrack(personaState.track, score);
  if (personaState.track.done) {
    const pct = Math.round(personaState.track.unitScore * 100);
    setText("#persona-status",
      `🏁 Track unit complete: ${pct}%${pct >= 80 ? " — gate passed!" : " — review and retry to pass the 80% gate."} Keep chatting (open practice) or restart.`);
    renderPersonaChoices(null);
    if (pct >= 80) awardStudy({ points: 25, score: 1, skills: ["speaking"],
      category: p.category, source: "persona-gate" });
  } else {
    setText("#persona-status", `${Math.round(score * 100)}% · +${personaPoints(score, { mic })} pts`);
    personaPrompt();
  }
}
function renderAiMode() {
  $("#ai-embedded")?.setAttribute("aria-pressed", personaState.mode === "embedded");
  $("#ai-remote")?.setAttribute("aria-pressed", personaState.mode === "remote");
  setText("#ai-mode-note", personaState.mode === "embedded"
    ? "Offline, on-device. No account, no key."
    : "Chats go to your configured backend.");
}
function initPersonas() {
  const fill = (sel, items, val) => { const el = $(sel); if (!el) return;
    el.innerHTML = items.map((i) => `<option value="${i.id}">${i.label}</option>`).join("");
    el.value = val; };
  fill("#persona-select", PERSONAS, "climber");
  fill("#personality-select", PERSONALITIES, "layperson");
  fill("#persona-country", COUNTRIES, "EC");
  const ep = $("#ai-endpoint");
  if (ep) ep.value = localStorage.getItem("spanish-ai-endpoint") || "";
  const tk = $("#ai-token");
  if (tk) tk.value = localStorage.getItem("spanish-ai-token") || "";
  const pv = $("#ai-provider");
  if (pv) pv.value = localStorage.getItem("spanish-ai-provider") || "anthropic";
  for (const sel of ["#persona-select", "#personality-select", "#persona-country"])
    $(sel)?.addEventListener("change", startPersonaTrack);
  $("#ai-embedded")?.addEventListener("click", () => {
    personaState.mode = "embedded"; renderAiMode(); startPersonaTrack(); });
  $("#ai-remote")?.addEventListener("click", () => {
    personaState.mode = "remote"; renderAiMode();
    setText("#persona-status", validRemoteEndpoint(localStorage.getItem("spanish-ai-endpoint") || "")
      ? "🌐 Remote mode: reply below and it goes to your backend."
      : "🌐 Save an HTTPS endpoint first (details below) — embedded until then."); });
  $("#btn-ai-save-endpoint")?.addEventListener("click", () => {
    const v = $("#ai-endpoint").value.trim();
    if (v && !validRemoteEndpoint(v)) {
      setText("#persona-status", "Endpoint must be https:// with no embedded credentials."); return; }
    try { v ? localStorage.setItem("spanish-ai-endpoint", v)
            : localStorage.removeItem("spanish-ai-endpoint");
      const t = $("#ai-token").value.trim();
      t ? localStorage.setItem("spanish-ai-token", t)
        : localStorage.removeItem("spanish-ai-token");
      localStorage.setItem("spanish-ai-provider", $("#ai-provider").value);
    } catch {}
    setText("#persona-status", v ? "Backend saved on this device." : "Backend cleared.");
  });
  $("#btn-ai-test")?.addEventListener("click", async () => {
    const v = $("#ai-endpoint").value.trim();
    if (!validRemoteEndpoint(v)) {
      setText("#persona-status", "Save an https:// backend URL first."); return; }
    setText("#persona-status", "Testing backend…");
    try {
      const res = await fetch(v, { method: "GET" });
      const d = await res.json();
      const prov = $("#ai-provider").value;
      setText("#persona-status", d.ok
        ? `✅ Backend up · ${prov} ${d.providers?.[prov] ? "key configured" : "key NOT configured on server"}`
        : `⚠️ Backend answered ${res.status} — check deploy (BACKEND.md).`);
    } catch { setText("#persona-status", "⚠️ Backend unreachable — check URL/deploy/CORS."); }
  });
  $("#btn-persona-send")?.addEventListener("click", () =>
    personaReply($("#persona-input").value));
  $("#persona-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault();
      personaReply($("#persona-input").value); } });
  $("#btn-persona-mic")?.addEventListener("click", async () => {
    try { const heard = await listenOnce(countryById(personaCfg().country).locale);
      personaReply(heard, { mic: true }); }
    catch { setText("#persona-status", "🎤 Didn't catch that — type your reply instead."); } });
  $("#btn-persona-hear")?.addEventListener("click", () =>
    speak(personaState.lastSay, countryById(personaCfg().country).locale, 0.85));
  $("#btn-persona-hint")?.addEventListener("click", () => {
    const node = currentNode(personaState.track);
    setText("#persona-status", node ? `💡 ${node.hint}` : "💡 Say anything in Spanish — open practice."); });
  $("#btn-persona-restart")?.addEventListener("click", startPersonaTrack);
  renderAiMode(); startPersonaTrack();
}
initPersonas();

// ---- Games (v80): crossword, fill-in-blanks, handwriting ----
// Crossword/fill feed reading (+writing hard); handwriting feeds writing.
// Recognition reuses ocr.js on the stylus canvas or a paper photo.
const gamesState = { mode: "crossword", puzzle: null, awarded: false,
  fill: null, fillMode: "easy", hand: null, strokes: [], drawing: null,
  handAwarded: false };
const gamesFilters = () => ({ category: $("#games-category")?.value || "",
  band: $("#games-band")?.value || "", difficultyOf: lexicalDifficulty });
function setGameMode(mode) {
  gamesState.mode = mode;
  for (const m of ["crossword", "fill", "hand"]) {
    const el = $(`#game-${m}`); if (el) el.hidden = m !== mode;
    $(`#game-mode-${m}`)?.setAttribute("aria-pressed", String(m === mode));
  }
  if (mode === "crossword" && !gamesState.puzzle) newCrossword();
  if (mode === "fill" && !gamesState.fill) newFillGame();
  if (mode === "hand" && !gamesState.hand) newHandPrompt();
}
function newCrossword() {
  const f = gamesFilters();
  gamesState.puzzle = generateCrossword(crosswordPool(ALL_CARDS, f), { size: 10 });
  gamesState.awarded = false;
  const grid = $("#crossword-grid"); if (!grid) return;
  if (!gamesState.puzzle) {
    grid.innerHTML = "";
    setText("#crossword-status", "Not enough crossing words for that filter — widen category/CEFR.");
    $("#crossword-across").innerHTML = ""; $("#crossword-down").innerHTML = "";
    return;
  }
  const pz = gamesState.puzzle; const nums = {};
  for (const e of pz.entries) nums[`${e.row},${e.col}`] = e.n;
  if (grid.style) grid.style.gridTemplateColumns = `repeat(${pz.width}, 34px)`;
  let html = "";
  for (let r = 0; r < pz.height; r++) for (let c = 0; c < pz.width; c++) {
    const k = `${r},${c}`;
    html += pz.cells[k]
      ? `<span class="crossword-cell" data-cell="${k}">${nums[k] ? `<span class="cw-num">${nums[k]}</span>` : ""}<input maxlength="1" data-cw="${k}" aria-label="Crossword row ${r + 1} column ${c + 1}" autocomplete="off" autocapitalize="characters"></span>`
      : `<span class="crossword-cell"></span>`;
  }
  grid.innerHTML = html;
  const clue = (e) => `<li value="${e.n}">${e.en} <span class="muted">(${e.word.length} · ${e.category} · ${e.band})</span></li>`;
  $("#crossword-across").innerHTML = pz.entries.filter((e) => e.dir === "across").map(clue).join("");
  $("#crossword-down").innerHTML = pz.entries.filter((e) => e.dir === "down").map(clue).join("");
  setText("#crossword-status", `${pz.entries.length} words${f.category ? ` · ${f.category}` : ""}${f.band ? ` · up to ${f.band}` : ""} — accents optional, Ñ counts.`);
  grid.querySelectorAll?.("[data-cw]").forEach((input) => {
    input.addEventListener("input", () => {
      input.value = input.value.toUpperCase().slice(-1);
      if (!input.value) return;
      const [r, c] = input.dataset.cw.split(",").map(Number);
      const next = grid.querySelector(`[data-cw="${r},${c + 1}"]`) ||
        grid.querySelector(`[data-cw="${r + 1},${c}"]`);
      next?.focus();
    });
  });
}
const cellOk = (pz, k, v) => !!v && checkCrossword(pz, { [k]: v }).correct === 1;
function checkCrosswordUi() {
  const pz = gamesState.puzzle; if (!pz) return;
  const fills = {};
  document.querySelectorAll("[data-cw]").forEach((i) => { if (i.value) fills[i.dataset.cw] = i.value; });
  const check = checkCrossword(pz, fills);
  document.querySelectorAll("[data-cw]").forEach((i) => {
    const cell = i.closest?.(".crossword-cell");
    cell?.classList.toggle("cw-ok", cellOk(pz, i.dataset.cw, i.value));
    cell?.classList.toggle("cw-bad", !!i.value && !cellOk(pz, i.dataset.cw, i.value));
  });
  let pts = 0;
  if ((check.complete || check.pct >= 80) && !gamesState.awarded) {
    gamesState.awarded = true;
    pts = crosswordPoints(check, pz.entries.length);
    awardStudy({ points: pts, score: check.pct / 100, skills: ["reading", "writing"],
      category: gamesFilters().category || null, source: "crossword" });
  }
  setText("#crossword-status", `${check.correct}/${check.total} letters (${check.pct}%)` +
    (check.complete ? ` ✅ Complete!${pts ? ` +${pts} pts` : ""}` :
      check.pct >= 80 ? ` — nearly there${pts ? ` +${pts} pts` : ""}` : ""));
}
function newFillGame() {
  gamesState.fill = buildFillGame(ALL_CARDS,
    { ...gamesFilters(), mode: gamesState.fillMode, size: 8 });
  renderFillGame();
}
function renderFillGame() {
  const st = gamesState.fill; if (!st) return;
  const q = st.questions[st.index];
  setText("#fill-game-score", st.questions.length
    ? `${st.correct}/${st.questions.length} correct · ${st.index + 1}/${st.questions.length}` : "");
  if (!q) { setText("#fill-game-prompt", "No fill-in questions for that filter — widen it.");
    $("#fill-game-options").innerHTML = ""; return; }
  setText("#fill-game-prompt", q.prompt);
  setText("#fill-game-meta", `${q.category} · missing: “${q.en}”`);
  setText("#fill-game-feedback", "");
  $("#btn-fill-game-next").hidden = true;
  $("#fill-game-write-row").hidden = st.mode !== "hard";
  const ans = $("#fill-game-answer"); if (ans) ans.value = "";
  $("#fill-game-options").innerHTML = st.mode === "easy"
    ? q.options.map((o) => `<button type="button" data-fill-opt="${o.replace(/"/g, "&quot;")}" lang="es">${o}</button>`).join("") : "";
  document.querySelectorAll("[data-fill-opt]").forEach((b) =>
    b.addEventListener("click", () => answerFillUi(b.dataset.fillOpt)));
}
function answerFillUi(response) {
  const st = gamesState.fill; if (!st || st.locked) return;
  const r = answerFillGame(st, response); if (!r.question) return;
  const pts = fillGamePoints(r.correct, st.mode);
  awardStudy({ points: pts, score: r.correct ? 1 : 0,
    skills: st.mode === "hard" ? ["reading", "writing"] : ["reading"],
    category: r.question.category, source: "fill-game" });
  setText("#fill-game-feedback", r.correct
    ? `✅ ${r.question.sentence} +${pts} pts`
    : `❌ ${r.question.sentence} (answer: ${r.question.answer})`);
  setText("#fill-game-score", `${st.correct}/${st.questions.length} correct · ${st.answered} answered`);
  $("#btn-fill-game-next").hidden = false;
  setText("#btn-fill-game-next", r.done ? "Finish" : "Next");
}
function newHandPrompt() {
  gamesState.hand = handwritingPrompt(ALL_CARDS, gamesFilters());
  gamesState.handAwarded = false; gamesState.strokes = [];
  clearHandCanvas();
  setText("#hand-prompt-en", gamesState.hand?.en || "—");
  setText("#hand-prompt-meta", gamesState.hand
    ? `(${gamesState.hand.category} · ${gamesState.hand.band})` : "");
  setText("#hand-feedback", "");
}
function handCtx() {
  const cv = $("#hand-canvas");
  return cv?.getContext ? cv.getContext("2d") : null;
}
function clearHandCanvas() {
  const cv = $("#hand-canvas"), ctx = handCtx();
  if (cv && ctx) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height); }
  gamesState.strokes = [];
  setText("#hand-ink", "Stylus, finger, or mouse — big clear letters work best.");
}
function gradeHandUi(recognized, source) {
  const hand = gamesState.hand; if (!hand) return;
  const grade = gradeHandwriting(hand.es, recognized);
  let pts = 0;
  if (!gamesState.handAwarded && grade.score >= 0.5) {
    gamesState.handAwarded = true; pts = handwritingPoints(grade);
    awardStudy({ points: pts, score: grade.score, skills: ["writing"],
      category: hand.category, source });
  }
  setText("#hand-feedback",
    `OCR read: “${recognized || "(nothing)"}” · target: ${hand.es} · ` +
    `${Math.round(grade.score * 100)}% match` +
    (grade.exact ? ` ✅${pts ? ` +${pts} pts` : ""}` :
      grade.score >= 0.8 ? ` — close!${pts ? ` +${pts} pts` : ""}` :
      " — try bigger, clearer letters, or reveal and copy it."));
}
async function recognizeHandCanvas() {
  const cv = $("#hand-canvas"); if (!cv) return;
  if (!inkStats(gamesState.strokes).hasInk) {
    setText("#hand-feedback", "Write the word on the canvas first."); return; }
  setText("#hand-feedback", "Recognizing… (first OCR use downloads the engine)");
  try {
    const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
    const text = await ocrImage(blob, { onProgress: (m) =>
      setText("#hand-feedback", `Recognizing… ${ocrProgressText(m)}`) });
    gradeHandUi(text, "handwriting");
  } catch { setText("#hand-feedback",
    "OCR couldn't read that — write bigger, or use the paper-photo fallback."); }
}
function initGames() {
  try {
    const sel = $("#games-category");
    if (sel && (sel.children?.length ?? 0) <= 1)
      sel.innerHTML = `<option value="">All categories</option>` +
        CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("");
    for (const m of ["crossword", "fill", "hand"])
      $(`#game-mode-${m}`)?.addEventListener("click", () => setGameMode(m));
    const refilter = () => { gamesState.puzzle = null; gamesState.fill = null;
      gamesState.hand = null; setGameMode(gamesState.mode); };
    $("#games-category")?.addEventListener("change", refilter);
    $("#games-band")?.addEventListener("change", refilter);
    $("#btn-crossword-new")?.addEventListener("click", newCrossword);
    $("#btn-crossword-check")?.addEventListener("click", checkCrosswordUi);
    $("#btn-crossword-reveal")?.addEventListener("click", () => {
      const pz = gamesState.puzzle; if (!pz) return;
      const empty = [...document.querySelectorAll("[data-cw]")]
        .find((i) => !cellOk(pz, i.dataset.cw, i.value));
      if (empty) { empty.value = pz.cells[empty.dataset.cw]; empty.focus(); }
    });
    for (const m of ["easy", "hard"])
      $(`#fill-game-${m}`)?.addEventListener("click", () => {
        gamesState.fillMode = m;
        $("#fill-game-easy")?.setAttribute("aria-pressed", String(m === "easy"));
        $("#fill-game-hard")?.setAttribute("aria-pressed", String(m === "hard"));
        newFillGame(); });
    $("#btn-fill-game-new")?.addEventListener("click", newFillGame);
    $("#btn-fill-game-submit")?.addEventListener("click", () =>
      answerFillUi($("#fill-game-answer").value));
    $("#btn-fill-game-next")?.addEventListener("click", () => {
      const st = gamesState.fill;
      if (st.index >= st.questions.length - 1) {
        setText("#fill-game-feedback", `🏁 Round done: ${st.correct}/${st.questions.length} correct.`);
        $("#btn-fill-game-next").hidden = true; return; }
      nextFillGame(st); renderFillGame(); });
    $("#btn-hand-new")?.addEventListener("click", newHandPrompt);
    $("#btn-hand-clear")?.addEventListener("click", clearHandCanvas);
    $("#btn-hand-hear")?.addEventListener("click", () => {
      if (gamesState.hand) speak(gamesState.hand.es, "es-ES", 0.85); });
    $("#btn-hand-reveal")?.addEventListener("click", () => {
      if (gamesState.hand) setText("#hand-feedback",
        `Answer: ${gamesState.hand.es} — ${gamesState.hand.example}`); });
    $("#btn-hand-recognize")?.addEventListener("click", recognizeHandCanvas);
    $("#hand-photo")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0]; if (!file) return;
      setText("#hand-feedback", "Reading your paper photo (OCR)…");
      try {
        const text = await ocrImage(file, { onProgress: (m) =>
          setText("#hand-feedback", `Reading photo… ${ocrProgressText(m)}`) });
        gradeHandUi(text, "handwriting-paper");
      } catch { setText("#hand-feedback",
        "OCR couldn't read that photo — good light, fill the frame, retry."); }
      e.target.value = "";
    });
    const cv = $("#hand-canvas");
    if (cv?.addEventListener) {
      const pos = (e) => { const r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) * cv.width / r.width,
          y: (e.clientY - r.top) * cv.height / r.height,
          pressure: e.pressure || 0 }; };
      cv.addEventListener("pointerdown", (e) => {
        e.preventDefault(); cv.setPointerCapture?.(e.pointerId);
        gamesState.drawing = [pos(e)]; gamesState.strokes.push(gamesState.drawing);
        setText("#hand-ink", `${e.pointerType || "pointer"}${e.pressure ? ` · pressure ${e.pressure.toFixed(2)}` : ""} — writing…`);
      });
      cv.addEventListener("pointermove", (e) => {
        if (!gamesState.drawing) return;
        const p = pos(e), prev = gamesState.drawing.at(-1);
        gamesState.drawing.push(p);
        const ctx = handCtx(); if (!ctx) return;
        ctx.strokeStyle = "#111"; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.lineWidth = 2 + (p.pressure || 0.5) * 5; // stylus pressure
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      });
      const end = () => { gamesState.drawing = null;
        setText("#hand-ink", inkStats(gamesState.strokes).hasInk
          ? `${gamesState.strokes.length} stroke(s) — tap Recognize.` : "Keep writing…"); };
      cv.addEventListener("pointerup", end);
      cv.addEventListener("pointercancel", end);
    }
    newCrossword();
  } catch { /* games are secondary; never block session start */ }
}
initGames();

// ---- Permanent personal DB sync (v85, userdb.js) ----
// Local-first: snapshot diff vs stored records queues only changed
// records (+ tombstones) in the persisted outbox, online or offline;
// opt-in push/pull merges LWW per record. Shared content never syncs.
let userDbState = (() => { try {
  const raw = JSON.parse(localStorage.getItem(USERDB_KEY) || "null");
  return { config: normalizeSyncConfig(raw?.config),
    records: raw?.records || null };
} catch { return { config: normalizeSyncConfig(null), records: null }; } })();
const userDbEngine = new SyncEngine({
  adapter: new UserDbAdapter(userDbState.config),
  outbox: new Outbox(indexedDbStorage("spanish-app-sync", "userdb-outbox")),
  deviceId: getDeviceId(), lastSyncAt: userDbState.config.lastSyncAt });
function saveUserDbState() { try { localStorage.setItem(USERDB_KEY,
  JSON.stringify({ config: { ...userDbState.config,
    lastSyncAt: userDbEngine.lastSyncAt }, records: userDbState.records }));
} catch {} }
const personalSnapshot = () => ({ progress, profile, settings, game,
  ingested: ingestLib.cards, customSongs: customSongs() });
async function queuePersonalChanges() {
  await userDbEngine.init().catch(() => {});
  const snap = personalSnapshot();
  if (!userDbState.records) { // bootstrap: stamp everything once
    userDbState.records = recordsFromSnapshot(snap,
      { deviceId: userDbEngine.deviceId });
    await userDbEngine.outbox.enqueueMany(flatten(userDbState.records));
  } else {
    const prevSnap = snapshotFromRecords(userDbState.records);
    const changed = recordsFromSnapshot(snap,
      { deviceId: userDbEngine.deviceId, prev: prevSnap });
    if (countRecords(changed)) {
      userDbState.records = mergeUserCollections(userDbState.records, changed);
      await userDbEngine.outbox.enqueueMany(flatten(changed));
    }
  }
  saveUserDbState(); renderUserDbStatus();
  return userDbEngine.outbox.pending;
}
function applyPersonalSnapshot(snap) {
  if (snap.progress) progress = snap.progress;
  if (snap.profile) profile = ensureAreas(snap.profile);
  if (snap.settings) settings = { ...normalizeSettings(snap.settings),
    dialect: normalizeDialectSettings(snap.settings.dialect) };
  if (snap.game) { game = ensureGame(snap.game); saveGame(); }
  if (snap.ingested?.length) { const byIdW = new Map(
      ingestLib.cards.map((c) => [c.id, c]));
    for (const w of snap.ingested) byIdW.set(w.id, w);
    ingestLib = normalizeLibrary({ ...ingestLib, cards: [...byIdW.values()] });
    saveIngestLib(); renderIngested(); }
  if (snap.customSongs?.length) { try { localStorage.setItem(
    "spanish-custom-songs", JSON.stringify(snap.customSongs)); } catch {} }
  Promise.all([saveProgress(progress), saveProfile(profile),
    saveSettings(settings)]).catch(() => {});
  syncRateControls(); syncDialectControls(); renderStats(); renderHome();
}
function renderUserDbStatus(msg) {
  const c = userDbState.config;
  if ($("#userdb-optin")) { $("#userdb-optin").checked = !!c.enabled;
    $("#userdb-url").value = c.url || ""; $("#userdb-token").value = c.token || "";
    $("#userdb-userid").value = c.userId || ""; }
  setText("#userdb-status", msg ||
    `${syncConfigured(c) ? "☁️ Cloud sync on" : "Local-only (sync off)"} · ` +
    `${userDbEngine.outbox.pending} queued · ` +
    `${countRecords(userDbState.records || {})} personal records` +
    `${userDbEngine.lastSyncAt ? ` · last sync ${userDbEngine.lastSyncAt.slice(0, 16).replace("T", " ")}` : ""}`);
  setText("#sync-status", "Sync: " + userDbEngine.status().label);
}
async function syncPersonalDb({ downloadOnly = false } = {}) {
  userDbState.config = normalizeSyncConfig({ ...userDbState.config,
    enabled: $("#userdb-optin")?.checked, url: $("#userdb-url")?.value,
    token: $("#userdb-token")?.value, userId: $("#userdb-userid")?.value });
  if (!userDbState.config.userId)
    userDbState.config.userId = "user-" + userDbEngine.deviceId.slice(0, 8);
  userDbEngine.adapter = new UserDbAdapter(userDbState.config);
  saveUserDbState(); renderUserDbStatus();
  if (!syncConfigured(userDbState.config)) {
    renderUserDbStatus("Opt in + https backend URL + token + user ID first — nothing is sent otherwise.");
    return; }
  try {
    await queuePersonalChanges();
    if (downloadOnly) { // full pull to a new/behind device, then merge
      const remote = await userDbEngine.adapter.pull(null);
      const remoteCols = {}; for (const r of remote)
        (remoteCols[r.collection] ??= []).push(r);
      userDbState.records = mergeUserCollections(userDbState.records, remoteCols);
      userDbEngine.lastSyncAt = new Date().toISOString();
      applyPersonalSnapshot(snapshotFromRecords(userDbState.records));
      saveUserDbState();
      renderUserDbStatus(`⬇ Downloaded ${remote.length} record(s), merged last-write-wins.`);
      return; }
    const res = await userDbEngine.syncCollections(userDbState.records);
    userDbState.records = mergeUserCollections(res.merged, {});
    applyPersonalSnapshot(snapshotFromRecords(userDbState.records));
    saveUserDbState();
    renderUserDbStatus(`☁️ Synced: pushed ${res.pushed}, pulled ${res.pulled}, ${userDbEngine.outbox.pending} queued.`);
  } catch (e) {
    renderUserDbStatus(`Sync failed (${e.message}) — ${userDbEngine.outbox.pending} change(s) stay queued offline.`);
  }
}
$("#btn-userdb-sync")?.addEventListener("click", () => syncPersonalDb());
$("#btn-userdb-download")?.addEventListener("click",
  () => syncPersonalDb({ downloadOnly: true }));
for (const id of ["#userdb-optin", "#userdb-url", "#userdb-token", "#userdb-userid"])
  $(id)?.addEventListener("change", () => { userDbState.config =
    normalizeSyncConfig({ ...userDbState.config,
      enabled: $("#userdb-optin")?.checked, url: $("#userdb-url")?.value,
      token: $("#userdb-token")?.value, userId: $("#userdb-userid")?.value });
    userDbEngine.adapter = new UserDbAdapter(userDbState.config);
    saveUserDbState(); renderUserDbStatus(); });
addEventListener("online", () => { if (syncConfigured(userDbState.config))
  syncPersonalDb().catch(() => {}); });
document.addEventListener?.("visibilitychange", () => {
  if (document.hidden) queuePersonalChanges().catch(() => {}); });
queuePersonalChanges().catch(() => {});

// ---- v88 competitive gaps: contrast, steps, hands-free, input, timed ----
// Contrast quizzes (Grammar tab)
let contrastState = null;
function renderContrast() {
  const box = $("#contrast-box"); if (!box || !contrastState) return;
  $("#contrast-rule").textContent = contrastState.rule;
  $("#contrast-score").textContent = contrastScore(contrastState);
  const q = contrastState.questions[contrastState.index];
  if (!q) {
    box.innerHTML = `<p>✅ Quiz done: ${contrastScore(contrastState)}` +
      ` (+${contrastPoints(contrastState)} pts). New quiz?</p>`;
    return;
  }
  box.innerHTML = `<p lang="es"><strong>${esc(q.prompt)}</strong></p>` +
    `<p class="muted">${esc(q.en)}</p><div class="contrast-options">` +
    q.options.map((o) => `<button type="button" data-contrast="${esc(o)}"` +
      `${contrastState.locked ? " disabled" : ""}>${esc(o)}</button>`).join("") +
    `</div><p id="contrast-feedback" role="status"></p>`;
  box.querySelectorAll("[data-contrast]").forEach((b) =>
    b.addEventListener("click", () => {
      const { correct, question } = answerContrast(contrastState, b.dataset.contrast);
      renderContrast();
      const fb = $("#contrast-feedback");
      if (fb) fb.innerHTML = `${correct ? "✅" : "❌"} ` +
        `<strong>${esc(question.prompt.replace("___", question.answer))}</strong> — ${esc(question.why)} ` +
        `<button type="button" id="btn-contrast-next">Next</button>`;
      $("#btn-contrast-next")?.addEventListener("click", () => {
        nextContrast(contrastState);
        if (!contrastState.questions[contrastState.index])
          awardStudy({ points: contrastPoints(contrastState),
            score: contrastState.correct / contrastState.questions.length,
            skills: ["reading"], source: "contrast",
            label: `Contrast ${contrastState.label}` });
        renderContrast();
      });
    }));
}
function newContrast() {
  contrastState = buildContrastRound($("#contrast-set")?.value || "ser-estar");
  renderContrast();
}
try {
  const sel = $("#contrast-set");
  if (sel) { sel.innerHTML = CONTRAST_SETS.map((s) =>
    `<option value="${s.id}">${s.label}</option>`).join("");
    sel.addEventListener("change", newContrast); }
  $("#btn-contrast-new")?.addEventListener("click", newContrast);
  newContrast();
} catch {}
// Conjugation steps explorer
function renderSteps() {
  const box = $("#steps-box"); if (!box) return;
  const verb = $("#steps-verb")?.value || "hablar";
  const tense = $("#steps-tense")?.value || "present";
  const person = $("#steps-person")?.value || "yo";
  const r = conjugationSteps(verb, tense, person);
  box.innerHTML = r.form
    ? `<table class="steps-table">${r.steps.map((st) =>
        `<tr><th>${esc(st.label)}</th><td><strong>${esc(st.value)}</strong></td>` +
        `<td class="muted">${esc(st.note)}</td></tr>`).join("")}</table>` +
      `<button type="button" id="btn-steps-say">🔊 ${esc(r.form)}</button>`
    : `<p class="muted">No ${esc(tense)} form for ${esc(person)}.</p>`;
  $("#btn-steps-say")?.addEventListener("click", () =>
    speak(r.form, ttsLocale(settings.dialect), currentRate()));
}
try {
  const vs = $("#steps-verb");
  if (vs) vs.innerHTML = verbPoolList.map((v) =>
    `<option value="${esc(v.es)}">${esc(v.es)} — ${esc(v.en)}</option>`).join("");
  const ts = $("#steps-tense");
  if (ts) ts.innerHTML = VERB_TENSES.map((t) =>
    `<option value="${t}">${VERB_TENSE_LABELS[t]}</option>`).join("");
  const ps = $("#steps-person");
  if (ps) ps.innerHTML = VERB_PERSONS.map((p) =>
    `<option value="${p}">${VERB_PERSON_LABELS[p]}</option>`).join("");
  for (const id of ["#steps-verb", "#steps-tense", "#steps-person"])
    $(id)?.addEventListener("change", renderSteps);
  renderSteps();
} catch {}
// Input-hours tracker (Home)
const INPUT_KEY = "spanish-input-hours-v1";
let inputLog = { entries: [] };
try { inputLog = JSON.parse(localStorage.getItem(INPUT_KEY) || "null") || inputLog; } catch {}
function saveInputLog() {
  try { localStorage.setItem(INPUT_KEY, JSON.stringify(inputLog)); } catch {}
}
function renderInputHours() {
  const el = $("#input-hours"); if (!el) return;
  const s = inputSummary(inputLog);
  el.innerHTML = `<p><strong>${s.totalHours} h</strong> total input · ` +
    `level ${s.level} · ${s.weekMinutes} min this week` +
    (s.nextLevelHours ? ` · ${s.hoursToNext} h to ${s.nextLevelHours} h level` : " · top level") +
    (Object.keys(s.byKind).length
      ? `<br><span class="muted">${Object.entries(s.byKind)
          .map(([k, m]) => `${k} ${Math.round(m / 6) / 10}h`).join(" · ")}</span>` : "") +
    `</p>`;
}
$("#btn-input-add")?.addEventListener("click", () => {
  inputLog = addInputMinutes(inputLog, {
    kind: $("#input-kind")?.value, minutes: $("#input-minutes")?.value });
  saveInputLog(); renderInputHours();
  toast("📥 Input logged");
});
try { renderInputHours(); } catch {}
// Hands-free audio lesson (Home): graduated recall, auto-advance.
let handsFree = null;
function stopHandsFree(done = false) {
  if (handsFree?.timer) clearTimeout(handsFree.timer);
  handsFree = null;
  try { window.speechSynthesis?.cancel(); } catch {}
  const stop = $("#btn-handsfree-stop"); if (stop) stop.hidden = true;
  const st = $("#handsfree-status");
  if (st && !done) st.textContent = "";
}
function handsFreeStep() {
  if (!handsFree) return;
  const item = handsFree.queue[handsFree.i];
  const st = $("#handsfree-status");
  if (!item) {
    const mins = handsFreeMinutes(handsFree.queue);
    inputLog = addInputMinutes(inputLog, { kind: "hands-free", minutes: mins });
    saveInputLog(); renderInputHours();
    awardStudy({ points: handsFree.queue.length * 3, score: 1,
      skills: ["listening", "speaking"], source: "hands-free",
      label: "Hands-free audio lesson" });
    if (st) st.textContent = `✅ Done — ${handsFree.queue.length} items, ~${mins} min input logged.`;
    stopHandsFree(true);
    return;
  }
  const script = handsFreeScript(item);
  const step = script[handsFree.step];
  if (st) st.textContent = `🎧 ${handsFree.i + 1}/${handsFree.queue.length} · ${step.phase}`;
  speak(step.say, step.lang === "es" ? ttsLocale(settings.dialect) : "en-US",
    currentRate());
  handsFree.timer = setTimeout(() => {
    if (!handsFree) return;
    handsFree.step += 1;
    if (handsFree.step >= script.length) { handsFree.step = 0; handsFree.i += 1; }
    handsFreeStep();
  }, step.pauseMs + Math.min(4000, step.say.length * 90));
}
$("#btn-handsfree")?.addEventListener("click", () => {
  stopHandsFree();
  const pool = shuffledPoolForHandsFree();
  handsFree = { queue: handsFreeQueue(pool, { size: 10 }), i: 0, step: 0, timer: null };
  const stop = $("#btn-handsfree-stop"); if (stop) stop.hidden = false;
  handsFreeStep();
});
function shuffledPoolForHandsFree() {
  const due = DECK.filter((c) => progress[c.id]?.reviews);
  const pool = due.length >= 10 ? due : DECK;
  return [...pool].sort(() => Math.random() - 0.5);
}
$("#btn-handsfree-stop")?.addEventListener("click", () => stopHandsFree());
// Timed Match (Quizlet-style): timer, best time per pair count, points.
let matchTimer = { startedAt: null, interval: null, awarded: false };
function startMatchTimer() {
  clearInterval(matchTimer.interval);
  matchTimer = { startedAt: null, interval: null, awarded: false };
  const el = $("#match-timer"); if (el) el.textContent = "";
  if (!$("#match-timed")?.checked) return;
  matchTimer.startedAt = Date.now();
  matchTimer.interval = setInterval(() => {
    const t = $("#match-timer");
    if (t && matchTimer.startedAt)
      t.textContent = `⏱️ ${formatTime(Date.now() - matchTimer.startedAt)}`;
  }, 500);
}
function finishMatchTimer() {
  if (!matchTimer.startedAt || matchTimer.awarded || !matchState) return;
  matchTimer.awarded = true;
  clearInterval(matchTimer.interval);
  const result = timedMatchResult({ pairs: matchState.round.pairs.length,
    mistakes: matchState.mistakes,
    elapsedMs: Date.now() - matchTimer.startedAt });
  let best = {};
  try { best = JSON.parse(localStorage.getItem("spanish-match-best-v1") || "{}"); } catch {}
  const upd = updateBestTime(best, result);
  try { localStorage.setItem("spanish-match-best-v1", JSON.stringify(upd.best)); } catch {}
  const el = $("#match-timer");
  if (el) el.textContent = `⏱️ ${result.time} · +${result.points} pts` +
    (upd.isBest ? " · 🏆 best time!" : "");
  awardStudy({ points: result.points,
    score: Math.max(0, 1 - result.mistakes / Math.max(1, result.pairs)),
    skills: ["reading"], source: "timed-match",
    label: `Timed Match ${result.time}` });
}
$("#match-timed")?.addEventListener("change", newMatchRound);

// Double-tap peek (Dec 30): double-tap any Spanish word -> tooltip with
// infinitive/person/tense/English for verbs, gloss+context otherwise.
// No jump buttons (interrupts flow); double-tap tooltip closes. Not
// during a quiz before submit; after an attempted answer, and anywhere
// outside quizzes, it works.
import { peekWord } from "./peek.js";
let peekTip = null, peekMark = null, lastTap = { t: 0, x: 0, y: 0 };
function closePeek() {
  peekTip?.remove(); peekTip = null;
  if (peekMark) { peekMark.replaceWith(...peekMark.childNodes); peekMark = null; }
}
function peekAllowed(target) {
  if (target.closest("input,textarea,select,button,a,canvas")) return false;
  // Quiz guard: review before submit, match/games gameplay, verb matrix
  // before its tense is submitted (cells are inputs/buttons anyway).
  if (target.closest("#view-review") && !currentResult) return false;
  if (target.closest("#view-match,#view-games")) return false;
  return true;
}
function wordAt(x, y) {
  const range = document.caretRangeFromPoint?.(x, y);
  const node = range?.startContainer;
  if (!node || node.nodeType !== 3) return null;
  const text = node.textContent, off = range.startOffset;
  const re = /[\p{L}\p{M}]+/gu; let m, prev = "";
  while ((m = re.exec(text))) {
    if (off >= m.index && off <= m.index + m[0].length)
      return { node, word: m[0], prev, start: m.index,
        end: m.index + m[0].length };
    prev = m[0];
  }
  return null;
}
function showPeek(x, y, target) {
  if (!peekAllowed(target)) return;
  const hit = wordAt(x, y);
  if (!hit) return;
  const info = peekWord(DECK, hit.word, hit.prev);
  if (!info) return;
  closePeek();
  // Highlight the word/region, scroll its phrase to top of viewport,
  // tooltip beneath it.
  const range = document.createRange();
  range.setStart(hit.node, hit.start); range.setEnd(hit.node, hit.end);
  peekMark = document.createElement("mark");
  peekMark.className = "peek-mark";
  try { range.surroundContents(peekMark); } catch { peekMark = null; }
  const anchor = peekMark || hit.node.parentElement;
  anchor.scrollIntoView({ block: "start", behavior: "smooth" });
  peekTip = document.createElement("div");
  peekTip.className = "peek-tip"; peekTip.setAttribute("role", "tooltip");
  const title = document.createElement("strong");
  title.textContent = info.title; peekTip.append(title);
  for (const line of info.lines) {
    const div = document.createElement("div"); div.textContent = line;
    peekTip.append(div);
  }
  document.body.append(peekTip);
  const place = () => {
    if (!peekTip) return;
    const r = anchor.getBoundingClientRect();
    peekTip.style.left = `${Math.max(8, Math.min(r.left + scrollX,
      innerWidth - peekTip.offsetWidth - 8))}px`;
    peekTip.style.top = `${r.bottom + scrollY + 6}px`;
  };
  requestAnimationFrame(place); setTimeout(place, 350);
  peekTip.addEventListener("dblclick", closePeek);
}
document.addEventListener?.("dblclick", (e) => {
  if (peekTip?.contains(e.target)) { closePeek(); return; }
  showPeek(e.clientX, e.clientY, e.target);
});
document.addEventListener?.("touchend", (e) => {
  const t = e.changedTouches[0], now = Date.now();
  if (peekTip?.contains(e.target) &&
      now - lastTap.t < 400) { closePeek(); lastTap.t = 0; return; }
  if (now - lastTap.t < 400 &&
      Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y) < 40) {
    showPeek(t.clientX, t.clientY, e.target); lastTap.t = 0;
  } else lastTap = { t: now, x: t.clientX, y: t.clientY };
}, { passive: true });

import { DECK, CATEGORIES } from "./deck.js";
import { GRAMMAR_CARDS, VERB_LIST, TENSES, TENSE_LABELS, TENSE_NOTES,
  ADDRESS_NOTES, PERSON_LABELS, paradigm, checkConjugation } from "./grammar.js";
import { filterByCountry, COUNTRY_LABELS } from "./regional.js";
import { emptyProfile, ensureAreas, recordCardResult, profileSummary,
  areaSummary, areaScores, needsRecalibration, DOMAIN_LABELS,
  startCalibrator, nextCalibratorItem,
  answerCalibrator, checkCalibratorAnswer, profileFromCalibrator,
  CALIBRATOR_LENGTH } from "./profile.js";
import { DEFAULT_ITINERARY, assembleLessons, lessonForDate } from "./itinerary.js";
import { review, applyStretchResult, stats } from "./srs.js";
import { buildSession, sessionComposition, interleave, assignFormats,
  clozeFor, checkAttempt, hintFor, MAX_HINT_LEVEL, selectOptions,
  recordCalibration, calibrationSummary, elaborationPrompt, FORMAT_LABELS } from "./learn.js";
import { loadProgress, saveProgress, loadProfile, saveProfile,
  loadSettings, saveSettings, exportJSON, importBackup } from "./store.js";
import { speak, listenOnce, compareTranscript, recognitionAvailable,
  ttsAvailable, rateLabel } from "./speech.js";
import { AREA_LABELS, FORMAT_MATRIX, RESPONSE_MODES, SUPPORT_LABELS,
  isAudioPrompt, normalizeSettings, effectiveRate, rateForCard, stepFormat,
  effectiveGradeWeight } from "./modality.js";

const ALL_CARDS = [...DECK, ...GRAMMAR_CARDS];
const byId = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));
const $ = (s) => document.querySelector(s);
let progress = {};
let profile = emptyProfile();
let session = [];
let current = null; // {card, format}
let confidence = null;
let hintsUsed = 0;
let countryFilter = "all";
let settings = normalizeSettings(null); // {ttsRate, autoAdvance}, persisted
const sessionOpts = () => ({ country: countryFilter, settings,
  areaScores: areaScores(profile) });
const currentRate = () => effectiveRate(settings, areaScores(profile).hearing);

function setNet() {
  $("#net-status").textContent = navigator.onLine
    ? "Online · progress saved on this device"
    : "Offline · progress saved on this device";
}
addEventListener("online", setNet); addEventListener("offline", setNet);

// Tabs
function showView(view) {
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.view === view));
  for (const v of ["review", "browse", "grammar", "stats"])
    $(`#view-${v}`).hidden = v !== view;
  if (view === "stats") renderStats();
}
document.querySelectorAll(".tab").forEach((tab) =>
  tab.addEventListener("click", () => showView(tab.dataset.view)));

// Review — Make It Stick session: interleaved categories/countries, rotating
// retrieval formats, generation before reveal, confidence + elaboration.
// Grammar drills and country slang ride the same queue and SRS.
function startSession() {
  session = buildSession(ALL_CARDS, progress, Date.now(), 10, sessionOpts());
  nextCard();
}
function syncRateControls() {
  document.querySelectorAll(".tts-rate").forEach((sel) =>
    sel.value = String(settings.ttsRate));
  document.querySelectorAll(".tts-auto").forEach((box) =>
    box.checked = settings.autoAdvance);
  const el = $("#tts-effective");
  if (el) el.textContent = `Hearing level ${areaScores(profile).hearing}: ` +
    `mature cards spoken at ${rateLabel(currentRate())}` +
    (settings.autoAdvance ? " (auto-advance on; your setting is the floor)." : ".") +
    " Younger cards slower; never above native.";
}
async function updateSettings(patch) {
  settings = normalizeSettings({ ...settings, ...patch });
  syncRateControls();
  await saveSettings(settings);
  // Re-tag queued cards with new per-card rates without losing position.
  const hearing = areaScores(profile).hearing;
  for (const entry of session)
    entry.ttsRate = rateForCard(settings, hearing, entry.stage);
  if (current) $("#card-area").textContent =
    `${AREA_LABELS[current.area]} · ${current.stage} · 🔊 ${rateLabel(current.ttsRate)}`;
}
document.querySelectorAll(".tts-rate").forEach((sel) =>
  sel.addEventListener("change", () => updateSettings({ ttsRate: Number(sel.value) })));
document.querySelectorAll(".tts-auto").forEach((box) =>
  box.addEventListener("change", () => updateSettings({ autoAdvance: box.checked })));
$("#country-filter").addEventListener("change", (e) => {
  countryFilter = e.target.value;
  startSession();
});
function nextCard() {
  current = session[0] || null;
  $("#card").hidden = !current;
  $("#review-done").hidden = !!current;
  const comp = sessionComposition(session);
  $("#queue-info").textContent = current
    ? `${session.length} card(s) left (${comp.new} new · ${comp.due} due · ` +
      `${comp.stretch} mature stretch · ${comp.pure} pure / ${comp.aided} aided) · ` +
      `${countryFilter === "all" ? "all countries" : COUNTRY_LABELS[countryFilter] || "general"} · mixed on purpose`
    : "";
  if (!current) {
    const cal = calibrationSummary(progress);
    $("#calibration-summary").textContent = cal
      ? `Calibration over ${cal.n} rated recall(s): ${Math.round(cal.accuracy * 100)}% correct, ` +
        `average confidence ${cal.meanConf}/3 — ${cal.verdict}.`
      : "";
    return;
  }
  renderCard();
}
function renderCard() {
  const { card, format } = current;
  confidence = null; hintsUsed = 0;
  $("#hint-text").textContent = "";
  $("#btn-hint").disabled = false;
  document.querySelectorAll("[data-conf]").forEach((b) => b.classList.remove("active"));
  $("#attempt").value = "";
  $("#card-category").textContent = card.category;
  $("#card-country").textContent = COUNTRY_LABELS[card.country || "general"];
  $("#card-format").textContent = FORMAT_LABELS[format];
  $("#card-area").textContent =
    `${AREA_LABELS[current.area]} · ${current.stage} · 🔊 ${rateLabel(current.ttsRate)}`;
  $("#card-mode").textContent =
    `Mode ${current.modeOrder}/4: ${RESPONSE_MODES[current.modeOrder - 1].label}`;
  $("#card-support").textContent = SUPPORT_LABELS[current.support]
    + (current.stretch ? " · ⭐ mature stretch" : "");
  $("#btn-easier").disabled = stepFormat(format, -1) === format;
  $("#btn-harder").disabled = stepFormat(format, 1) === format;
  const optsEl = $("#select-options");
  optsEl.hidden = format !== "select";
  optsEl.innerHTML = format === "select"
    ? (current.options || selectOptions(card, session.map((e) => e.card),
        progress[card.id]))
        .map((o) => `<button data-option="${o.replace(/"/g, "&quot;")}">${o}</button>`).join("")
    : "";
  optsEl.querySelectorAll("[data-option]").forEach((b) =>
    b.addEventListener("click", () => {
      $("#attempt").value = b.dataset.option;
      optsEl.querySelectorAll("[data-option]").forEach((x) =>
        x.classList.toggle("active", x === b));
    }));
  $("#card-prompt-label").textContent = card.kind === "grammar"
    ? `Conjugate: ${card.prompt}`
    : {
      select: "What does this mean? Tap the answer.",
      "es-en": "What does this mean? (type it)",
      "en-es": "How do you say this in Spanish? (type it)",
      listen: "Tap Listen, then type what you heard.",
      "hear-mean": "Tap Listen, then type the English meaning — no transcript.",
      "read-speak": "Read it aloud in Spanish (mic check optional).",
      speak: "Say this in Spanish, out loud (mic check optional).",
      "hear-speak": "Tap Listen, then say it back in Spanish — no text to lean on.",
      "hear-en-write": "Tap Listen (English), then write it in Spanish.",
      "hear-en-speak": "Tap Listen (English), then say it in Spanish.",
      cloze: "Fill the blank — say the whole phrase.",
    }[format];
  $("#card-es").textContent =
    format === "select" || format === "es-en" || format === "read-speak" ? card.es :
    isAudioPrompt(format) ? "🎧" :
    format === "cloze" ? clozeFor(card).prompt :
    card.kind === "grammar" ? card.prompt : card.en;
  $("#card-pron").textContent = ["select", "es-en", "read-speak"].includes(format) ? card.pronunciation : "";
  $("#answer").hidden = true;
  $("#btn-reveal").hidden = false;
  $("#mic-result").textContent = recognitionAvailable()
    ? "" : "🎤 Speech recognition isn't available in this browser — listen and repeat aloud instead.";
  $("#btn-mic").disabled = !recognitionAvailable();
  $("#btn-tts").disabled = !ttsAvailable();
  if (isAudioPrompt(format)) speakPrompt();
}
function speakPrompt() {
  const meta = FORMAT_MATRIX[current.format];
  if (meta.promptLang === "en")
    speak(current.card.en.split("/")[0], "en-US", current.ttsRate);
  else speak(current.card.es, "es-ES", current.ttsRate);
}
// Manual mode override: step easier/harder than the auto-assigned format;
// the grade is then weighted by the mode actually used.
function overrideMode(direction) {
  if (!current) return;
  const format = stepFormat(current.format, direction);
  if (format === current.format) return;
  const meta = FORMAT_MATRIX[format];
  Object.assign(current, { format, area: meta.area,
    difficulty: meta.difficulty, mode: meta.mode, modeOrder: meta.modeOrder,
    promptChannel: meta.promptChannel, support: meta.support,
    generation: meta.support,
    options: format === "select"
      ? selectOptions(current.card, session.map((e) => e.card),
          progress[current.card.id]) : null });
  renderCard();
}
$("#btn-hint").addEventListener("click", () => {
  if (!current || hintsUsed >= MAX_HINT_LEVEL) return;
  hintsUsed += 1;
  const hint = hintFor(current.card, current.format, hintsUsed);
  $("#hint-text").textContent = hint
    ? `${hint.label}: ${hint.text}  (hint ${hintsUsed}/${MAX_HINT_LEVEL} — earns a little less)`
    : "";
  if (hintsUsed >= MAX_HINT_LEVEL) $("#btn-hint").disabled = true;
});
$("#btn-easier").addEventListener("click", () => overrideMode(-1));
$("#btn-harder").addEventListener("click", () => overrideMode(1));
document.querySelectorAll("[data-conf]").forEach((btn) =>
  btn.addEventListener("click", () => {
    confidence = Number(btn.dataset.conf);
    document.querySelectorAll("[data-conf]").forEach((b) =>
      b.classList.toggle("active", b === btn));
  }));
$("#btn-reveal").addEventListener("click", () => {
  if (!current) return;
  const { card, format } = current;
  let feedback;
  if (card.kind === "grammar" && !["es-en", "select", "hear-mean"].includes(format)) {
    const check = checkConjugation(card.verb, card.tense, card.person, $("#attempt").value);
    feedback = !check.attempted
      ? "No typed attempt — next time generate an answer first, even a guess. Effortful recall is the point."
      : check.correct ? "✅ Your attempt matched."
      : check.accentOnly ? `⚠️ Right form, wrong accent — it's “${check.answer}”. Accents change meaning (habla ≠ hablá).`
      : "❌ Not quite — compare below, then say the correct form aloud.";
  } else {
    const check = checkAttempt(format, card, $("#attempt").value);
    feedback = !check.attempted
      ? "No typed attempt — next time generate an answer first, even a guess. Effortful recall is the point."
      : check.correct ? "✅ Your attempt matched." : "❌ Not quite — compare below, then say the correct form aloud.";
  }
  $("#attempt-feedback").textContent = feedback;
  $("#card-answer-es").textContent = card.es;
  $("#card-en").textContent = card.kind === "grammar"
    ? `${card.en} · ${card.prompt}`
    : `${card.en} · ${card.pronunciation}`;
  $("#card-example").textContent = card.example;
  $("#card-note").textContent = card.note
    ? `${COUNTRY_LABELS[card.country || "general"]}: ${card.note}` : "";
  $("#elaboration-prompt").textContent =
    "Relate it: " + elaborationPrompt(progress[card.id]);
  $("#elaboration").value = progress[card.id]?.note || "";
  $("#answer").hidden = false; $("#btn-reveal").hidden = true;
});
$("#btn-tts").addEventListener("click", () => current && speakPrompt());
$("#btn-mic").addEventListener("click", async () => {
  if (!current) return;
  $("#mic-result").textContent = "🎤 Listening… say it in Spanish";
  try {
    const heard = await listenOnce("es-ES");
    const { score, verdict } = compareTranscript(current.card.es, heard);
    const label = { great: "✅ ¡Muy bien!", close: "👍 Close", "keep-trying": "💪 Keep trying", "no-match": "🔁 Try again" }[verdict];
    $("#mic-result").textContent = `${label} Heard: “${heard}” (${Math.round(score * 100)}% match)`;
  } catch (err) {
    $("#mic-result").textContent = err.message === "unsupported"
      ? "🎤 Speech recognition isn't available here — listen and repeat aloud."
      : "🎤 Didn't catch that — tap Say it and try again.";
  }
});
document.querySelectorAll("[data-grade]").forEach((btn) =>
  btn.addEventListener("click", async () => {
    if (!current) return;
    const { card, format } = current;
    const weight = effectiveGradeWeight(format, hintsUsed);
    const modeOpts = { format, hints: hintsUsed };
    let st = current.stretch
      ? applyStretchResult(progress[card.id], btn.dataset.grade, Date.now(), weight, modeOpts)
      : review(progress[card.id], btn.dataset.grade, Date.now(), weight, modeOpts);
    if (confidence) st = recordCalibration(st, confidence, btn.dataset.grade !== "again");
    const note = $("#elaboration").value.trim();
    if (note) st.note = note;
    progress[card.id] = st;
    profile = recordCardResult(profile, card, format, btn.dataset.grade);
    await Promise.all([saveProgress(progress), saveProfile(profile)]);
    session.shift();
    // Failed recall returns later this session (retrieval again, not rereading).
    if (btn.dataset.grade === "again" && !current.retried)
      session.splice(Math.min(4, session.length), 0,
        { ...current, retried: true, stretch: false, bucket: "due" });
    nextCard();
  }));

// Browse / search (vocab + slang + grammar drills)
const filter = $("#category-filter");
for (const c of [...CATEGORIES, "grammar"])
  filter.insertAdjacentHTML("beforeend", `<option value="${c}">${c}</option>`);
function renderBrowse() {
  const q = $("#search").value.toLowerCase().trim();
  const cat = filter.value;
  const hits = filterByCountry(ALL_CARDS, $("#browse-country").value).filter((c) =>
    (!cat || c.category === cat) &&
    (!q || c.es.toLowerCase().includes(q) || c.en.toLowerCase().includes(q)));
  $("#browse-count").textContent = `${hits.length} of ${ALL_CARDS.length} cards`;
  $("#deck-list").innerHTML = hits.map((c) => `
    <li><div><strong>${c.es}</strong> — ${c.en}
      <div class="meta">${c.category} · ${COUNTRY_LABELS[c.country || "general"]}${c.pronunciation ? " · " + c.pronunciation : ""} · ${c.example}${c.note ? `<br>${c.note}` : ""}</div></div>
      <button data-say="${c.id}" aria-label="Listen to ${c.es}">🔊</button></li>`).join("");
  document.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () =>
    speak(byId[b.dataset.say].es, "es-ES", currentRate())));
}
$("#search").addEventListener("input", renderBrowse);
filter.addEventListener("change", renderBrowse);
$("#browse-country").addEventListener("change", renderBrowse);

// Grammar reference
$("#address-notes").textContent = ADDRESS_NOTES;
$("#tense-notes").innerHTML = TENSES.map((t) =>
  `<p><strong>${TENSE_LABELS[t]}.</strong> ${TENSE_NOTES[t]}</p>`).join("");
const verbSelect = $("#grammar-verb");
for (const v of VERB_LIST)
  verbSelect.insertAdjacentHTML("beforeend", `<option value="${v}">${v}</option>`);
function renderGrammar() {
  const verb = verbSelect.value;
  $("#grammar-tables").innerHTML = TENSES.map((tense) => `
    <h3>${verb} — ${TENSE_LABELS[tense]}</h3>
    <table class="conj">${paradigm(verb, tense).map(({ person, form }) =>
      `<tr><th>${PERSON_LABELS[person]}</th><td>${form}</td></tr>`).join("")}
    </table>`).join("");
}
verbSelect.addEventListener("change", renderGrammar);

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
    ? "No placement yet — run the ~20-item calibrator to set your levels."
    : needsRecalibration(profile)
      ? "It's been 3+ weeks since placement — scores have decayed; re-running the calibrator re-anchors them."
      : `Placement ${new Date(profile.calibratedAt).toLocaleDateString()}. Weakest: ${DOMAIN_LABELS[rows[0].domain]} (${rows[0].score}).`;
  renderLessons();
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
    + `<p class="muted">${lessons.length} daily lessons planned (${lessons[0].date} → ${lessons[lessons.length - 1].date}); showing the next 7.</p>`;
  document.querySelectorAll("[data-lesson]").forEach((b) =>
    b.addEventListener("click", () => {
      const lesson = lessons[Number(b.dataset.lesson)];
      countryFilter = lesson.country;
      $("#country-filter").value = lesson.country;
      session = assignFormats(
        interleave(lesson.cardIds.map((id) => byId[id]).filter(Boolean)),
        progress, sessionOpts());
      showView("review");
      nextCard();
    }));
}

$("#btn-export").addEventListener("click", () => {
  const blob = new Blob([exportJSON(progress, profile, settings)], { type: "application/json" });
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
    if (backup.settings) settings = normalizeSettings(backup.settings);
    syncRateControls();
    await Promise.all([saveProgress(progress), saveProfile(profile), saveSettings(settings)]);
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
  settings = normalizeSettings(savedSettings);
  syncRateControls();
  setNet(); renderBrowse(); renderGrammar(); startSession();
  if (needsRecalibration(profile))
    $("#queue-info").textContent += " · Tip: run the placement in Profile to set your levels.";
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();

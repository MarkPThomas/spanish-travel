import React, { useMemo, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { SEED_DECK } from "../core/deck";
import { buildSession, checkAttempt, clozeFor, hintFor, recordCalibration,
  sessionComposition, elaborationPrompt, type SessionEntry } from "../core/learn";
import { FORMAT_LABELS, effectiveGradeWeight, isAudioPrompt, isSpeakingResponse } from "../core/modality";
import { review, applyStretchResult } from "../core/srs";
import { recordCardResult, areaScores } from "../core/profile";
import { ttsLocale } from "../core/dialect";
import { clampRate, rateLabel } from "../core/speechText";
import type { Grade } from "../core/types";
import type { AppState } from "../state";
import { speak } from "../speech/tts";
import { listenOnce } from "../speech/recognition";
import { ui, colors } from "../theme";
import { Btn, DialectChips } from "../components";

export default function ReviewScreen({ state }: { state: AppState }) {
  const [session, setSession] = useState<SessionEntry[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [attempt, setAttempt] = useState("");
  const [confidence, setConfidence] = useState(2);
  const [revealed, setRevealed] = useState(false);
  const [hints, setHints] = useState(0);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(0);
  const comp = useMemo(() => session ? sessionComposition(session) : null, [session]);
  const entry = session?.[idx];

  const start = () => {
    const s = buildSession(SEED_DECK, state.progress, Date.now(), 10, {
      settings: state.settings, dialect: state.settings.dialect,
      areaScores: areaScores(state.profile), sessionSize: 20 });
    setSession(s); setIdx(0); setDone(0); resetCard();
  };
  const resetCard = () => { setAttempt(""); setConfidence(2); setRevealed(false);
    setHints(0); setNote(""); };
  if (!session) return <ScrollView style={ui.screen} contentContainerStyle={ui.screenContent}>
    <Text style={ui.h1}>Review</Text>
    <Text style={ui.muted}>Interleaved session: due cards, ~30% new, mature
      stretch cards at harder modes. Generate the answer first, rate your
      confidence, then submit and grade honestly.</Text>
    <View style={{ marginTop: 16 }}><Btn label="Start session (20 cards)" onPress={start} /></View>
  </ScrollView>;
  if (!entry) return <ScrollView style={ui.screen} contentContainerStyle={ui.screenContent}>
    <Text style={ui.h1}>Session done</Text>
    <Text style={ui.muted}>{done} cards graded. Progress saved offline ({state.backend}).</Text>
    <View style={{ marginTop: 16 }}><Btn label="Another session" onPress={start} /></View>
  </ScrollView>;

  const card = entry.promptCard;
  const audio = isAudioPrompt(entry.format);
  const speaking = isSpeakingResponse(entry.format);
  const englishPrompt = entry.promptChannel.endsWith("-en");
  const promptText = entry.format === "cloze" ? clozeFor(card).prompt
    : englishPrompt ? card.en : card.es;
  const speakPrompt = (rate = state.settings.ttsRate) =>
    speak(englishPrompt ? card.en : card.es,
      { language: englishPrompt ? "en-US" : ttsLocale(state.settings.dialect), rate });
  const check = checkAttempt(entry.format, card, attempt);
  const hint = hints > 0 ? hintFor(card, entry.format, hints) : null;

  const grade = (g: Grade) => {
    const weight = effectiveGradeWeight(entry.format, hints);
    const opts = { format: entry.format, hints };
    let next = entry.stretch
      ? applyStretchResult(state.progress[card.id], g, Date.now(), weight, opts)
      : review(state.progress[card.id], g, Date.now(), weight, opts);
    next = recordCalibration(next, confidence, g !== "again");
    const profile = recordCardResult(state.profile, entry.card, entry.format, g);
    state.applyReview(card.id, next, profile);
    setDone(done + 1); setIdx(idx + 1); resetCard();
  };
  const tryListen = async () => { const r = await listenOnce(ttsLocale(state.settings.dialect));
    setNote(r.reason); };
  const bumpRate = (d: number) => {
    // Manual speed wins exactly and replays immediately. Previously this
    // only changed the stored ceiling while playback kept entry.ttsRate,
    // so Rate −/+ appeared to do nothing on the current card.
    const ttsRate = clampRate(state.settings.ttsRate + d);
    state.updateSettings({ ...state.settings, ttsRate, autoAdvance: false });
    speakPrompt(ttsRate);
  };

  return <ScrollView style={ui.screen} contentContainerStyle={ui.screenContent} keyboardShouldPersistTaps="handled">
    <Text style={ui.muted}>{idx + 1} / {session.length} · {entry.bucket} · {entry.stage} ·
      tier {entry.difficulty} · {entry.support}
      {comp ? ` · session: ${comp.due} due / ${comp.new} new / ${comp.stretch} stretch` : ""}</Text>
    <Text style={[ui.muted, { marginBottom: 10 }]}>{FORMAT_LABELS[entry.format]}</Text>
    <View style={ui.card}>
      {audio
        ? <><Text style={ui.prompt}>🔊 Listen</Text>
            <Text style={ui.muted}>No text — hear it, then {speaking ? "say it" : "type it"}.</Text></>
        : <Text style={ui.prompt}>{promptText}</Text>}
      {entry.dialect.target === "regional" && !revealed
        ? <Text style={ui.muted}>Target: {entry.dialect.targetCountry} local form
            (standard shown after reveal)</Text> : null}
      <View style={[ui.row, { marginTop: 12 }]}>
        <Btn label={`▶ Hear prompt (${rateLabel(state.settings.ttsRate)})`} onPress={speakPrompt} />
        <Btn label="Rate −" onPress={() => bumpRate(-0.05)} />
        <Btn label="Rate +" onPress={() => bumpRate(0.05)} />
      </View>
      <Text style={ui.muted}>Speech speed {rateLabel(state.settings.ttsRate)} — Rate −/+
        changes it and replays this prompt at the new speed.</Text>
    </View>

    {!revealed && entry.options ? <View style={{ gap: 8 }}>
      <Text style={ui.muted}>Choose an answer, then tap Submit answer below.</Text>
      {entry.options.map((o) => <Btn key={o} label={o} on={attempt === o}
        onPress={() => setAttempt(o)} />)}
    </View> : null}
    {!revealed && !entry.options ? <>
      <Text style={ui.muted}>{speaking
        ? "Say it aloud first, then type what you said to check it."
        : "Type your answer from memory (accents optional)."}</Text>
      <TextInput style={ui.input} value={attempt} onChangeText={setAttempt}
        placeholder={englishPrompt || speaking ? "Tu respuesta…" : "Your answer…"}
        placeholderTextColor={colors.muted} autoCapitalize="none" autoCorrect={false}
        returnKeyType="done" onSubmitEditing={() => setRevealed(true)} />
      {speaking ? <Btn label="🎙 Check my speech" onPress={tryListen} /> : null}
      {note ? <Text style={[ui.muted, { marginTop: 8 }]}>{note}</Text> : null}
    </> : null}

    {!revealed ? <>
      <Text style={ui.h2}>Confidence</Text>
      <View style={ui.row}>
        {[["1 · guessing", 1], ["2 · fairly sure", 2], ["3 · certain", 3]].map(([l, v]) =>
          <Btn key={v} label={l as string} on={confidence === v}
            onPress={() => setConfidence(v as number)} />)}
      </View>
      {hint ? <Text style={[ui.muted, { marginTop: 10 }]}>Hint {hint.level} ({hint.label}): {hint.text}</Text> : null}
      <View style={[ui.row, { marginTop: 14 }]}>
        {hints < 3 ? <Btn label="Hint" onPress={() => setHints(hints + 1)} /> : null}
        <Btn label="Submit answer" on onPress={() => setRevealed(true)} />
      </View>
    </> : <View style={ui.card}>
      <Text style={{ color: check.attempted ? (check.correct ? colors.good : colors.bad)
        : colors.muted, fontWeight: "700", marginBottom: 6 }}>
        {check.attempted ? (check.correct ? "✓ That matches" : `✗ You wrote: ${attempt}`)
          : "No attempt typed — grade on what you generated aloud/in your head."}</Text>
      <Text style={ui.answer}>{card.es}</Text>
      <Text style={ui.muted}>{card.pronunciation} · {card.en}</Text>
      <Text style={[ui.muted, { marginTop: 6 }]}>{card.example}</Text>
      {entry.card.standard !== card.es
        ? <Text style={ui.muted}>Standard: {entry.card.standard}</Text> : null}
      <DialectChips chips={entry.dialect.chips} />
      <Text style={[ui.muted, { marginTop: 8 }]}>{elaborationPrompt(state.progress[card.id])}</Text>
      <View style={[ui.row, { marginTop: 12 }]}>
        <Btn label="▶ Hear answer" onPress={() => speak(card.es,
          { language: ttsLocale(state.settings.dialect), rate: state.settings.ttsRate })} />
      </View>
      <Text style={ui.h2}>How did you do? Tap one to continue.</Text>
      <View style={ui.row}>
        <Btn label="Again" onPress={() => grade("again")} />
        <Btn label="Hard" onPress={() => grade("hard")} />
        <Btn label="Good" on onPress={() => grade("good")} />
        <Btn label="Easy" onPress={() => grade("easy")} />
      </View>
    </View>}
  </ScrollView>;
}

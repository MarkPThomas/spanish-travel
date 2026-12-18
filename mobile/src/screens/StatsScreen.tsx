import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SEED_DECK } from "../core/deck";
import { stats } from "../core/srs";
import { profileSummary, areaSummary } from "../core/profile";
import { calibrationSummary } from "../core/learn";
import { dialectSummary } from "../core/dialect";
import type { AppState } from "../state";
import { ui, colors } from "../theme";
function Bar({ score }: { score: number }) {
  return <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.chip,
    marginVertical: 4 }}>
    <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.accent,
      width: `${Math.min(100, Math.max(0, score))}%` }} /></View>;
}
export default function StatsScreen({ state }: { state: AppState }) {
  const s = stats(SEED_DECK, state.progress);
  const cal = calibrationSummary(state.progress);
  return <ScrollView style={ui.screen} contentContainerStyle={ui.screenContent}>
    <Text style={ui.h1}>Stats</Text>
    <Text style={ui.muted}>{dialectSummary(state.settings.dialect)}</Text>
    <View style={[ui.card, { marginTop: 12 }]}>
      <Text style={ui.muted}>Deck {s.total} · due {s.due} · new {s.new} ·
        learning {s.learning} · mastered (21d+) {s.mastered} · total reviews {s.reviews}</Text>
      <Text style={ui.muted}>Stages: new {s.stages.new} · young {s.stages.young} ·
        learning {s.stages.learning} · mature {s.stages.mature}</Text>
      {cal ? <Text style={ui.muted}>Calibration: {cal.n} rated, mean confidence
        {cal.meanConf}/3, accuracy {Math.round(cal.accuracy * 100)}% — {cal.verdict}.</Text>
        : <Text style={ui.muted}>No confidence ratings yet — they appear after reviews.</Text>}
    </View>
    <Text style={ui.h2}>Modality areas</Text>
    {areaSummary(state.profile).map((a) => <View key={a.area} style={ui.card}>
      <Text style={{ color: colors.text, fontWeight: "700" }}>{a.label}: {a.score}
        {" "}({a.band})</Text><Bar score={a.score} />
      <Text style={ui.muted}>{a.evidence} graded reps
        {a.daysSinceUse != null ? ` · last used ${a.daysSinceUse}d ago (decays when unused)` : ""}</Text>
    </View>)}
    <Text style={ui.h2}>Domains, weakest first</Text>
    <Text style={ui.muted}>Scores decay toward a retained floor when unused
      (vocab half-life 45d, grammar 60d, listening/speaking 30d). A study
      guide, not a CEFR certification.</Text>
    {profileSummary(state.profile).map((d) => <View key={d.domain} style={ui.card}>
      <Text style={{ color: colors.text, fontWeight: "700" }}>{d.domain}: {d.score}
        {" "}({d.band})</Text><Bar score={d.score} />
      <Text style={ui.muted}>{d.evidence} graded reps
        {d.daysSinceUse != null ? ` · last used ${d.daysSinceUse}d ago` : " · not practiced yet"}</Text>
    </View>)}
  </ScrollView>;
}

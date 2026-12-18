import React, { useMemo, useState } from "react";
import { FlatList, Text, TextInput, View } from "react-native";
import { SEED_DECK, CATEGORIES } from "../core/deck";
import { presentationFor, COUNTRY_LABELS } from "../core/dialect";
import { stageFor } from "../core/srs";
import { ttsLocale } from "../core/dialect";
import type { AppState } from "../state";
import { speak } from "../speech/tts";
import { ui, colors } from "../theme";
import { Btn, DialectChips } from "../components";
const FILTERS = ["all", "general", "EC", "CL", "AR", ...CATEGORIES];
export default function BrowseScreen({ state }: { state: AppState }) {
  const [q, setQ] = useState(""); const [filter, setFilter] = useState("all");
  const cards = useMemo(() => SEED_DECK.filter((c) =>
    (filter === "all" || c.country === filter || c.category === filter) &&
    (!q || `${c.es} ${c.en} ${c.standard}`.toLowerCase().includes(q.toLowerCase()))),
    [q, filter]);
  return <View style={ui.screen}>
    <Text style={ui.h1}>Browse deck</Text>
    <Text style={ui.muted}>{cards.length} of {SEED_DECK.length} seed cards
      (standard base + EC/CL/AR variants).</Text>
    <TextInput style={ui.input} value={q} onChangeText={setQ} placeholder="Search Spanish or English…"
      placeholderTextColor={colors.muted} autoCapitalize="none" />
    <View style={[ui.row, { marginBottom: 10 }]}>
      {FILTERS.map((f) => <Btn key={f} label={COUNTRY_LABELS[f] || f} on={filter === f}
        onPress={() => setFilter(f)} />)}
    </View>
    <FlatList contentContainerStyle={ui.screenContent} data={cards} keyExtractor={(c) => c.id} renderItem={({ item: c }) => {
      const pres = presentationFor(c, state.settings.dialect, state.progress[c.id]);
      return <View style={ui.card}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}>{c.es}</Text>
        <Text style={ui.muted}>{c.pronunciation} · {c.en} · {c.category} ·
          {COUNTRY_LABELS[c.country]} · {stageFor(state.progress[c.id])}</Text>
        {c.standard !== c.es ? <Text style={ui.muted}>Standard: {c.standard}</Text> : null}
        <Text style={ui.muted}>{c.example}</Text>
        {c.note ? <Text style={ui.muted}>{c.note}</Text> : null}
        <DialectChips chips={pres.chips} />
        <View style={{ marginTop: 10 }}><Btn label="▶ Hear it" onPress={() =>
          speak(c.es, { language: ttsLocale(state.settings.dialect),
            rate: state.settings.ttsRate })} /></View>
      </View>;
    }} />
  </View>;
}

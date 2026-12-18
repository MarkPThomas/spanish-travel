import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { FOCUS_COUNTRIES, FOCUS_LABELS, MIX_PRESETS, addressGuidance,
  dialectSummary } from "../core/dialect";
import { clampRate, rateLabel } from "../core/speechText";
import type { AppState } from "../state";
import { ui } from "../theme";
import { speak } from "../speech/tts";
import { ttsLocale } from "../core/dialect";
import { Btn, Stepper } from "../components";
export default function SettingsScreen({ state }: { state: AppState }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const d = state.settings.dialect;
  const setDialect = (patch: Partial<typeof d>) =>
    state.updateSettings({ ...state.settings, dialect: { ...d, ...patch } });
  return <ScrollView style={ui.screen} contentContainerStyle={ui.screenContent}>
    <Text style={ui.h1}>Settings</Text>
    <Text style={ui.muted}>{dialectSummary(d)}</Text>
    <Text style={ui.h2}>Focus country</Text>
    <View style={ui.row}>{FOCUS_COUNTRIES.map((f) =>
      <Btn key={f} label={FOCUS_LABELS[f]} on={d.focusCountry === f}
        onPress={() => setDialect({ focusCountry: f })} />)}</View>
    <Text style={[ui.muted, { marginTop: 8 }]}>{addressGuidance(d)}</Text>
    <Text style={ui.h2}>Regional mixture</Text>
    <Text style={ui.muted}>Share of reps drilling the local form instead of the
      standard; the other form is always shown for contrast.</Text>
    <Stepper label="Local-form share" value={d.regionalShare} min={0} max={0.8} step={0.05}
      format={(v) => `${Math.round(v * 100)}%`}
      onChange={(v) => setDialect({ regionalShare: v })} />
    <View style={ui.row}>{MIX_PRESETS.map((p) =>
      <Btn key={p.id} label={`${p.label} ${Math.round(p.share * 100)}%`}
        on={Math.abs(d.regionalShare - p.share) < 0.001}
        onPress={() => setDialect({ regionalShare: p.share })} />)}</View>
    <Text style={ui.h2}>Variant display</Text>
    <View style={ui.row}>{(["inline", "separate", "hidden"] as const).map((v) =>
      <Btn key={v} label={v} on={d.variantDisplay === v}
        onPress={() => setDialect({ variantDisplay: v })} />)}</View>
    <Text style={ui.h2}>Speech</Text>
    <Stepper label="Speech speed" value={state.settings.ttsRate} min={0.6} max={1}
      step={0.05} format={rateLabel}
      onChange={(v) => {
        const ttsRate = clampRate(v);
        state.updateSettings({ ...state.settings, ttsRate, autoAdvance: false });
        speak("Así suena esta velocidad.",
          { language: ttsLocale(state.settings.dialect), rate: ttsRate });
      }} />
    <Text style={ui.muted}>0.60× slow practice to 1.00× native — never above native.
      Changing speed plays a sample at exactly that speed.</Text>
    <View style={[ui.row, { marginTop: 10 }]}>
      <Btn label={`Auto-advance with hearing: ${state.settings.autoAdvance ? "on" : "off"}`}
        on={state.settings.autoAdvance}
        onPress={() => state.updateSettings({ ...state.settings,
          autoAdvance: !state.settings.autoAdvance })} />
    </View>
    <Text style={[ui.muted, { marginTop: 10 }]}>Speech recognition: not bundled in this
      scaffold — it needs the expo-speech-recognition module in an EAS dev build
      (see README). Speaking drills fall back to say-aloud + type-to-check.</Text>
    <Text style={ui.h2}>Data</Text>
    <Text style={ui.muted}>Progress storage: {state.backend === "sqlite"
      ? "SQLite on this device (offline)" : "in-memory only this session — SQLite unavailable"}.</Text>
    <View style={{ marginTop: 12 }}>
      {confirmReset
        ? <View style={ui.row}><Btn label="Yes, erase all progress" on
              onPress={() => { state.resetAll(); setConfirmReset(false); }} />
            <Btn label="Keep it" onPress={() => setConfirmReset(false)} /></View>
        : <Btn label="Reset progress…" onPress={() => setConfirmReset(true)} />}
    </View>
  </ScrollView>;
}

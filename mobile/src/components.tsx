import React from "react";
import { Pressable, Text, View } from "react-native";
import { ui } from "./theme";
import type { Chip } from "./core/dialect";
export function Btn({ label, onPress, on }: { label: string; onPress: () => void; on?: boolean }) {
  return <Pressable style={[ui.btn, on && ui.btnOn]} onPress={onPress} accessibilityRole="button">
    <Text style={on ? ui.btnTextOn : ui.btnText}>{label}</Text></Pressable>;
}
export function DialectChips({ chips }: { chips: Chip[] }) {
  if (!chips.length) return null;
  return <View style={[ui.row, { marginTop: 8 }]}>
    {chips.map((c) => <View key={c.country + c.form} style={ui.chip}
      accessibilityLabel={`${c.countryLabel} variant: ${c.form}. ${c.note}`}>
      <Text style={ui.chipText}>{c.country} · {c.form}{c.isTarget ? " ★" : ""}
        {c.note ? ` — ${c.note}` : ""}</Text></View>)}
  </View>;
}
export function Stepper({ label, value, onChange, min, max, step, format }:
  { label: string; value: number; onChange: (v: number) => void;
    min: number; max: number; step: number; format: (v: number) => string }) {
  const clamp = (v: number) => Math.round(Math.min(max, Math.max(min, v)) * 1000) / 1000;
  return <View style={[ui.row, { marginVertical: 6 }]}>
    <Text style={[ui.muted, { flex: 1 }]}>{label}: {format(value)}</Text>
    <Btn label="−" onPress={() => onChange(clamp(value - step))} />
    <Btn label="+" onPress={() => onChange(clamp(value + step))} />
  </View>;
}

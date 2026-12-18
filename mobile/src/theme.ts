import { StyleSheet } from "react-native";
export const colors = { bg: "#101418", card: "#1b2129", border: "#2c3644",
  text: "#eef2f6", muted: "#9fb0c0", accent: "#ffb454", good: "#5fd68b",
  bad: "#ff7a7a", chip: "#26303d" };
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  // Scrollable content gets generous bottom clearance so the sticky tab
  // footer never covers the last controls; they can scroll fully above it.
  screenContent: { paddingBottom: 112 },
  h1: { color: colors.text, fontSize: 24, fontWeight: "700", marginBottom: 4 },
  h2: { color: colors.text, fontSize: 17, fontWeight: "700", marginTop: 18, marginBottom: 8 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1,
    borderRadius: 14, padding: 16, marginBottom: 12 },
  prompt: { color: colors.text, fontSize: 28, fontWeight: "700", lineHeight: 36 },
  answer: { color: colors.accent, fontSize: 26, fontWeight: "700", lineHeight: 34 },
  input: { backgroundColor: colors.bg, borderColor: colors.border, borderWidth: 1,
    borderRadius: 10, color: colors.text, fontSize: 18, padding: 12, marginVertical: 10 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  btn: { backgroundColor: colors.chip, borderColor: colors.border, borderWidth: 1,
    borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14 },
  btnOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  btnText: { color: colors.text, fontSize: 15, fontWeight: "600" },
  btnTextOn: { color: "#1a1206", fontSize: 15, fontWeight: "700" },
  chip: { backgroundColor: colors.chip, borderRadius: 999, paddingVertical: 5,
    paddingHorizontal: 10, borderColor: colors.border, borderWidth: 1 },
  chipText: { color: colors.text, fontSize: 13 },
});

import React, { useMemo, useState } from "react";
import { Image, ScrollView, Text, TextInput, View } from "react-native";
import { SEED_DECK } from "../core/deck";
import { pickScreenshotAndOcr, photographAndOcr } from "../ocr";
import { ui, colors } from "../theme";
import { Btn } from "../components";

// Read tab (native): screenshot/photo OCR with ML Kit, then tap words
// for deck glosses. The PWA twin is ocr.js (TextDetector/Tesseract).
const norm = (w: string) => w.toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-zñü]/g, "");
const GLOSS = new Map(SEED_DECK.map((c) => [norm(c.es.replace(/^(el|la|los|las|un|una) /, "")), c]));

export default function ReadScreen() {
  const [uri, setUri] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState(
    "Pick a screenshot (e.g. an Instagram caption) — OCR runs on this device.");
  const [selected, setSelected] = useState<string | null>(null);
  const words = useMemo(() => text.split(/(\s+)/).filter(Boolean), [text]);
  const card = selected ? GLOSS.get(norm(selected)) : undefined;

  const run = async (fn: typeof pickScreenshotAndOcr) => {
    setStatus("Reading the image on this device…");
    try {
      const r = await fn();
      if (!r) { setStatus("Cancelled."); return; }
      setUri(r.uri); setText(r.text); setSelected(null);
      setStatus(r.text
        ? "OCR done — fix any errors, then tap words."
        : "No text found — try a tighter crop around the Spanish.");
    } catch (e) {
      setStatus(`OCR failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return <ScrollView style={ui.screen} contentContainerStyle={ui.screenContent}>
    <Text style={ui.h1}>Read a screenshot</Text>
    <Text style={ui.muted}>{status}</Text>
    <View style={[ui.row, { marginVertical: 10 }]}>
      <Btn label="📷 Pick screenshot" onPress={() => run(pickScreenshotAndOcr)} />
      <Btn label="📸 Photograph text" onPress={() => run(photographAndOcr)} />
    </View>
    {uri ? <Image source={{ uri }} resizeMode="contain"
      style={{ width: "100%", height: 220, borderRadius: 12, marginBottom: 10 }} /> : null}
    <TextInput style={[ui.input, { minHeight: 90, textAlignVertical: "top" }]}
      value={text} onChangeText={setText} multiline
      placeholder="El texto en español aparecerá aquí…"
      placeholderTextColor={colors.muted} />
    <View style={[ui.row, { marginTop: 6 }]}>
      {words.map((w, i) => /^\s+$/.test(w)
        ? <Text key={i}> </Text>
        : <Text key={i} onPress={() => setSelected(w)}
            style={{ color: GLOSS.has(norm(w)) ? colors.accent : colors.text,
              fontSize: 19, lineHeight: 28,
              fontWeight: selected === w ? "800" : "400" }}>{w}</Text>)}
    </View>
    {selected ? <View style={[ui.card, { marginTop: 12 }]}>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}>
        {selected}</Text>
      <Text style={ui.muted}>{card
        ? `${card.es} — ${card.en} · ${card.category}` +
          (card.example ? `\n${card.example}` : "")
        : "Not in the deck yet — say it aloud in the sentence."}</Text>
    </View> : null}
  </ScrollView>;
}

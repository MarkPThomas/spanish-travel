import React, { useCallback, useState } from "react";
import { Pressable, SafeAreaView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import ReviewScreen from "./src/screens/ReviewScreen";
import BrowseScreen from "./src/screens/BrowseScreen";
import ReadScreen from "./src/screens/ReadScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import StatsScreen from "./src/screens/StatsScreen";
import { loadProgress, loadProfile, loadSettings, resetProgress,
  saveCardState, saveProfile, saveSettings, storageBackend } from "./src/storage/db";
import { emptyProfile } from "./src/core/profile";
import type { AppState } from "./src/state";
import { colors } from "./src/theme";

const TABS = ["Review", "Read", "Browse", "Stats", "Settings"] as const;
export default function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Review");
  const [progress, setProgress] = useState(loadProgress);
  const [settings, setSettings] = useState(loadSettings);
  const [profile, setProfile] = useState(loadProfile);
  const state: AppState = {
    progress, settings, profile, backend: storageBackend(),
    updateSettings: useCallback((s) => { setSettings(s); saveSettings(s); }, []),
    applyReview: useCallback((cardId, cardState, nextProfile) => {
      setProgress((p) => ({ ...p, [cardId]: cardState }));
      setProfile(nextProfile);
      saveCardState(cardId, cardState); saveProfile(nextProfile);
    }, []),
    resetAll: useCallback(() => { resetProgress(); setProgress({});
      setProfile(emptyProfile()); }, []),
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
    <StatusBar style="light" />
    <View style={{ flex: 1 }}>
      {tab === "Review" && <ReviewScreen state={state} />}
      {tab === "Read" && <ReadScreen />}
      {tab === "Browse" && <BrowseScreen state={state} />}
      {tab === "Stats" && <StatsScreen state={state} />}
      {tab === "Settings" && <SettingsScreen state={state} />}
    </View>
    <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.border,
      backgroundColor: colors.card, paddingBottom: 8 }}>
      {TABS.map((t) => <Pressable key={t} onPress={() => setTab(t)}
        accessibilityRole="tab" accessibilityState={{ selected: tab === t }}
        style={{ flex: 1, minHeight: 52, paddingVertical: 14, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: tab === t ? colors.accent : colors.muted,
          fontWeight: tab === t ? "700" : "500", fontSize: 15 }}>{t}</Text>
      </Pressable>)}
    </View>
  </SafeAreaView>;
}

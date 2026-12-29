// Spanish Travel — the phone app IS the browser PWA (exact bundled
// product in one full-screen WebView, no divergent native shell).
// Follows system theme everywhere (Mark, Dec 28).
import React from 'react';
import { SafeAreaView, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Pwa from './src/screens/Pwa.tsx';
export default function App() {
  const dark = useColorScheme() === 'dark';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: dark ? '#141816' : '#f7f5ef' }}>
      <StatusBar style="auto" />
      <Pwa />
    </SafeAreaView>
  );
}

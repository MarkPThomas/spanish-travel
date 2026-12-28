// Spanish Travel — the phone app IS the browser PWA (exact bundled
// product in one full-screen WebView, no divergent native shell).
import React from 'react';
import { SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Pwa from './src/screens/Pwa.tsx';
export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#101418' }}>
      <StatusBar style="light" />
      <Pwa />
    </SafeAreaView>
  );
}

// Speech recognition: honest stub, NOT a fake recognizer.
//
// Choice (see README): `expo-speech-recognition` (community module by
// jamsch) — config plugin wrapping Android SpeechRecognizer / iOS
// SFSpeechRecognizer, on-device where the OS supports it. It contains
// native code, so it needs an EAS development build; it cannot run in
// Expo Go, and this scaffold does not bundle it yet. Until it is added
// (install + plugin entry in app.json + dev build), listenOnce() reports
// unavailable and the UI falls back to: say it aloud, type what you said,
// self-grade. RECORD_AUDIO is already declared so the dev build is ready.
export interface RecognitionResult {
  status: "unavailable"; reason: string; transcript: null;
}
export const RECOGNITION_MODULE = "expo-speech-recognition";
export const recognitionAvailable = (): boolean => false;
export async function listenOnce(_language = "es-ES"): Promise<RecognitionResult> {
  return { status: "unavailable", transcript: null,
    reason: "Speech recognition needs the expo-speech-recognition module in an EAS dev build (not Expo Go). Say it aloud, then type what you said to check it." };
}

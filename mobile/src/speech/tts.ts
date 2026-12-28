// Native expo-speech removed Dec 28, 2026: the phone app is the exact
// PWA in a WebView (App.tsx), whose TTS is speech.js. Stub keeps the
// old native screens' API compiling if revived.
export function speak(_text: string, _opts: { language?: string; rate?: number } = {}): void {}
export const stopSpeaking = (): void => {};
export async function spanishVoices(): Promise<{ language?: string }[]> { return []; }

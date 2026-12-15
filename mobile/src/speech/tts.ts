// TTS adapter over expo-speech. Rate is always clamped 0.60-1.00 (native cap).
import * as Speech from "expo-speech";
import { clampRate } from "../core/speechText";
export function speak(text: string, opts: { language?: string; rate?: number } = {}): void {
  Speech.stop();
  Speech.speak(text, { language: opts.language || "es-ES", rate: clampRate(opts.rate ?? 0.75) });
}
export const stopSpeaking = (): void => { Speech.stop(); };
export async function spanishVoices(): Promise<Speech.Voice[]> {
  try { return (await Speech.getAvailableVoicesAsync())
    .filter((v) => v.language?.toLowerCase().startsWith("es")); }
  catch { return []; }
}

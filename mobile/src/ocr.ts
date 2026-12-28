// Native screenshot OCR: Google ML Kit text recognition (Latin script
// covers Spanish) via the Infinite Red Expo module, images from
// expo-image-picker. Fully on-device, works offline, no paste needed
// for unselectable text (Instagram captions). Requires a development/
// EAS build — ML Kit native code is not in Expo Go. SDK 53 pairs with
// @infinitered/react-native-mlkit-text-recognition ^5.0.1 (no 4.x published).
import * as ImagePicker from "expo-image-picker";
import { recognizeText } from "@infinitered/react-native-mlkit-text-recognition";

export type OcrResult = { uri: string; text: string; lines: string[] };

async function recognize(uri: string): Promise<OcrResult> {
  const result = await recognizeText(uri);
  const lines = (result.blocks || [])
    .flatMap((b) => (b.lines || []).map((l) => l.text))
    .map((l) => l.trim())
    .filter(Boolean);
  return { uri, text: (result.text || lines.join("\n")).trim(), lines };
}

// Pick a screenshot/photo from the library and OCR it. Null = cancelled.
export async function pickScreenshotAndOcr(): Promise<OcrResult | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error("Photo access was not granted.");
  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"], quality: 1,
  });
  if (picked.canceled || !picked.assets?.[0]?.uri) return null;
  return recognize(picked.assets[0].uri);
}

// Photograph Spanish text (sign, menu, page) and OCR it.
export async function photographAndOcr(): Promise<OcrResult | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) throw new Error("Camera access was not granted.");
  const shot = await ImagePicker.launchCameraAsync({ quality: 1 });
  if (shot.canceled || !shot.assets?.[0]?.uri) return null;
  return recognize(shot.assets[0].uri);
}

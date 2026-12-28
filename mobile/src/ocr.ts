// Native ML Kit OCR removed Dec 28, 2026: the phone app is the exact
// PWA in a WebView (App.tsx), whose OCR is ocr.js (TextDetector/
// Tesseract). The unused native module broke the EAS Gradle build.
// Stub keeps the old ReadScreen API compiling if revived.
export type OcrResult = { uri: string; text: string; lines: string[] };
export async function pickScreenshotAndOcr(): Promise<OcrResult | null> {
  throw new Error("Native OCR is not in this build; use OCR inside the app.");
}
export async function photographAndOcr(): Promise<OcrResult | null> {
  throw new Error("Native OCR is not in this build; use OCR inside the app.");
}

import type { AppSettings, CardState, Progress } from "./core/types";
import type { Profile } from "./core/profile";
export interface AppState {
  progress: Progress; settings: AppSettings; profile: Profile; backend: string;
  updateSettings: (s: AppSettings) => void;
  applyReview: (cardId: string, state: CardState, profile: Profile) => void;
  resetAll: () => void;
}

import { isTauri } from "@tauri-apps/api/core";

/**
 * True when the app runs inside the Tauri shell (the Android, iOS and desktop
 * apps) rather than in a browser.
 */
export function isNativeApp(): boolean {
  return isTauri();
}

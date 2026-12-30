import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

export type Theme = "system" | "light" | "dark";
export type Motion = "full" | "off";

/**
 * Keeps this window's motion as set. Rust sets the theme itself: it is the
 * window's, which `prefers-color-scheme` follows. The same file in Dash and
 * Lingo; every window calls it once.
 */
export function followMotion(): void {
  const set = (motion: Motion) => {
    if (motion === "off") document.documentElement.dataset.motion = "off";
    else delete document.documentElement.dataset.motion;
  };
  invoke<{ motion: Motion }>("get_settings")
    .then((s) => set(s.motion))
    .catch(() => {});
  void listen<Motion>("motion-changed", (e) => set(e.payload)).catch(() => {});
}

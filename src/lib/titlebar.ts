import { invoke } from "@tauri-apps/api/core";

/**
 * Gives the Windows title bar the page's background (src-tauri/src/titlebar.rs),
 * now and whenever Windows switches between light and dark. For the main window.
 */
export function followTitleBar(): void {
  const tint = () => {
    const probe = document.createElement("div");
    probe.className = "app-bg";
    probe.hidden = true;
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor.match(/\d+/g)?.slice(0, 3).map(Number);
    probe.remove();
    if (color?.length === 3) {
      invoke("tint_title_bar", { color }).catch((err) =>
        console.warn("Couldn't colour the title bar:", err),
      );
    }
  };
  tint();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", tint);
}

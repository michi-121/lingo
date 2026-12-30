/** Whether the system and the settings (lib/look.ts) allow motion. Effects run from script ask first. */
export function motionOn(): boolean {
  return (
    document.documentElement.dataset.motion !== "off" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

import { describe, expect, it } from "vitest";
import { fits, wordsOf } from "./find";

describe("finding a setting", () => {
  it("wants every word, whatever its case and accents", () => {
    expect(fits(wordsOf("  Dark THEME "), "general Look", "Theme", "light dark")).toBe(true);
    expect(fits(wordsOf("übersétzen"), "Ubersetzen")).toBe(true);
    expect(fits(wordsOf("theme hotkey"), "Theme")).toBe(false);
  });
  it("finds everything while nothing is typed", () => {
    expect(wordsOf("  ")).toEqual([]);
    expect(fits([], "anything")).toBe(true);
  });
});

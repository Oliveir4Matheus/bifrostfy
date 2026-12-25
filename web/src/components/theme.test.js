import { describe, expect, it } from "vitest";
import { createTheme } from "@mui/material/styles";
import { SKINS, THEMES, getSkinCssVariables, resolveThemeId, skinMode } from "./theme";

const SKIN_IDS = ["midnight", "atelier", "foundry", "lagoon", "graphite", "linen", "dusk", "daylight", "meadow", "pop", "halloween"];

describe("MobiusBot skins", () => {
  it("exposes every MobiusBot skin with its light/dark mode", () => {
    expect(SKINS.map((skin) => skin.id)).toEqual(SKIN_IDS);
    for (const skin of SKINS) {
      expect(THEMES[skin.id]).toBeDefined();
      expect(createTheme(THEMES[skin.id]).palette.mode).toBe(skin.mode);
      expect(skinMode(skin.id)).toBe(skin.mode);
    }
  });

  it("resolves system and legacy light/dark preferences to skins", () => {
    expect(resolveThemeId("system", false)).toBe("meadow");
    expect(resolveThemeId("system", true)).toBe("midnight");
    expect(resolveThemeId("light", true)).toBe("meadow");
    expect(resolveThemeId("dark", false)).toBe("midnight");
    expect(resolveThemeId("atelier", true)).toBe("atelier");
    expect(resolveThemeId("unknown", true)).toBe("midnight");
  });

  it("builds valid palettes and CSS variables for every skin", () => {
    for (const skin of SKINS) {
      const theme = createTheme(THEMES[skin.id]);
      expect(theme.palette.primary.main).toBeTruthy();
      expect(theme.palette.background.default).toBeTruthy();
      expect(theme.palette.bifrost.panel).toBeTruthy();
      expect(skin.preview.accent).toBeTruthy();
      expect(getSkinCssVariables(skin.id)["--bf-app"]).toBeTruthy();
      expect(getSkinCssVariables(skin.id)["--bf-panel"]).toBeTruthy();
    }
    expect(createTheme(THEMES.midnight).palette.text.secondary).toBe("rgba(252, 252, 252, 0.6)");
  });

  it("keeps Pop's chunky borders and radii", () => {
    const pop = createTheme(THEMES.pop);
    expect(pop.palette.primary.main).toBe("#7f52f0");
    expect(pop.palette.bifrost.radiusLg).toBe(12);
    expect(pop.palette.bifrost.radiusXl).toBe(18);
    expect(pop.palette.mode).toBe("light");
  });
});

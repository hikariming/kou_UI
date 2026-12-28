import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  KOU_ACCENTS,
  KOU_OFFICIAL_THEMES,
  KOU_SIDEBARS,
  accentForMode,
  createThemeTokens,
  findSidebar,
  getContrastRatio,
  getThemeMode,
  hexToOklch,
  serializeThemeCss,
  sidebarForMode
} from "../dist/index.js";

describe("@kou-ui/tokens 3-seed theme engine", () => {
  it("ships one theme in a light and a dark mode", () => {
    assert.deepEqual(KOU_OFFICIAL_THEMES.map((preset) => preset.mode), ["light", "dark"]);
    for (const preset of KOU_OFFICIAL_THEMES) {
      assert.equal(getThemeMode(preset.seeds), preset.mode);
    }
  });

  it("keeps styles/kou.css in step with the engine", () => {
    const css = readFileSync(new URL("../styles/kou.css", import.meta.url), "utf8");
    for (const preset of KOU_OFFICIAL_THEMES) {
      const start = css.indexOf(`[data-kou-theme="${preset.id}"]`);
      const block = css.slice(start, css.indexOf("}", start));
      for (const [name, value] of Object.entries(createThemeTokens(preset.seeds))) {
        assert.ok(block.includes(`${name}: ${value};`), `${preset.id} ${name} should be ${value}`);
      }
    }
  });

  it("guarantees WCAG AA (>= 4.5:1) primary ink & CTA foreground contrast in both modes", () => {
    for (const preset of KOU_OFFICIAL_THEMES) {
      const tokens = createThemeTokens(preset.seeds);
      const sidebarContrast = getContrastRatio(tokens["--sh-bg"], tokens["--sh-fg"]);
      const canvasContrast = getContrastRatio(tokens["--vp-bg"], tokens["--ink-1"]);
      const accentTextContrast = getContrastRatio(tokens["--vp-bg"], tokens["--accent-ink"]);
      assert.ok(accentTextContrast >= 4.5, `${preset.id} accent text contrast too low`);
      const buttonContrast = getContrastRatio(tokens["--accent"], tokens["--accent-fg"]);

      assert.ok(
        sidebarContrast >= 10,
        `${preset.id} sidebar contrast too low: ${sidebarContrast.toFixed(2)}`
      );
      assert.ok(
        canvasContrast >= 10,
        `${preset.id} canvas contrast too low: ${canvasContrast.toFixed(2)}`
      );
      assert.ok(
        buttonContrast >= 4.5,
        `${preset.id} CTA contrast too low: ${buttonContrast.toFixed(2)}`
      );
    }
  });

  it("auto-inverts foreground contrast when switching to a light linen sidebar or bright silver accent", () => {
    const tokens = createThemeTokens({
      sidebar: "#efede7",
      canvas: "#17191e",
      accent: "#e5e7eb"
    });
    assert.equal(tokens["--sh-fg"], "#1a1c21");
    assert.equal(tokens["--ink-1"], "#f2f3f5");
    assert.equal(tokens["--accent-fg"], "#1a1c21");
  });

  it("serializes valid CSS selector blocks", () => {
    const css = serializeThemeCss('[data-kou-theme="custom"]', {
      sidebar: "#111317",
      canvas: "#ffffff",
      accent: "#b83b2a"
    });
    assert.match(css, /^\[data-kou-theme="custom"\] \{/);
    assert.match(css, /--h5: #b83b2a;/);
  });

  it("keeps every accent readable, clean and reversible in both modes", () => {
    for (const accent of KOU_ACCENTS) {
      for (const preset of KOU_OFFICIAL_THEMES) {
        const tokens = createThemeTokens({ ...preset.seeds, accent: accent[preset.mode] });
        const name = `${accent.id} ${preset.mode}`;
        assert.ok(getContrastRatio(tokens["--accent"], tokens["--accent-fg"]) >= 4.5, `${name} button text`);
        assert.ok(getContrastRatio(tokens["--accent-ink"], tokens["--vp-bg"]) >= 4.5, `${name} text`);
        assert.ok(getContrastRatio(tokens["--accent-ink"], tokens["--accent-soft"]) >= 4, `${name} text on tint`);
        assert.equal(new Set([1, 2, 3, 4, 5].map((i) => tokens[`--s${i}` as "--s1"])).size, 5, `${name} chart colours`);
      }
      // A tint that lost its colour looks dirty
      const soft = createThemeTokens({ ...KOU_OFFICIAL_THEMES[0].seeds, accent: accent.light })["--accent-soft"];
      if (accent.id !== "ink") assert.ok(hexToOklch(soft).c > 0.012, `${accent.id} tint is grey`);
      assert.equal(accentForMode(accentForMode(accent.light, "dark"), "light"), accent.light);
    }
  });

  it("keeps sidebar presets readable and lets a choice survive switching modes", () => {
    const seen = new Set<string>();
    for (const preset of KOU_SIDEBARS) {
      for (const mode of ["light", "dark"] as const) {
        const color = preset[mode];
        assert.ok(!seen.has(color), `${color} is used twice`);
        seen.add(color);
        assert.equal(findSidebar(color)?.id, preset.id);
        const tokens = createThemeTokens({ sidebar: color, canvas: mode === "dark" ? "#17181c" : "#ffffff", accent: "#b04c06" });
        assert.ok(getContrastRatio(color, tokens["--sh-fg"]) >= 10, `${preset.id} ${mode} contrast too low`);
      }
      assert.equal(sidebarForMode(sidebarForMode(preset.light, "dark"), "light"), preset.light);
    }
    assert.equal(sidebarForMode("#ffe9c7", "light"), "#ffe9c7");
    assert.ok(getContrastRatio(sidebarForMode("#ffe9c7", "dark"), "#f2f3f5") >= 10);
  });
});

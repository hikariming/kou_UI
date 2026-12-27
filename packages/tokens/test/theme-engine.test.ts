import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  KOU_OFFICIAL_THEMES,
  createThemeTokens,
  getContrastRatio,
  serializeThemeCss
} from "../dist/index.js";

describe("@kou-ui/tokens 3-seed theme engine", () => {
  it("reproduces the exact Kyoto Lacquer & Vermilion flagship tokens (#111317 x #ffffff x #b83b2a)", () => {
    const tokens = createThemeTokens({
      sidebar: "#111317",
      canvas: "#ffffff",
      accent: "#b83b2a",
      shellMode: "inset",
      indicatorMode: "accent",
      radius: "crisp"
    });

    assert.equal(tokens["--sh-bg"], "#111317");
    assert.equal(tokens["--vp-bg"], "#ffffff");
    assert.equal(tokens["--accent"], "#b83b2a");
    assert.equal(tokens["--sh-fg"], "#f3f4f6");
    assert.equal(tokens["--sh-indicator"], "#b83b2a");
    assert.equal(tokens["--ink-1"], "#15181e");
    assert.equal(tokens["--ink-2"], "#525a66");
    assert.equal(tokens["--vp-well"], "#f7f8f8");
    assert.equal(tokens["--ctrl-radius"], "6px");
    assert.equal(tokens["--h1"], "#f9efee");
    assert.equal(tokens["--h2"], "#edccc8");
    assert.equal(tokens["--h3"], "#dda199");
    assert.equal(tokens["--h4"], "#cc7266");
    assert.equal(tokens["--h5"], "#b83b2a");
  });

  it("guarantees WCAG AA (>= 4.5:1) primary ink & CTA foreground contrast across all 3 official themes", () => {
    for (const preset of KOU_OFFICIAL_THEMES) {
      const tokens = createThemeTokens(preset.seeds);
      const sidebarContrast = getContrastRatio(tokens["--sh-bg"], tokens["--sh-fg"]);
      const canvasContrast = getContrastRatio(tokens["--vp-bg"], tokens["--ink-1"]);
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
    assert.equal(tokens["--sh-fg"], "#17191e");
    assert.equal(tokens["--ink-1"], "#f2f4f7");
    assert.equal(tokens["--accent-fg"], "#111317");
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
});

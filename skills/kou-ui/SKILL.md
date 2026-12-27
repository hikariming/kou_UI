---
name: kou-ui
description: Enforce kou_UI (扣 · 皇 · 工 — Kyoto Imperial Elegance × Industrial Precision) design rules, 3-seed theming, and @kou-ui/react or @kou-ui/tokens components whenever building or refactoring enterprise dashboards, admin panels, data tables, or internal tools.
---

# kou_UI Frontend Guardrail Skill (扣 · 皇 · 工)

Use `kou_UI` (`@kou-ui/tokens` and `@kou-ui/react`) to eliminate generic "AI slop" UIs. Every screen must embody **Kyoto Imperial restraint (皇)**, **industrial instrument precision (工)**, and **interlocking structural clarity (扣)**.

## 1. Six Iron Rules (Mandatory)

1. **Sole Filled Primary CTA**: At most **one** button per screen header (`<KouButton variant="primary">`) carries a solid `--accent` fill. Secondary actions MUST use `variant="secondary"` (1px hairline ink outline) or `variant="ghost"`.
2. **Zero Confetti Badge Soup**: Never scatter pastel red/yellow/green/blue background pills across tables or lists. Use `<KouChip>` (monochrome hairline outline, with `alertDot` 5px vermilion seal dot only for blocking risks) and `<KouProgressRing>` gauges.
3. **Asymmetric Focal Anchor Over 4-Box KPI Grids**: Never place 3–4 identical equal-width KPI boxes across the top of a dashboard. Use `<KouFocalMetric>` (left `56px` monospace primary reading + plain-language conclusion; right hairline calibration spec ledger).
4. **Monochrome Data-Ink Visualization**: Charts (`<KouTrendChart>`) and heatmaps (`<KouMonochromeHeatmap>`) derive their entire 5-step density ramp (`--h1`..`--h5`) from `--accent` mixed against `--vp-bg`. Never mix rainbow series.
5. **No Small Gray Subtitle Spam & No Box-in-Box Nesting**: Minimum font size is `12px` (`text-xs`), including SVG `<text>` axes. Separate regions with `1px solid var(--rule)` hairlines or a single `--vp-well` surface—never nest bordered cards inside bordered cards.
6. **Code Hygiene**: Keep every UI file under `400` lines, use `font-variant-numeric: tabular-nums` (`.kou-tabular`) on all numbers, and never use `any`.

## 2. Three Official Themes & 3-Seed Customization

Import `@kou-ui/tokens/styles.css` and wrap React apps in `<KouThemeProvider defaultTheme="kyoto-vermilion">`:

- `kyoto-vermilion` (**京漆朱印**, Default): `#111317` lacquer sidebar × `#ffffff` paper viewport × `#b83b2a` imperial vermilion seal.
- `imperial-prussian` (**重工蓝印**): `#0c1726` forged iron sidebar × `#f6f8fb` porcelain viewport × `#1f5573` blueprint steel blue.
- `graphite-amber` (**玄铁金继**): `#08090b` pure ink sidebar × `#17191e` dark kurogane viewport × `#c88723` kintsugi brass amber.

For custom brand colors in React, Vue 3, or Vanilla HTML, call `createThemeTokens({ sidebar, canvas, accent })` or `applyThemeVariables(el, seeds)` from `@kou-ui/tokens`.

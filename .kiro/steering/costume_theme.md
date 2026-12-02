---
inclusion: always
---

# DoomsdayBnB Costume Contest Visual & Warming Theme Rules

## Core Aesthetic & Typography
- **Category Alignment:** Kiroween Costume Contest — haunted travel & climate-risk booking interface ("DoomsdayBnB").
- **Color Palette:**
  - Deep obsidian base `#08060c`, twilight card surface `rgba(20, 15, 31, 0.94)`, inner slot surface `#120d1d` / `#130f1d`.
  - Primary accents: Pumpkin Ember `#ff6b1a`, Spectral Violet `#a855f7`, Surge Cyan `#5fe3ff`, Safe Paris Emerald `#10b981`.
- **Fonts:** `'Nosifer'` (brand drip logo), `'Metal Mania'` (haunted headings), `'Cinzel Decorative'` (gothic labels), `'Space Grotesk'` (data, tables, HUD, and body text).

## Dynamic Scenario Warming Tint (`applyWarmingTheme`)
- The UI shifts progressively from twilight violet (`SSP1-2.6`) toward deeper crimson-ember (`SSP5-8.5`) as climate severity increases:
  - Base SSP warmth weights: `SSP1-2.6 = 0.12`, `SSP2-4.5 = 0.38`, `SSP3-7.0 = 0.68`, `SSP5-8.5 = 1.00`.
  - Horizon modifier: `2030 = -0.04`, `2050 = +0.05`, `2100 = +0.14`.
  - Local anomaly boost: `clamp((localAnomalyC - 1.5) * 0.04, 0, 0.16)`.
  - Total warmth `w = clamp(baseWarm + yearBoost + anomBoost, 0.05, 1.0)`.
- **Readability Guardrail:** Apply warming tint ONLY to the page radial background gradient, `.haunted-card` borders/box-shadows, and `#hazard-hud` border glow. Keep card interiors dark (`rgba(20, 15, 31, 0.94)` and `rgba(10, 7, 16, 0.78)`) so white and pastel telemetry text maintains high contrast.

## Module Size & Manual Readability Rule
- Keep each generated TypeScript/React module or utility file around **150–180 lines** whenever practical (hard target under ~220 lines).
- Split large logic into small, focused helper modules (`src/utils/theme.ts`, `src/utils/biomes.ts`, `src/utils/hazard_canvas.ts`) and separate UI components so every file is easy to read and edit manually without AI credits.
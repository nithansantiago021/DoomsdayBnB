# 🎃 DoomsdayBnB — Global Haunted Relocation Simulator

> *"Book your stay before the planet does it for you."*

**Built for Kiroween 2026 — Costume Contest category.**

https://nithansantiago021.github.io/DoomsdayBnB/

DoomsdayBnB dresses IPCC AR6 / CMIP6 climate science in the skin of a haunted vacation-booking platform. Where Airbnb shows you ratings and amenities, DoomsdayBnB shows you projected temperature anomalies, GDP destruction, biodiversity collapse, and a post-booking Survival Charter — all rendered in a deep obsidian, pumpkin-ember, and spectral-violet aesthetic that shifts progressively toward crimson as the scenario worsens. It is equal parts satirical UX experiment and legitimate climate-data explorer, covering all four IPCC AR6 SSP pathways across 2030, 2050, and 2100 for 173 countries.

---

## Table of Contents

1. [Concept & Theme](#concept--theme)
2. [Core Features](#core-features)
   - [ReservationBar](#reservationbar)
   - [Hazard Map & Canvas Overlay](#hazard-map--canvas-overlay)
   - [3-Tab Pre-Booking Dossier](#3-tab-pre-booking-dossier)
   - [Post-Booking Survival Charter](#post-booking-survival-charter)
3. [Tech Stack & Architecture](#tech-stack--architecture)
4. [Kiro Spec-Driven Development Workflow](#kiro-spec-driven-development-workflow)
5. [Data Sources & License](#data-sources--license)

---

## Concept & Theme

The haunted-travel metaphor inverts the comfort-driven logic of modern booking UIs. Instead of selecting dates and room types, users choose a **destination country**, an **IPCC AR6 SSP emissions pathway**, and a **time horizon** — and the interface responds as if they had just made a terrible reservation:

| Pathway | Radiative Forcing | Warmth Weight | Character |
|---|---|---|---|
| SSP1-2.6 | ~2.6 W/m² | 0.12 | Paris-aligned, steep mitigation |
| SSP2-4.5 | ~4.5 W/m² | 0.38 | Intermediate / current-policies |
| SSP3-7.0 | ~7.0 W/m² | 0.68 | High-emissions, fragmented world |
| SSP5-8.5 | ~8.5 W/m² | 1.00 | Fossil-fuelled development |

Each combination of pathway, horizon, and country pulls live data from `public/data/global_ssp.json`, a pre-built 173-country dataset whose science basis is **IPCC AR6 WGI Table SPM.1**, **NGFS Macro-Damage Functions**, and **IPCC WGII**. Temperature anomalies are expressed relative to the 1850–1900 pre-industrial baseline.

The UI tint (`applyWarmingTheme`) responds dynamically: SSP1-2.6 keeps the interface in cool spectral violet; SSP5-8.5 at 2100 burns it toward pumpkin ember. The transition is a continuous function, not a colour swap — it encodes the physics of cumulative forcing.

---

## Core Features

### ReservationBar

`src/components/ReservationBar.tsx`

The travel-booking bar at the top of the page contains three booking slots rendered in a three-column grid:

- **☠ Destination** — a scrollable `<select>` listing all 173 inhabited countries by name and ISO3 code, sorted alphabetically. Changing the selection immediately updates every downstream component.
- **🔥 Scenario** — a `<select>` offering the four SSP pathways with human-readable labels (e.g. *SSP5-8.5 — Fossil-Fuelled*).
- **⏳ Time Horizon** — pill-toggle buttons for 2030, 2050, and 2100. The active year is highlighted in Pumpkin Ember (`#ff6b1a`); inactive pills use Spectral Violet borders.

The brand row above the slots displays the Nosifer drip-logo, the DoomsdayBnB wordmark, and a live badge counting **all inhabited stays** (173 🌍).

### Hazard Map & Canvas Overlay

`src/components/HazardMapCanvas.tsx` + `src/utils/hazard_canvas.ts`

A dark-tiled [Leaflet](https://leafletjs.com/) map (`leaflet@1.9.4`) with an HTML5 `<canvas>` hazard overlay mounted directly inside the Leaflet container (`position: absolute; inset: 0; z-index: 420; pointer-events: none`). The canvas is kept in sync with the map's coordinate transform on every `move`, `zoom`, `resize`, and `viewreset` event, using `map.latLngToContainerPoint()` to project country centroids into screen space each animation frame.

**Particle renderer** — `src/utils/hazard_canvas.ts` manages a shared particle pool capped at `MAX_PARTICLES = 110` for consistent 60 FPS rendering. Four hazard regimes drive different drawing calls:

| Regime | Countries | Visual |
|---|---|---|
| `monsoon_cyclone` | South/Southeast Asia incl. India | 3-arm logarithmic spiral + rain streaks. For IND specifically, the cyclone origin is fixed in the Bay of Bengal at `[14.5°N, 88.0°E]`, drifting west-northwest toward the Andhra coast at `[17.5°N, 82.5°E]`. |
| `hurricane_tornado` | Americas, West Africa, Caribbean | 4-arm spiral + twin funnel-cloud cones + debris particles |
| `heat_wildfire` | Mediterranean, Middle East, Australia | Wavy heat-shimmer bands + ember sparks + expanding smoke discs |
| `hail_alpine` | Northern Europe, Central Asia, Andes | Hail impact circles with ring-burst on contact + pulsing alpine glow |

**Coastal vs. landlocked differentiation** — if `hazard_profile.sea_level_surge_active` is `true`, `drawSurgeRings` renders three animated cyan-to-crimson concentric rings pulsing outward from the country centroid. For landlocked countries, `drawInlandPulse` renders an amber heat ring and a blue flash-flood ring — zero ocean surge waves.

**Habitability ring** — a `L.circle` with 180 km radius is drawn at the selected country centroid, colour-coded by habitability stars: red (< 2.0), ember-orange (< 3.5), or Paris emerald (≥ 3.5). The map flies smoothly to the centroid at zoom 4 (`flyTo`, duration 1.4 s) whenever the country changes.

**Map click to select** — clicking anywhere on the map finds the nearest country centroid using the Haversine great-circle formula (`R = 6371 km`) and selects it, but only if the click lands within **1,800 km** of a known centroid. Clicks in open ocean beyond that threshold are ignored.

**#hazard-hud** — a glassmorphic panel pinned to the bottom-left of the map (`z-index: 500`) displays:
- Regime label (e.g. *Bay of Bengal Monsoon Cyclone*)
- Local land temperature anomaly (`+X.XX °C`)
- Coastal surge height or landlocked status
- Active scenario metadata (`SSP · Year · ISO3`)

### 3-Tab Pre-Booking Dossier

`src/components/DossierTabs.tsx`

A tabbed inspection panel rendered below the map, drawing from `country.dossier` in the dataset.

**Tab 1 — Locality & Biodiversity Slider (2026–2100)**

A `<input type="range">` slider steps through every year from 2026 to 2100. For each hotspot zone in the country's `dossier.hotspots` array, a card shows the ecosystem name, primary threat, and a progress bar representing projected habitat loss scaled linearly to the slider year. Loss bars turn from Spectral Violet to Pumpkin Ember when they exceed 60 %. The slider defaults to the currently selected horizon year and updates when the horizon changes.

**Tab 2 — Clippings & Life-Sustenance Cost**

Renders the first entry from `dossier.clippings` as a styled historical archive dispatch: period, headline, summary paragraph, and a green *Way Forward* adaptation note. Below the clipping, two metric cards display:

- **Monthly life-sustenance surcharge** — computed as `SSP_COST_BASE[ssp] × SSP_FOOTPRINT_MULT[ssp]` (USD/mo over SSP1-2.6 baseline). Base costs range from $18 (SSP1-2.6) to $162 (SSP5-8.5) before the footprint multiplier (1.00–2.00×).
- **Per-capita carbon footprint** — `biome_baseline_tCO2e × SSP_FOOTPRINT_MULT[ssp]` (tCO₂e/yr). Biome baselines range from 2.6 tCO₂e (wetlands) to 6.1 tCO₂e (boreal forest).

**Tab 3 — Physiological & Epigenetic Toll**

Two cards sourced from `dossier.bio_effects`: the acute and chronic physiological strain from heat stress, vector-borne disease shifts, and food/water insecurity; and the epigenetic methylation and endocrine stressors from sustained climate exposure. Text is country-specific from the dataset.

### Post-Booking Survival Charter

`src/components/SurvivalCharter.tsx`

Clicking **Reserve Your Doom Stay ($0 / Soul)** transitions to the charter view. The page renders:

**Pathway Diagnostics** — three cards:
- *Avoidable Damage* — the annual economic loss of the booked pathway minus SSP1-2.6 for the same country and year (`$B/yr`). Zero if the booked pathway is already SSP1-2.6.
- *Temp Overshoot* — booked median temperature anomaly minus SSP1-2.6 median at the same year, in °C.
- *IPCC AR6 Benchmark* — the country's composite hazard score out of 10 for the booked scenario.

**Dual-Track Survival Rules** — four cards, two for the host country and two personal guest protocols:
- *Host Mandate 1 (WGIII) — Emissions & Grid Cuts*: sector-aligned decarbonisation per IPCC WGIII Chapter 6; 45 % grid-emissions cut by 2030, net-zero electricity by 2050, passive-house standards for all new builds.
- *Host Mandate 2 (WGII) — Biome Safeguards*: biome-specific conservation mandate keyed to the country's `biome_id` (e.g. zero-deforestation zoning for tropical rainforest, peatland drainage ban for boreal forest, permafrost monitoring grid for tundra).
- *Personal Guest Rule 1 — Survival Kit & Siting*: biome-specific emergency kit and evacuation guidance.
- *Personal Guest Rule 2 — Low-Carbon Footprint & Maladaptation Check*: cap travel emissions at 2.5 tCO₂e/yr; avoid maladaptive upgrades; offset residual footprint through permanence-rated carbon removal only.

**Simulate Paris-Aligned Stay (SSP1-2.6)** — a green button (visible whenever the booked pathway is not SSP1-2.6) that switches the scenario to SSP1-2.6 and returns the user to the explorer view, letting them compare the full dossier under the Paris pathway.

---

## Tech Stack & Architecture

```
DoomsdayBnB/
│
├── public/
│   └── data/
│       └── global_ssp.json         # 173-country IPCC AR6 static dataset
│                                   # (baseline: 1850–1900; geometry: Natural Earth 110m)
│
├── src/
│   ├── types/
│   │   └── ssp.ts                  # All TypeScript interfaces:
│   │                               #   SspId, HorizonYear, HazardRegime
│   │                               #   RangeTemp, RangePrecip, RangeSlr
│   │                               #   EconomicLoss, ScenarioMetrics
│   │                               #   HazardProfile, DossierData
│   │                               #   CountryRecord, DatasetRoot
│   │
│   ├── utils/
│   │   ├── theme.ts                # applyWarmingTheme(), haversineKm()
│   │   │                           # SSP_WARMTH weights, SSP_FOOTPRINT_MULT,
│   │   │                           # GLOBAL_GMST, EARTH_RADIUS_KM = 6371
│   │   └── hazard_canvas.ts        # startHazardOverlay() — rAF render loop,
│   │                               # particle pool (MAX_PARTICLES = 110),
│   │                               # drawMonsoonCyclone / drawHurricaneTornado /
│   │                               # drawHeatWildfire / drawHailAlpine,
│   │                               # drawSurgeRings / drawInlandPulse
│   │
│   ├── components/
│   │   ├── ReservationBar.tsx      # Brand header + 3-slot booking form
│   │   ├── HazardMapCanvas.tsx     # Leaflet map + canvas overlay + #hazard-hud
│   │   ├── DossierTabs.tsx         # 3-tab pre-booking inspection panel
│   │   └── SurvivalCharter.tsx     # Post-booking IPCC AR6 charter view
│   │
│   ├── App.tsx                     # Root component: fetches dataset, owns
│   │                               #   selectedIdx / ssp / year / page state,
│   │                               #   calls applyWarmingTheme on each change,
│   │                               #   routes between "explorer" and "charter"
│   ├── main.tsx                    # React 18 createRoot entry point
│   ├── index.css                   # Global tokens: Nosifer / Metal Mania /
│   │                               #   Cinzel Decorative / Space Grotesk fonts,
│   │                               #   obsidian background, .haunted-card,
│   │                               #   .booking-slot, .clipping-paper, dusk tiles
│   └── vite-env.d.ts               # Vite client type reference
│
├── scripts/
│   └── verify_project.mjs          # Node.js schema validator + module-size checker
│
├── .kiro/
│   ├── steering/
│   │   ├── costume_theme.md        # Always-active: colour palette, font rules,
│   │   │                           #   warming-tint formula, module-size guardrail
│   │   └── hazard_geo.md           # Always-active: data contract, canvas placement,
│   │                               #   IND cyclone basin coords, Haversine threshold,
│   │                               #   coastal/landlocked split, particle cap
│   ├── specs/
│   │   └── doomsday_bnb/
│   │       ├── requirements.md     # 4 functional requirements (reservation controls,
│   │       │                       #   hazard overlay, dossier panel, charter)
│   │       └── design.md           # Component & file layout blueprint
│   └── hooks/
│       └── verify_hazard_schema.kiro.hook  # Triggers verify_project.mjs on save
│
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Pages CI/CD (Node 20, npm ci + build)
│
├── index.html                      # Vite HTML entry
├── vite.config.ts                  # base: "/DoomsdayBnB/"
├── tsconfig.json                   # TypeScript project config
└── package.json                    # React 18, Leaflet 1.9.4, Vite 5, TS 5.6
```

**Runtime dependencies:**

| Package | Version | Role |
|---|---|---|
| `react` | ^18.3.1 | UI framework |
| `react-dom` | ^18.3.1 | DOM renderer |
| `leaflet` | ^1.9.4 | Interactive map |

**Dev dependencies:** `vite@^5.4.10`, `typescript@^5.6.3`, `@vitejs/plugin-react@^4.3.4`, plus `@types/react`, `@types/react-dom`, `@types/leaflet`.

The app is a fully static single-page application. `vite.config.ts` sets `base: "/DoomsdayBnB/"` so asset paths resolve correctly under the GitHub Pages sub-path. The dataset is served as a static file from `public/data/` and fetched at runtime with `fetch(\`${import.meta.env.BASE_URL}data/global_ssp.json\`)`, keeping the bundle lean and the data editable without a rebuild.

---

## Kiro Spec-Driven Development Workflow

This project was built using Kiro's spec-driven development features. The `.kiro/` directory contains the full machine-readable specification that guided every implementation decision.

### Steering files (`.kiro/steering/`)

Steering files are loaded by Kiro on every interaction and act as standing project rules.

**`costume_theme.md`** (`inclusion: always`)

Defines the complete visual and palette contract:
- Color tokens: deep obsidian `#08060c`, twilight card surface `rgba(20, 15, 31, 0.94)`, Pumpkin Ember `#ff6b1a`, Spectral Violet `#a855f7`, Surge Cyan `#5fe3ff`, Safe Paris Emerald `#10b981`.
- Font stack: `Nosifer` for the brand drip logo, `Metal Mania` for haunted headings, `Cinzel Decorative` for gothic labels, `Space Grotesk` for all data, tables, HUD, and body text.
- The warming-tint formula: `w = clamp(SSP_WARMTH[ssp] + YEAR_BOOST[year] + clamp((anomaly - 1.5) × 0.04, 0, 0.16), 0.05, 1.0)`. The tint applies only to the page background gradient, `.haunted-card` borders/glows, and `#hazard-hud` — card interiors stay dark to maintain text contrast.
- Module-size guardrail: each TypeScript/React module should stay around 150–180 lines (hard cap ~220 lines) so every file remains readable without AI assistance.

**`hazard_geo.md`** (`inclusion: always`)

Defines the geospatial data contract and canvas rendering rules:
- Dataset is loaded from `public/data/global_ssp.json` via `fetch` — never hardcoded or regenerated at runtime.
- Canvas is mounted directly in the Leaflet container with `pointer-events: none; z-index: 420`.
- India-specific cyclone track: `monsoon_cyclone` origins fixed at Bay of Bengal `[14.5°N, 88.0°E]`, drifting to `[17.5°N, 82.5°E]`.
- Coastal countries get `drawSurgeRings`; landlocked countries get `drawInlandPulse` — driven by `hazard_profile.sea_level_surge_active`.
- Particle pool hard-capped at `MAX_PARTICLES = 110`.
- Map clicks select the nearest country only within 1,800 km Haversine radius.

### Spec files (`.kiro/specs/doomsday_bnb/`)

**`requirements.md`** — four numbered functional requirements covering: reservation controls and country selection; geospatial hazard overlay and HUD; the economic doom ledger and 3-tab dossier; and the post-booking Survival Charter.

**`design.md`** — file-by-file component architecture blueprint listing every module's responsibilities, exported functions, and data flow.

### Hooks (`.kiro/hooks/`)

**`verify_hazard_schema.kiro.hook`**

A file-edit hook that fires `node scripts/verify_project.mjs` whenever `public/data/global_ssp.json`, any `src/**/*.ts`, or any `src/**/*.tsx` file is saved. This gives immediate feedback if a schema change breaks the data contract or a module drifts past the 200-line warning threshold.

```json
{
  "enabled": true,
  "name": "Verify Hazard Schema & Module Size",
  "when": {
    "type": "fileEdited",
    "patterns": [
      "public/data/global_ssp.json",
      "src/**/*.ts",
      "src/**/*.tsx"
    ]
  },
  "then": {
    "type": "runCommand",
    "command": "node scripts/verify_project.mjs"
  }
}
```

**`scripts/verify_project.mjs`** runs two checks:

1. **Schema validation** — confirms `global_ssp.json` has a non-empty `countries` array; that every country has `iso3`, `coordinates`, and `hazard_profile.regime`; and that all four SSP pathways have a `2050` scenario record.
2. **Module-size check** — walks the entire `src/` tree and emits a `[WARN]` for any `.ts` / `.tsx` file exceeding 200 lines.

---

## Data Sources & License

### Climate data

The metrics in `public/data/global_ssp.json` are framed on:

- **IPCC Sixth Assessment Report (AR6), Working Group I** — *Climate Change 2021: The Physical Science Basis*, Table SPM.1: assessed global surface temperature change under the core illustrative scenarios (`SSP1-2.6`, `SSP2-4.5`, `SSP3-7.0`, `SSP5-8.5` from the five AR6 WGI scenarios `SSP1-1.9` through `SSP5-8.5`).
- **CMIP6 Scenario Matrix** — O'Neill et al. (2016), *The Scenario Model Intercomparison Project (ScenarioMIP) for CMIP6*, Geoscientific Model Development.
- **IPCC AR6 Working Group II** — *Impacts, Adaptation and Vulnerability*, for biome-level hazard regimes, biodiversity loss projections, and adaptation precedents.
- **IPCC AR6 Working Group III** — *Mitigation of Climate Change*, Chapter 6, for the grid-decarbonisation mandates embedded in the Survival Charter.
- **NGFS Macro-Damage Functions** — Network for Greening the Financial System scenario guidance, for the economic loss model structure.
- **Country geometries** — Natural Earth 110m (Public Domain) — centroid coordinates derived from Natural Earth data.

Country-level temperature anomalies are expressed relative to the **1850–1900 pre-industrial baseline**, consistent with the IPCC AR6 convention. Projected values are illustrative scenario-consistent estimates; they are not direct CMIP6 model output.

### License

This project is released under the **MIT License**. See `LICENSE` for the full terms.

The dataset (`public/data/global_ssp.json`) is provided for demonstration purposes. The underlying IPCC reports are freely available at [ipcc.ch](https://www.ipcc.ch). Natural Earth geometry data is in the public domain.

---

### AI Assistance & Editorial Note

Parts of this repository's documentation, boilerplate, and data-modeling structure were generated with AI assistance and have not been exhaustively line-by-line proofread prior to the submission deadline. All scenario figures in `public/data/global_ssp.json` are illustrative projections framed around IPCC AR6 / CMIP6 concepts rather than raw climate-model output, and should be independently verified before any analytical or policy use.

---

### Scientific & Geospatial Simplifications Disclaimer

`DoomsdayBnB` is a speculative design and educational visualization prototype built for the **Kiroween 2026 Costume Contest**, not an operational climate or disaster-forecasting model. In addition to illustrative scenario scaling, the dataset and canvas renderer intentionally use simplified heuristic rules that introduce known scientific inaccuracies:

- **Latitude & Cyclone Belt Simplifications:** Hazard regimes (`monsoon_cyclone`, `hurricane_tornado`, `heat_wildfire`, `hail_alpine`) are assigned per country centroid rather than gridded atmospheric fields. As a result, cyclone or tornado animations may appear in latitudes or regions (including low-latitude/near-equatorial zones or broad continental centroids) where tropical cyclogenesis or tornadic activity is physically rare or absent due to weak Coriolis forcing or local synoptic conditions.
- **Centroid-Level Aggregation:** Country-wide temperature anomalies, coastal surge rings, and biodiversity loss bars collapse vast sub-national climate gradients (e.g., coastal vs. interior, alpine vs. lowland) into single national figures.
- **Stylized Economic & Health Metrics:** Monthly life-sustenance surcharges, per-capita carbon footprints, and physiological/epigenetic summaries are narrative abstractions framed around IPCC AR6 / NGFS concepts rather than peer-reviewed econometric or clinical outputs.

---
<p align="center">
  <em>Built with 🎃 for Kiroween 2026 — Costume Contest</em><br>
  <em>Spec-driven by <a href="https://kiro.dev">Kiro</a> · Powered by IPCC AR6 / CMIP6 SSP science</em>
</p>

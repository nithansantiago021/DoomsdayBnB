# DoomsdayBnB — Component Architecture & Build Plan

## Directory & File Layout
- `public/data/global_ssp.json` — Pre-built 171-country IPCC AR6 dataset (static asset).
- `src/types/ssp.ts` — TypeScript interfaces (`DatasetRoot`, `CountryRecord`, `ScenarioMetrics`, `HazardProfile`, `DossierData`, `SspId`, `HorizonYear`).
- `src/utils/theme.ts` — `GLOBAL_GMST`, `SSP_FOOTPRINT_MULT`, `SSP_WARMTH`, `applyWarmingTheme()`, and `haversineKm()`.
- `src/components/ReservationBar.tsx` — Destination `<select>`, SSP pathway `<select>`, and `2030 | 2050 | 2100` pill buttons.
- `src/components/HazardMapCanvas.tsx` — Leaflet map initialization, `L.circle` habitability ring, synchronized HTML5 `<canvas>` particle/cyclone/surge renderer, `#hazard-hud`, and 1,800 km Haversine click handler.
- `src/components/DossierTabs.tsx` — 3-tab inspection panel (Biodiversity Slider `2026–2100`, Historical Clipping + Life-Sustenance/Carbon model, Physiological & Epigenetic Toll).
- `src/components/SurvivalCharter.tsx` — Post-booking diagnostic comparison cards (`Booked` vs `SSP1-2.6` vs `IPCC AR6 Benchmark`), Host Mandates, Guest Rules, and `Simulate Paris-Aligned Stay` trigger.
- `src/App.tsx` — Fetches `/data/global_ssp.json`, holds `cIdx`, `ssp`, `year`, and `page` (`"explorer" | "charter"`), triggers `applyWarmingTheme`, and coordinates child components.

# DoomsdayBnB — Functional Requirements

## Requirement 1: Pre-Booking Reservation Controls
- Users can select any of the ~171 inhabited countries via a searchable/scrollable dropdown OR by clicking within 1,800 km of a country on the interactive Leaflet map.
- Users can switch between four IPCC AR6 pathways (`SSP1-2.6`, `SSP2-4.5`, `SSP3-7.0`, `SSP5-8.5`) and three time horizons (`2030`, `2050`, `2100`), dynamically updating the map overlay, economic ledger, and UI warming tint.

## Requirement 2: Geospatial Hazard Overlay & HUD
- The dark-themed Leaflet map renders regime-specific HTML5 `<canvas>` animations (`monsoon_cyclone`, `hurricane_tornado`, `heat_wildfire`, `hail_alpine`) plus coastal sea-level surge rings or landlocked inland hazard pulses.
- A bottom-left glassmorphic `#hazard-hud` displays the regime label, local land temperature anomaly (`+°C`), coastal surge (`+m`) or landlocked status, and active `SSP · Year · ISO3` metadata.

## Requirement 3: Economic Doom Ledger & 3-Tab Locality Dossier
- Displays annual projected economic loss (`-$B/yr` and `-% GDP`), habitability star rating, cursed amenities (temperature, precipitation shift, sea-level rise), and biome advisory.
- Provides a 3-tab pre-booking inspection panel:
  1. **Locality & Biodiversity Slider (`2026–2100`):** Interactive decade slider scaling regional habitat/resource loss bars.
  2. **Clippings & Life-Sustenance Cost:** Historical archive dispatch clipping, adaptation precedent, monthly life-sustenance surcharge (`+$/mo`), and per-capita carbon footprint (`tCO2e/yr`).
  3. **Physiological & Epigenetic Toll:** Acute/chronic physiological strain and epigenetic methylation stressors.

## Requirement 4: Post-Booking IPCC AR6 Survival Charter
- Clicking **Reserve Your Doom Stay** transitions to the Survival Charter comparing the booked pathway against the Paris-aligned `SSP1-2.6` pathway (`$B/yr` avoidable damage saved), alongside two Host Country Mandates (WGIII emissions/grid cuts, WGII biome safeguards) and two Personal Guest Protocols (survival siting/kit, low-carbon footprint & maladaptation check), plus a one-click **Simulate Paris-Aligned Stay (SSP1-2.6)** button.

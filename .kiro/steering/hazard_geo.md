---
inclusion: always
---

# Geospatial Hazard Canvas & IPCC AR6 Data Contract

## Static Data Source
- Load `public/data/global_ssp.json` directly via `fetch("/data/global_ssp.json")`. Never regenerate or hardcode country climate metrics.
- Each country record provides `iso3`, `name`, `coordinates: [lat, lng]`, `biome_id`, `biome_label`, `baseline_gdp_b`, `is_coastal`, `hazard_profile`, `scenarios` (`SSP1-2.6`, `SSP2-4.5`, `SSP3-7.0`, `SSP5-8.5` across `2030`, `2050`, `2100`), and `dossier` (`hotspots`, `clippings`, `bio_effects`).

## Canvas Overlay & Basin Placement Rules
- Mount `#hazard-canvas` directly inside the Leaflet map container (`map.getContainer()`) with `position: absolute; inset: 0; pointer-events: none; z-index: 420;` rather than inside a transformed Leaflet pane.
- Sync coordinates every animation frame with `map.latLngToContainerPoint(L.latLng(lat, lng))` and resize on `move`, `zoom`, `resize`, and `viewreset` capped at `devicePixelRatio <= 2`.
- **India (`IND`) Tropical Cyclone Track:** Originate `monsoon_cyclone` spirals in the Bay of Bengal at `[14.5, 88.0]` and drift west-northwest toward `[17.5, 82.5]`.
- **Coastal vs. Landlocked Differentiation:** Render cyan-to-crimson pulsing `drawSurgeRings` only when `hazard_profile.sea_level_surge_active` is `true`. For landlocked countries, render `drawInlandPulse` (amber heat + blue flash-flood rings) with zero ocean surge waves.
- **Particle Cap:** Hard-cap active canvas particles at `MAX_PARTICLES = 110` for smooth 60 FPS rendering.

## Map Click Interaction
- Clicking on the Leaflet map selects the nearest country using Haversine great-circle distance (`R = 6371 km`) ONLY when distance is `<= 1800 km`, ignoring open-ocean clicks beyond that threshold.

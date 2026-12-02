import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CountryRecord, SspId, HorizonYear } from "../types/ssp";
import { haversineKm } from "../utils/theme";
import { startHazardOverlay, HazardRenderState } from "../utils/hazard_canvas";

// ── Props ─────────────────────────────────────────────────────────────────────

export interface HazardMapCanvasProps {
  countries: CountryRecord[];
  selectedIdx: number;
  ssp: SspId;
  year: HorizonYear;
  onSelectCountry: (idx: number) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function habitabilityColor(stars: number): string {
  if (stars < 2.0) return "#ef4444";
  if (stars < 3.5) return "#ff6b1a";
  return "#10b981";
}

const DUSK_TILES =
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const DUSK_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

// ── Component ─────────────────────────────────────────────────────────────────

export const HazardMapCanvas: React.FC<HazardMapCanvasProps> = ({
  countries,
  selectedIdx,
  ssp,
  year,
  onSelectCountry,
}) => {
  const mapRef      = useRef<L.Map | null>(null);
  const circleRef   = useRef<L.Circle | null>(null);
  const stateRef    = useRef<HazardRenderState>({ country: countries[selectedIdx], ssp, year });
  const cleanupRef  = useRef<(() => void) | null>(null);

  // Keep stateRef current so the canvas animation loop always reads live values.
  stateRef.current = { country: countries[selectedIdx], ssp, year };

  // ── Map initialisation (runs once) ────────────────────────────────────────
  useEffect(() => {
    const map = L.map("map", {
      center: [20, 0],
      zoom: 2,
      zoomControl: true,
    });

    L.tileLayer(DUSK_TILES, {
      attribution: DUSK_ATTRIBUTION,
      maxZoom: 18,
      className: "dusk-tiles",
    }).addTo(map);

    mapRef.current = map;

    // Hazard canvas overlay
    cleanupRef.current = startHazardOverlay(map, () => stateRef.current);

    // Map click → find nearest country centroid within 1800 km
    map.on("click", (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      let bestIdx = -1;
      let bestDist = Infinity;

      countries.forEach((c, i) => {
        const d = haversineKm(lat, lng, c.coordinates[0], c.coordinates[1]);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      });

      if (bestIdx !== -1 && bestDist <= 1800) {
        onSelectCountry(bestIdx);
      }
    });

    return () => {
      cleanupRef.current?.();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Fly to country + update habitability ring ─────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const country = countries[selectedIdx];
    const [lat, lon] = country.coordinates;
    const metrics = country.scenarios[ssp][year];

    map.flyTo([lat, lon], 4, { duration: 1.4 });

    const color = habitabilityColor(metrics.habitability_stars);

    if (circleRef.current) {
      circleRef.current.remove();
    }

    circleRef.current = L.circle([lat, lon], {
      radius: 180_000,          // 180 km display ring
      color,
      fillColor: color,
      fillOpacity: 0.08,
      weight: 2,
      opacity: 0.75,
    }).addTo(map);
  }, [countries, selectedIdx, ssp, year]);

  // ── Render ────────────────────────────────────────────────────────────────
  const country  = countries[selectedIdx];
  const metrics  = country.scenarios[ssp][year];
  const profile  = country.hazard_profile;

  const anomaly  = metrics.temp_c.median;
  const surge    = metrics.sl_m ?? metrics.slr_m.median;

  const surgeLabel = country.is_coastal
    ? `+${surge.toFixed(2)} m Coastal Surge${country.iso3 === "IND" ? " · Bay of Bengal" : ""}`
    : "Landlocked — Inland Hazard Regime";

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Leaflet mount target */}
      <div id="map" style={{ width: "100%", height: "100%" }} />

      {/* Bottom-left HUD */}
      <div
        id="hazard-hud"
        style={{
          position: "absolute",
          bottom: 24,
          left: 16,
          zIndex: 500,
          background: "rgba(8, 6, 12, 0.88)",
          border: "1px solid rgba(168, 85, 247, 0.55)",
          borderRadius: 8,
          padding: "10px 14px",
          color: "#e2d9f3",
          fontFamily: "monospace",
          fontSize: 12,
          lineHeight: 1.6,
          minWidth: 220,
          pointerEvents: "none",
        }}
      >
        <div style={{ fontWeight: 700, letterSpacing: "0.08em", color: "#c084fc" }}>
          {profile.regime_label}
        </div>
        <div>+{anomaly.toFixed(2)} °C local land anomaly</div>
        <div>{surgeLabel}</div>
        <div style={{ marginTop: 4, opacity: 0.65, fontSize: 11 }}>
          {ssp} · {year} · {country.iso3}
        </div>
      </div>
    </div>
  );
};

export default HazardMapCanvas;

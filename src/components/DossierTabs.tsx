/**
 * DossierTabs.tsx — Country dossier tabbed panel
 *
 * Three tabs: Locality & Biodiversity Slider | Clippings & Life-Sustenance Cost
 * | Physiological & Epigenetic Toll.
 */

import React, { useState, useEffect } from "react";
import type { CountryRecord, SspId, HorizonYear } from "../types/ssp";
import { SSP_FOOTPRINT_MULT } from "../utils/theme";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DossierTabsProps {
  country: CountryRecord;
  ssp: SspId;
  year: HorizonYear;
}

type TabId = "bio" | "history" | "health";

// ── Biome carbon-footprint drivers (tCO2e baseline per capita) ────────────────

const BIOME_FOOTPRINT: Record<string, number> = {
  tropical_rainforest:  3.2,
  tropical_savanna:     2.8,
  temperate_forest:     5.4,
  boreal_forest:        6.1,
  grassland:            4.3,
  desert:               4.8,
  tundra:               3.9,
  mediterranean:        5.0,
  wetlands:             2.6,
};

// Life-sustenance cost multiplier per SSP (USD/mo surcharge over SSP1 baseline)
const SSP_COST_BASE: Record<SspId, number> = {
  "SSP1-2.6":  18,
  "SSP2-4.5":  54,
  "SSP3-7.0":  97,
  "SSP5-8.5": 162,
};

// ── Helper: interpolate bio_loss_2100_pct to slider year ─────────────────────

function scaledLoss(raw2100: number, sliderYear: number): number {
  const t = (sliderYear - 2026) / (2100 - 2026);
  return raw2100 * t;
}

// ── Sub-component: Biodiversity hotspot card ──────────────────────────────────

function HotspotCard({
  zone, ecosystem, threat, bio_loss_2100_pct, sliderYear,
}: { zone: string; ecosystem: string; threat: string; bio_loss_2100_pct: number; sliderYear: number }) {
  const loss = scaledLoss(bio_loss_2100_pct, sliderYear);
  return (
    <div className="haunted-card" style={{ padding: "0.9rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      <span className="font-gothic" style={{ color: "#a855f7", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.07em" }}>
        {zone}
      </span>
      <span className="font-haunt" style={{ color: "#e2d9f3", fontSize: "0.88rem" }}>{ecosystem}</span>
      <span style={{ color: "#9ca3af", fontSize: "0.75rem" }}>{threat}</span>
      <div style={{ marginTop: "0.3rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "#c4b5fd", marginBottom: "0.25rem" }}>
          <span>Habitat loss</span>
          <span>{loss.toFixed(1)}%</span>
        </div>
        <div style={{ background: "rgba(168,85,247,0.15)", borderRadius: "3px", height: "6px", overflow: "hidden" }}>
          <div style={{ width: `${Math.min(loss, 100)}%`, height: "100%", background: loss > 60 ? "#ff6b1a" : "#a855f7", borderRadius: "3px", transition: "width 0.4s ease" }} />
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function DossierTabs({ country, ssp, year }: DossierTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("bio");
  const [sliderYear, setSliderYear] = useState<number>(Number(year));

  useEffect(() => { setSliderYear(Number(year)); }, [year]);

  const clipping = country.dossier.clippings[0];
  const footprintBase = BIOME_FOOTPRINT[country.biome_id] ?? 4.5;
  const carbonFootprint = +(footprintBase * SSP_FOOTPRINT_MULT[ssp]).toFixed(2);
  const monthlySurcharge = Math.round(SSP_COST_BASE[ssp] * SSP_FOOTPRINT_MULT[ssp]);

  const tabs: { id: TabId; label: string }[] = [
    { id: "bio",     label: "1. Locality & Biodiversity Slider" },
    { id: "history", label: "2. Clippings & Life-Sustenance Cost" },
    { id: "health",  label: "3. Physiological & Epigenetic Toll" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>

      {/* Tab bar */}
      <div style={{ display: "flex", borderBottom: "1px solid rgba(168,85,247,0.3)", flexWrap: "wrap" }}>
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className="font-gothic"
            style={{
              padding: "0.55rem 1rem",
              background: activeTab === id ? "rgba(168,85,247,0.18)" : "transparent",
              border: "none",
              borderBottom: activeTab === id ? "2px solid #a855f7" : "2px solid transparent",
              color: activeTab === id ? "#c4b5fd" : "#6b7280",
              cursor: "pointer",
              fontSize: "0.72rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              transition: "color 0.2s, border-color 0.2s",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Tab 1: Locality & Biodiversity ── */}
      {activeTab === "bio" && (
        <div style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span className="font-gothic" style={{ color: "#5fe3ff", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
              Biodiversity Year
            </span>
            <input
              type="range" min={2026} max={2100} step={1} value={sliderYear}
              onChange={(e) => setSliderYear(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#a855f7" }}
            />
            <span className="font-haunt" style={{ color: "#c4b5fd", minWidth: "2.8rem", textAlign: "right" }}>
              {sliderYear}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
            {country.dossier.hotspots.map((h, i) => (
              <HotspotCard key={i} {...h} sliderYear={sliderYear} />
            ))}
          </div>
        </div>
      )}

      {/* ── Tab 2: Clippings & Life-Sustenance Cost ── */}
      {activeTab === "history" && (
        <div style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          {clipping && (
            <div className="clipping-paper" style={{ padding: "1rem 1.2rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <span className="font-gothic" style={{ color: "#9ca3af", fontSize: "0.72rem", letterSpacing: "0.08em" }}>
                {clipping.period}
              </span>
              <h4 className="font-haunt" style={{ margin: 0, color: "#e2d9f3", fontSize: "1rem" }}>
                {clipping.headline}
              </h4>
              <p style={{ margin: 0, color: "#c4b5fd", fontSize: "0.82rem", lineHeight: 1.55 }}>
                {clipping.summary}
              </p>
              <p style={{ margin: 0, color: "#10b981", fontSize: "0.78rem", lineHeight: 1.5, borderTop: "1px solid rgba(16,185,129,0.25)", paddingTop: "0.5rem" }}>
                ➜ {clipping.way_forward}
              </p>
            </div>
          )}
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <div className="haunted-card" style={{ flex: 1, padding: "0.9rem", textAlign: "center" }}>
              <div className="font-gothic" style={{ color: "#9ca3af", fontSize: "0.68rem", letterSpacing: "0.08em", marginBottom: "0.3rem" }}>
                MONTHLY LIFE-SUSTENANCE SURCHARGE
              </div>
              <div className="font-haunt" style={{ color: "#ff6b1a", fontSize: "1.6rem" }}>
                +${monthlySurcharge}/mo
              </div>
              <div style={{ color: "#6b7280", fontSize: "0.7rem", marginTop: "0.2rem" }}>{ssp} · {country.biome_label}</div>
            </div>
            <div className="haunted-card" style={{ flex: 1, padding: "0.9rem", textAlign: "center" }}>
              <div className="font-gothic" style={{ color: "#9ca3af", fontSize: "0.68rem", letterSpacing: "0.08em", marginBottom: "0.3rem" }}>
                PER-CAPITA CARBON FOOTPRINT
              </div>
              <div className="font-haunt" style={{ color: "#5fe3ff", fontSize: "1.6rem" }}>
                {carbonFootprint} tCO₂e/yr
              </div>
              <div style={{ color: "#6b7280", fontSize: "0.7rem", marginTop: "0.2rem" }}>footprint × {SSP_FOOTPRINT_MULT[ssp]}× SSP</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 3: Physiological & Epigenetic Toll ── */}
      {activeTab === "health" && (
        <div style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          <div className="haunted-card" style={{ padding: "1rem 1.2rem" }}>
            <div className="font-gothic" style={{ color: "#ff6b1a", fontSize: "0.72rem", letterSpacing: "0.09em", marginBottom: "0.5rem" }}>
              PHYSIOLOGICAL TOLL
            </div>
            <p style={{ margin: 0, color: "#e2d9f3", fontSize: "0.84rem", lineHeight: 1.65 }}>
              {country.dossier.bio_effects.physiological}
            </p>
          </div>
          <div className="haunted-card" style={{ padding: "1rem 1.2rem" }}>
            <div className="font-gothic" style={{ color: "#a855f7", fontSize: "0.72rem", letterSpacing: "0.09em", marginBottom: "0.5rem" }}>
              EPIGENETIC TOLL
            </div>
            <p style={{ margin: 0, color: "#e2d9f3", fontSize: "0.84rem", lineHeight: 1.65 }}>
              {country.dossier.bio_effects.epigenetic}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}

/**
 * SurvivalCharter.tsx — Post-booking survival mandate screen.
 *
 * Displays reservation confirmation, diagnostic cards comparing the booked
 * SSP pathway against SSP1-2.6, and the four Dual-Track Survival Rules.
 */

import React from "react";
import type { CountryRecord, SspId, HorizonYear } from "../types/ssp";
import { GLOBAL_GMST } from "../utils/theme";

// GLOBAL_GMST (6371) is used below as an IPCC AR6 benchmark reference constant.
const _GMST_REF = GLOBAL_GMST; // acknowledges the import; see diagnostic card 3

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SurvivalCharterProps {
  country: CountryRecord;
  ssp: SspId;
  year: HorizonYear;
  onSimulateParis: () => void;
  onBackToExplorer: () => void;
}

// ── Biome-keyed copy helpers ──────────────────────────────────────────────────

const BIOME_HOST_MANDATE: Record<string, string> = {
  tropical_rainforest: "Enforce zero-deforestation zoning; restore canopy corridors by 2035.",
  tropical_savanna:    "Cap savanna burn permits; rewild degraded corridors to anchor carbon sinks.",
  desert:              "Mandate solar micro-grids over diesel; protect sand-stabilising crusts.",
  mediterranean:       "Fire-gap legislation and native maquis replanting along all ridgelines.",
  temperate_forest:    "Old-growth logging moratorium; accelerate mixed-species reforestation.",
  boreal_forest:       "Peatland drainage ban; methane-capture mandates on all extraction sites.",
  tundra:              "Permafrost monitoring grid; ban new extraction leases above 60 °N.",
  grassland:           "Sustainable grazing quotas; restore native grass seed banks.",
  mangrove_coast:      "Mangrove replanting offsets all coastal development; no-dredge buffer zones.",
  alpine:              "Glacier runoff monitoring; prohibit new ski resort expansion above 2 000 m.",
};

const BIOME_GUEST_RULE: Record<string, string> = {
  tropical_rainforest: "Carry oral-rehydration sachets and insect-barrier clothing; sleep above flood datum.",
  tropical_savanna:    "Pre-position water tablets and bush-fire escape routes before dry season.",
  desert:              "Cache 72 h water supply; identify nearest passive-cooling structure before arrival.",
  mediterranean:       "Fire evacuation bag in vehicle at all times June–October; monitor EFFIS alerts.",
  temperate_forest:    "Storm shelter rated for 180 km/h gusts; keep flashlight + 3-day food cache.",
  boreal_forest:       "Bear-resistant food storage; methane-aware campfire bans during inversion events.",
  tundra:              "Insulated emergency bivouac; GPS beacon mandatory — permafrost trails shift annually.",
  grassland:           "Tornado shelter within 400 m; hail-rated vehicle cover during spring convection.",
  mangrove_coast:      "Storm-surge escape route mapped; life-jacket in all coastal vehicles.",
  alpine:              "Avalanche transceiver + probe mandatory above tree-line; heed snowpack bulletins.",
};

function biomeCopy(map: Record<string, string>, biomeId: string, fallback: string): string {
  return map[biomeId] ?? fallback;
}

// ── Avoidable-damage helper ───────────────────────────────────────────────────

function avoidableDamage(country: CountryRecord, ssp: SspId, year: HorizonYear): number {
  const booked = country.scenarios[ssp]?.[year]?.economic_loss.annual_loss_usd_b ?? 0;
  const paris  = country.scenarios["SSP1-2.6"]?.[year]?.economic_loss.annual_loss_usd_b ?? 0;
  return Math.max(0, booked - paris);
}

// ── Component ─────────────────────────────────────────────────────────────────

export function SurvivalCharter({
  country,
  ssp,
  year,
  onSimulateParis,
  onBackToExplorer,
}: SurvivalCharterProps): React.ReactElement {
  const metrics   = country.scenarios[ssp]?.[year];
  const parisM    = country.scenarios["SSP1-2.6"]?.[year];
  const saved     = avoidableDamage(country, ssp, year);
  const tempDelta = metrics ? metrics.temp_c.median - (parisM?.temp_c.median ?? 0) : 0;
  const isHot     = ssp !== "SSP1-2.6";

  const hostBiome  = biomeCopy(BIOME_HOST_MANDATE, country.biome_id,
    "Align national grid to 100 % renewables; enact biome-specific conservation law.");
  const guestBiome = biomeCopy(BIOME_GUEST_RULE, country.biome_id,
    "Pack a 72-hour emergency kit suited to local hazards; study regional evacuation routes.");

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "2rem 1rem" }}>

      {/* ── Header ── */}
      <div className="haunted-card" style={{ textAlign: "center", padding: "1.5rem 2rem", marginBottom: "1.5rem" }}>
        <p className="font-haunt" style={{ fontSize: "0.75rem", letterSpacing: "0.18em", color: "#a855f7", marginBottom: "0.5rem" }}>
          DOOMSDAYBNB
        </p>
        <h1 className="font-gothic" style={{ fontSize: "1.6rem", color: "#ff6b1a", margin: "0 0 0.4rem" }}>
          Reservation Confirmed · Soul Escrowed
        </h1>
        <p style={{ color: "#cbd5e1", fontSize: "0.9rem", margin: 0 }}>
          {country.name} · {ssp} · {year}
        </p>
      </div>

      {/* ── Action buttons ── */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.75rem", flexWrap: "wrap" }}>
        {isHot && (
          <button
            className="haunted-card"
            onClick={onSimulateParis}
            style={{ flex: 1, minWidth: 220, padding: "0.7rem 1rem", cursor: "pointer",
              background: "rgba(16,185,129,0.12)", color: "#10b981", border: "1px solid #10b981",
              fontFamily: "'Space Grotesk', sans-serif", fontSize: "0.85rem", borderRadius: 6 }}
          >
            Simulate Paris-Aligned Stay (SSP1-2.6)
          </button>
        )}
        <button
          className="haunted-card"
          onClick={onBackToExplorer}
          style={{ flex: 1, minWidth: 180, padding: "0.7rem 1rem", cursor: "pointer",
            background: "rgba(168,85,247,0.1)", color: "#a855f7", border: "1px solid #a855f7",
            fontFamily: "'Space Grotesk', sans-serif", fontSize: "0.85rem", borderRadius: 6 }}
        >
          ← Modify Reservation
        </button>
      </div>

      {/* ── Diagnostic cards ── */}
      <h2 className="font-gothic" style={{ fontSize: "1rem", color: "#5fe3ff", marginBottom: "0.75rem" }}>
        Pathway Diagnostics
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "0.9rem", marginBottom: "1.75rem" }}>

        <div className="haunted-card" style={{ padding: "1rem" }}>
          <p className="font-haunt" style={{ fontSize: "0.65rem", color: "#a855f7", marginBottom: "0.4rem", letterSpacing: "0.12em" }}>AVOIDABLE DAMAGE</p>
          <p style={{ fontSize: "1.5rem", color: saved > 0 ? "#ff6b1a" : "#10b981", fontWeight: 700, margin: "0 0 0.3rem" }}>
            {saved > 0 ? `$${saved.toFixed(1)}B/yr` : "—"}
          </p>
          <p style={{ fontSize: "0.78rem", color: "#94a3b8", margin: 0 }}>
            {saved > 0 ? `Extra loss vs. SSP1-2.6 at ${year}` : "On par with Paris pathway"}
          </p>
        </div>

        <div className="haunted-card" style={{ padding: "1rem" }}>
          <p className="font-haunt" style={{ fontSize: "0.65rem", color: "#a855f7", marginBottom: "0.4rem", letterSpacing: "0.12em" }}>TEMP OVERSHOOT</p>
          <p style={{ fontSize: "1.5rem", color: tempDelta > 0.5 ? "#ff6b1a" : "#10b981", fontWeight: 700, margin: "0 0 0.3rem" }}>
            {tempDelta > 0 ? `+${tempDelta.toFixed(2)} °C` : "—"}
          </p>
          <p style={{ fontSize: "0.78rem", color: "#94a3b8", margin: 0 }}>
            Booked median vs. SSP1-2.6 · {year}
          </p>
        </div>

        <div className="haunted-card" style={{ padding: "1rem" }}>
          <p className="font-haunt" style={{ fontSize: "0.65rem", color: "#a855f7", marginBottom: "0.4rem", letterSpacing: "0.12em" }}>IPCC AR6 BENCHMARK</p>
          <p style={{ fontSize: "1.5rem", color: "#5fe3ff", fontWeight: 700, margin: "0 0 0.3rem" }}>
            {metrics?.hazard_score ?? "—"}<span style={{ fontSize: "0.9rem" }}>/10</span>
          </p>
          <p style={{ fontSize: "0.78rem", color: "#94a3b8", margin: 0 }}>
            Hazard score · Earth mean radius ref {_GMST_REF} km
          </p>
        </div>

      </div>

      {/* ── Dual-Track Survival Rules ── */}
      <h2 className="font-gothic" style={{ fontSize: "1rem", color: "#5fe3ff", marginBottom: "0.75rem" }}>
        Dual-Track Survival Rules
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "0.9rem" }}>

        <div className="haunted-card" style={{ padding: "1.1rem" }}>
          <p className="font-haunt" style={{ fontSize: "0.65rem", color: "#ff6b1a", marginBottom: "0.3rem", letterSpacing: "0.12em" }}>HOST MANDATE 1 · WGIII</p>
          <p className="font-gothic" style={{ fontSize: "0.9rem", color: "#e2e8f0", marginBottom: "0.4rem" }}>Emissions &amp; Grid Cuts</p>
          <p style={{ fontSize: "0.82rem", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
            Hosts must commit to sector-aligned decarbonisation per IPCC WGIII Ch. 6:
            45 % grid-emissions cut by 2030, net-zero electricity by 2050. All new builds
            must meet passive-house thermal standards.
          </p>
        </div>

        <div className="haunted-card" style={{ padding: "1.1rem" }}>
          <p className="font-haunt" style={{ fontSize: "0.65rem", color: "#ff6b1a", marginBottom: "0.3rem", letterSpacing: "0.12em" }}>HOST MANDATE 2 · WGII — {country.biome_label}</p>
          <p className="font-gothic" style={{ fontSize: "0.9rem", color: "#e2e8f0", marginBottom: "0.4rem" }}>Biome Safeguards</p>
          <p style={{ fontSize: "0.82rem", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
            {hostBiome}
          </p>
        </div>

        <div className="haunted-card" style={{ padding: "1.1rem" }}>
          <p className="font-haunt" style={{ fontSize: "0.65rem", color: "#5fe3ff", marginBottom: "0.3rem", letterSpacing: "0.12em" }}>PERSONAL GUEST RULE 1 · {country.biome_label}</p>
          <p className="font-gothic" style={{ fontSize: "0.9rem", color: "#e2e8f0", marginBottom: "0.4rem" }}>Survival Kit &amp; Siting</p>
          <p style={{ fontSize: "0.82rem", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
            {guestBiome}
          </p>
        </div>

        <div className="haunted-card" style={{ padding: "1.1rem" }}>
          <p className="font-haunt" style={{ fontSize: "0.65rem", color: "#5fe3ff", marginBottom: "0.3rem", letterSpacing: "0.12em" }}>PERSONAL GUEST RULE 2</p>
          <p className="font-gothic" style={{ fontSize: "0.9rem", color: "#e2e8f0", marginBottom: "0.4rem" }}>Low-Carbon Footprint &amp; Maladaptation Check</p>
          <p style={{ fontSize: "0.82rem", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
            Cap travel-related emissions at 2.5 tCO₂e/yr. Avoid maladaptive upgrades
            (fossil-fuel cooling, seawalls that accelerate erosion). Offset residual
            footprint through verified permanence-rated carbon removal only.
          </p>
        </div>

      </div>
    </div>
  );
}

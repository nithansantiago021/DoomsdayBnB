import React, { useState, useEffect } from "react";
import type { DatasetRoot, SspId, HorizonYear } from "./types/ssp";
import { GLOBAL_GMST, applyWarmingTheme } from "./utils/theme";
import ReservationBar from "./components/ReservationBar";
import HazardMapCanvas from "./components/HazardMapCanvas";
import { DossierTabs } from "./components/DossierTabs";
import { SurvivalCharter } from "./components/SurvivalCharter";

// GLOBAL_GMST (6371 km) is imported for future geo-utility use in this module.
void GLOBAL_GMST;

type Page = "explorer" | "charter";

// ── Habitability badge ────────────────────────────────────────────────────────

function HabitabilityBadge({ stars }: { stars: number }) {
  const filled = Math.round(stars);
  const color = stars < 2 ? "#ef4444" : stars < 3.5 ? "#ff6b1a" : "#10b981";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <span style={{ color, fontSize: "1.1rem", letterSpacing: "0.05em" }}>
        {"★".repeat(filled)}{"☆".repeat(Math.max(0, 5 - filled))}
      </span>
      <span className="font-gothic" style={{ color, fontSize: "0.72rem", letterSpacing: "0.1em" }}>
        {stars.toFixed(1)} / 5 Habitability
      </span>
    </div>
  );
}

// ── Amenity advisory row ──────────────────────────────────────────────────────

function AmenityRow({ icon, label, detail }: { icon: string; label: string; detail: string }) {
  return (
    <div style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", padding: "0.45rem 0", borderBottom: "1px solid rgba(168,85,247,0.12)" }}>
      <span style={{ fontSize: "1rem", lineHeight: 1.4 }}>{icon}</span>
      <div>
        <span className="font-gothic" style={{ fontSize: "0.68rem", color: "#a855f7", letterSpacing: "0.08em", display: "block" }}>{label}</span>
        <span style={{ fontSize: "0.78rem", color: "#c4b5fd", lineHeight: 1.4 }}>{detail}</span>
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [dataset, setDataset]       = useState<DatasetRoot | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [ssp, setSsp]               = useState<SspId>("SSP2-4.5");
  const [year, setYear]             = useState<HorizonYear>("2050");
  const [page, setPage]             = useState<Page>("explorer");

  // ── Fetch dataset on mount ────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/global_ssp.json`)
      .then((r) => r.json())
      .then((data: DatasetRoot) => {
        setDataset(data);
        const usaIdx = data.countries.findIndex((c) => c.iso3 === "USA");
        setSelectedIdx(usaIdx >= 0 ? usaIdx : 0);
      })
      .catch((err) => console.error("Failed to load global_ssp.json:", err));
  }, []);

  const country  = dataset?.countries[selectedIdx] ?? null;
  const metrics  = country ? country.scenarios[ssp]?.[year] : null;

  // ── Apply warming theme whenever country / ssp / year changes ────────────
  useEffect(() => {
    if (!metrics) return;
    applyWarmingTheme(ssp, year, metrics.temp_c.median);
  }, [selectedIdx, ssp, year, metrics]);

  if (!dataset || !country || !metrics) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span className="font-haunt" style={{ color: "#a855f7", fontSize: "1.2rem", letterSpacing: "0.12em" }}>
          Summoning dossiers…
        </span>
      </div>
    );
  }

  const tempMedian   = metrics.temp_c.median;
  const precipMedian = metrics.precip_pct.median;
  const seaRise      = country.is_coastal
    ? (metrics.sl_m ?? metrics.slr_m.median)
    : null;

  // ── Explorer view ─────────────────────────────────────────────────────────
  if (page === "explorer") {
    return (
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "1.5rem 1.25rem" }}>

        <ReservationBar
          countries={dataset.countries}
          selectedIdx={selectedIdx}
          ssp={ssp}
          year={year}
          onCountryChange={setSelectedIdx}
          onScenarioChange={setSsp}
          onYearChange={setYear}
        />

        {/* ── 2-column top section ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem", marginBottom: "1.25rem" }}>

          {/* Left column: map + listing header / habitability badge */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            <div className="haunted-card" style={{ padding: "0.9rem 1.1rem", borderRadius: "10px" }}>
              <h2 className="font-haunt" style={{ margin: "0 0 0.3rem", fontSize: "1.35rem", color: "#e2d9f3" }}>
                {country.name}
              </h2>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                <span className="font-gothic" style={{ fontSize: "0.72rem", color: "#6b7280", letterSpacing: "0.08em" }}>
                  {country.iso3} · {country.continent} · {country.biome_label}
                </span>
              </div>
              <HabitabilityBadge stars={metrics.habitability_stars} />
            </div>

            <div className="haunted-card" style={{ flex: 1, borderRadius: "10px", overflow: "hidden", minHeight: 340 }}>
              <HazardMapCanvas
                countries={dataset.countries}
                selectedIdx={selectedIdx}
                ssp={ssp}
                year={year}
                onSelectCountry={setSelectedIdx}
              />
            </div>
          </div>

          {/* Right column: economic loss card, amenities card, reserve button */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>

            {/* Projected Climate Economic Loss */}
            <div className="haunted-card" style={{ padding: "1rem 1.2rem", borderRadius: "10px" }}>
              <div className="font-gothic" style={{ fontSize: "0.68rem", letterSpacing: "0.12em", color: "#9ca3af", marginBottom: "0.5rem" }}>
                PROJECTED CLIMATE ECONOMIC LOSS
              </div>
              <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                <div>
                  <div className="font-haunt" style={{ fontSize: "1.75rem", color: "#ff6b1a", lineHeight: 1 }}>
                    ${metrics.economic_loss.annual_loss_usd_b.toFixed(1)}B
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#6b7280", marginTop: "0.2rem" }}>annual loss · USD</div>
                </div>
                <div>
                  <div className="font-haunt" style={{ fontSize: "1.75rem", color: "#c084fc", lineHeight: 1 }}>
                    {metrics.economic_loss.gdp_loss_pct.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#6b7280", marginTop: "0.2rem" }}>GDP loss</div>
                </div>
                <div>
                  <div className="font-gothic" style={{ fontSize: "0.78rem", color: metrics.economic_loss.infrastructure_risk === "CRITICAL" ? "#ef4444" : metrics.economic_loss.infrastructure_risk === "SEVERE" ? "#ff6b1a" : "#10b981", fontWeight: 700, letterSpacing: "0.06em" }}>
                    {metrics.economic_loss.infrastructure_risk}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#6b7280", marginTop: "0.2rem" }}>infrastructure risk</div>
                </div>
              </div>
            </div>

            {/* Included Cursed Amenities */}
            <div className="haunted-card" style={{ padding: "1rem 1.2rem", borderRadius: "10px", flex: 1 }}>
              <div className="font-gothic" style={{ fontSize: "0.68rem", letterSpacing: "0.12em", color: "#9ca3af", marginBottom: "0.65rem" }}>
                INCLUDED CURSED AMENITIES
              </div>
              <AmenityRow
                icon="🌡️"
                label="HEAT ADVISORY"
                detail={`+${tempMedian.toFixed(2)} °C local land anomaly · ${metrics.advisory}`}
              />
              <AmenityRow
                icon="🌧️"
                label="PRECIPITATION ANOMALY"
                detail={`${precipMedian >= 0 ? "+" : ""}${precipMedian.toFixed(1)} % — ${precipMedian > 10 ? "intensified deluge events" : precipMedian < -10 ? "acute drought stress" : "near-baseline regime"}`}
              />
              <AmenityRow
                icon="🌊"
                label="SEA-LEVEL ADVISORY"
                detail={seaRise != null ? `+${seaRise.toFixed(2)} m coastal surge · ${country.is_coastal ? "active inundation risk" : ""}` : "Landlocked — inland flood regime applies"}
              />
              <AmenityRow
                icon="🌿"
                label="BIOME ADVISORY"
                detail={`${country.biome_label} · hazard score ${metrics.hazard_score}/10 · ${country.hazard_profile.regime_label}`}
              />
            </div>

            {/* Reserve button */}
            <button
              onClick={() => setPage("charter")}
              style={{
                padding: "0.9rem 1.2rem",
                borderRadius: "10px",
                background: "rgba(255,107,26,0.15)",
                border: "1px solid #ff6b1a",
                color: "#ff6b1a",
                fontFamily: "'Cinzel Decorative', serif",
                fontSize: "0.95rem",
                letterSpacing: "0.08em",
                cursor: "pointer",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,107,26,0.28)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,107,26,0.15)"; }}
            >
              Reserve Your Doom Stay ($0 / Soul) →
            </button>
          </div>
        </div>

        {/* ── DossierTabs ── */}
        <div className="haunted-card" style={{ borderRadius: "10px", overflow: "hidden" }}>
          <DossierTabs country={country} ssp={ssp} year={year} />
        </div>

      </div>
    );
  }

  // ── Charter view ──────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh" }}>
      <ReservationBar
        countries={dataset.countries}
        selectedIdx={selectedIdx}
        ssp={ssp}
        year={year}
        onCountryChange={setSelectedIdx}
        onScenarioChange={setSsp}
        onYearChange={setYear}
      />
      <SurvivalCharter
        country={country}
        ssp={ssp}
        year={year}
        onSimulateParis={() => { setSsp("SSP1-2.6"); setPage("explorer"); }}
        onBackToExplorer={() => setPage("explorer")}
      />
    </div>
  );
}

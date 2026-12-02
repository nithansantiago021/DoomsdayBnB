import React from "react";
import { CountryRecord, SspId, HorizonYear } from "../types/ssp";

// ── Props ─────────────────────────────────────────────────────────────────────

export interface ReservationBarProps {
  countries: CountryRecord[];
  selectedIdx: number;
  ssp: SspId;
  year: HorizonYear;
  onCountryChange: (idx: number) => void;
  onScenarioChange: (ssp: SspId) => void;
  onYearChange: (year: HorizonYear) => void;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const SSP_OPTIONS: { value: SspId; label: string }[] = [
  { value: "SSP1-2.6", label: "SSP1-2.6 — Low Emissions" },
  { value: "SSP2-4.5", label: "SSP2-4.5 — Intermediate" },
  { value: "SSP3-7.0", label: "SSP3-7.0 — High Emissions" },
  { value: "SSP5-8.5", label: "SSP5-8.5 — Fossil-Fuelled" },
];

const HORIZON_YEARS: HorizonYear[] = ["2030", "2050", "2100"];

// ── Styles (inline; avoids external CSS dependency for self-contained component) ──

const selectStyle: React.CSSProperties = {
  width: "100%",
  background: "#120d1d",
  color: "#e2d9f3",
  border: "1px solid rgba(168, 85, 247, 0.35)",
  borderRadius: "6px",
  padding: "8px 10px",
  fontSize: "0.85rem",
  fontFamily: "'Space Grotesk', sans-serif",
  cursor: "pointer",
  outline: "none",
  appearance: "none",
  WebkitAppearance: "none",
};

const slotLabelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.68rem",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: "#a855f7",
  marginBottom: "6px",
  fontFamily: "'Cinzel Decorative', serif",
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function ReservationBar({
  countries,
  selectedIdx,
  ssp,
  year,
  onCountryChange,
  onScenarioChange,
  onYearChange,
}: ReservationBarProps) {
  const totalStays = countries.length;

  return (
    <header
      className="haunted-card"
      style={{
        padding: "18px 24px 20px",
        marginBottom: "24px",
        borderRadius: "12px",
      }}
    >
      {/* ── Brand row ───────────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "18px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: "12px" }}>
          <span
            className="font-drip brand-pumpkin"
            style={{ fontSize: "2rem", lineHeight: 1 }}
          >
            🎃
          </span>
          <h1
            className="font-drip brand-pumpkin"
            style={{ fontSize: "1.75rem", margin: 0, lineHeight: 1 }}
          >
            DoomsdayBnB
          </h1>
          <span
            className="font-gothic"
            style={{
              fontSize: "0.95rem",
              color: "#a855f7",
              letterSpacing: "0.06em",
            }}
          >
            Haunted Climate Retreats
          </span>
        </div>

        {/* Inhabited stays badge */}
        <div
          style={{
            background: "rgba(255, 107, 26, 0.15)",
            border: "1px solid #ff6b1a",
            borderRadius: "999px",
            padding: "4px 14px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <span style={{ fontSize: "1rem" }}>🌍</span>
          <span
            className="font-gothic brand-pumpkin"
            style={{ fontSize: "0.82rem", fontWeight: 600 }}
          >
            {totalStays} Inhabited Stays
          </span>
        </div>
      </div>

      {/* ── Booking slots ───────────────────────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "14px",
        }}
      >
        {/* Slot 1 — Destination */}
        <div className="booking-slot">
          <label style={slotLabelStyle}>☠ Destination</label>
          <select
            style={selectStyle}
            value={selectedIdx}
            onChange={(e) => onCountryChange(Number(e.target.value))}
            aria-label="Select destination country"
          >
            {countries.map((c, i) => (
              <option key={c.iso3} value={i}>
                {c.name} ({c.iso3})
              </option>
            ))}
          </select>
        </div>

        {/* Slot 2 — Scenario */}
        <div className="booking-slot">
          <label style={slotLabelStyle}>🔥 Scenario</label>
          <select
            style={selectStyle}
            value={ssp}
            onChange={(e) => onScenarioChange(e.target.value as SspId)}
            aria-label="Select climate scenario"
          >
            {SSP_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Slot 3 — Time Horizon */}
        <div className="booking-slot">
          <label style={slotLabelStyle}>⏳ Time Horizon</label>
          <div style={{ display: "flex", gap: "8px" }}>
            {HORIZON_YEARS.map((y) => {
              const active = y === year;
              return (
                <button
                  key={y}
                  onClick={() => onYearChange(y)}
                  aria-pressed={active}
                  style={{
                    flex: 1,
                    padding: "7px 0",
                    borderRadius: "999px",
                    border: active
                      ? "1px solid #ff6b1a"
                      : "1px solid rgba(168, 85, 247, 0.35)",
                    background: active
                      ? "rgba(255, 107, 26, 0.18)"
                      : "#120d1d",
                    color: active ? "#ff6b1a" : "#c4b5d8",
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: "0.82rem",
                    fontWeight: active ? 700 : 400,
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                  }}
                >
                  {y}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}

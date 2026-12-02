/**
 * theme.ts — DoomsdayBnB dynamic warming theme utilities
 *
 * Applies progressive twilight-violet → crimson-ember UI tints driven by
 * SSP scenario, horizon year, and local temperature anomaly.
 * Readability guardrail: warming tint touches only the page radial background,
 * .haunted-card borders/glows, and #hazard-hud border — card interiors stay dark.
 */

import type { SspId, HorizonYear } from "../types/ssp";

// ── Global constants ──────────────────────────────────────────────────────────

/** Mean radius of the Earth in kilometres (used by haversineKm). */
export const GLOBAL_GMST = 6371;

/**
 * Per-SSP spatial footprint multiplier (unitless, relative to SSP1-2.6 = 1.0).
 * Scales geographic hazard overlays so higher-emission scenarios cover a wider
 * affected area on the map canvas.
 */
export const SSP_FOOTPRINT_MULT: Record<SspId, number> = {
  "SSP1-2.6": 1.00,
  "SSP2-4.5": 1.28,
  "SSP3-7.0": 1.61,
  "SSP5-8.5": 2.00,
};

/**
 * Base warmth weight per SSP (0–1 scale).
 * Drives the twilight-violet → crimson-ember palette shift in applyWarmingTheme.
 *   SSP1-2.6 → mostly violet twilight
 *   SSP5-8.5 → full crimson-ember
 */
export const SSP_WARMTH: Record<SspId, number> = {
  "SSP1-2.6": 0.12,
  "SSP2-4.5": 0.38,
  "SSP3-7.0": 0.68,
  "SSP5-8.5": 1.00,
};

// ── Internal colour helpers ───────────────────────────────────────────────────

/** Clamp a number to [min, max]. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Interpolate between two [r, g, b] triplets.
 * t = 0 → a, t = 1 → b.
 */
function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const b_ = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${b_})`;
}

// Palette anchors (from costume_theme.md)
// Cool end: Spectral Violet #a855f7  → rgb(168, 85, 247)
// Warm end:  Pumpkin Ember  #ff6b1a  → rgb(255, 107, 26)
const COOL_RGB: [number, number, number] = [168, 85, 247];
const WARM_RGB: [number, number, number] = [255, 107, 26];

// Surge Cyan accent for card glows at the cool end: #5fe3ff → rgb(95, 227, 255)
const CYAN_RGB: [number, number, number] = [95, 227, 255];

/**
 * Derive per-channel colour values for a computed warmth level.
 * Returns the accent colour used for borders/glows (violet–cyan → ember).
 */
function accentForWarmth(w: number): string {
  // 0–0.4: blend cyan into violet; 0.4–1.0: blend violet into ember
  if (w <= 0.4) {
    const t = w / 0.4;
    return lerpRgb(CYAN_RGB, COOL_RGB, t);
  }
  const t = (w - 0.4) / 0.6;
  return lerpRgb(COOL_RGB, WARM_RGB, t);
}

// ── Horizon year modifier map ─────────────────────────────────────────────────

const YEAR_BOOST: Record<HorizonYear, number> = {
  "2030": -0.04,
  "2050":  0.05,
  "2100":  0.14,
};

// ── Exported functions ────────────────────────────────────────────────────────

/**
 * Apply a warming-driven visual theme to document.body, .haunted-card elements,
 * and #hazard-hud.
 *
 * @param ssp            - SSP scenario identifier
 * @param year           - Horizon year
 * @param localAnomalyC  - Local temperature anomaly in °C above 1850–1900 baseline
 */
export function applyWarmingTheme(
  ssp: SspId,
  year: HorizonYear,
  localAnomalyC: number
): void {
  const baseWarm  = SSP_WARMTH[ssp];
  const yearBoost = YEAR_BOOST[year];
  const anomBoost = clamp((localAnomalyC - 1.5) * 0.04, 0, 0.16);
  const w         = clamp(baseWarm + yearBoost + anomBoost, 0.05, 1.0);

  const accent      = accentForWarmth(w);
  const glowAlpha   = (0.25 + w * 0.45).toFixed(2);    // 0.25 → 0.70
  const borderAlpha = (0.55 + w * 0.35).toFixed(2);    // 0.55 → 0.90

  // ── Page radial background ─────────────────────────────────────────────────
  // Keeps deep obsidian #08060c base; shifts outer radial stop toward the accent.
  document.body.style.background = [
    `radial-gradient(ellipse at 50% 0%,`,
    `  ${accentForWarmth(w * 0.6).replace("rgb", "rgba").replace(")", `, ${(w * 0.18 + 0.06).toFixed(2)})`)} 0%,`,
    `  rgba(8, 6, 12, 0.98) 55%,`,
    `  #08060c 100%`,
    `)`,
  ].join(" ");

  // ── .haunted-card border and box-shadow ───────────────────────────────────
  // Card interiors are intentionally untouched (kept at rgba(20,15,31,0.94)).
  const cards = document.querySelectorAll<HTMLElement>(".haunted-card");
  const borderColor = accent.replace("rgb", "rgba").replace(")", `, ${borderAlpha})`);
  const glowColor   = accent.replace("rgb", "rgba").replace(")", `, ${glowAlpha})`);

  cards.forEach((card) => {
    card.style.border    = `1px solid ${borderColor}`;
    card.style.boxShadow = `0 0 ${Math.round(8 + w * 24)}px ${glowColor}, inset 0 1px 0 rgba(255,255,255,0.04)`;
  });

  // ── #hazard-hud border glow ───────────────────────────────────────────────
  const hud = document.querySelector<HTMLElement>("#hazard-hud");
  if (hud) {
    hud.style.borderColor = borderColor;
    hud.style.boxShadow   = `0 0 ${Math.round(6 + w * 18)}px ${glowColor}`;
  }
}

/**
 * Great-circle distance between two coordinates using the Haversine formula.
 *
 * @param lat1 - Latitude of point 1 in decimal degrees
 * @param lon1 - Longitude of point 1 in decimal degrees
 * @param lat2 - Latitude of point 2 in decimal degrees
 * @param lon2 - Longitude of point 2 in decimal degrees
 * @returns Distance in kilometres (R = 6371 km)
 */
export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R  = GLOBAL_GMST; // 6371 km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const φ1   = toRad(lat1);
  const φ2   = toRad(lat2);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.asin(Math.sqrt(a));
}

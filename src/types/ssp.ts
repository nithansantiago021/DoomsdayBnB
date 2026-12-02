// ── Primitive types ──────────────────────────────────────────────────────────
export type SspId        = "SSP1-2.6" | "SSP2-4.5" | "SSP3-7.0" | "SSP5-8.5";
export type HorizonYear  = "2030" | "2050" | "2100";
export type HazardRegime = "monsoon_cyclone" | "hurricane_tornado" | "heat_wildfire" | "hail_alpine";
export type InfrastructureRisk = "LOW" | "MODERATE" | "SEVERE" | "CRITICAL";

// ── Shared percentile envelopes ───────────────────────────────────────────────
/** Temperature anomaly (°C above 1850–1900 baseline) */
export interface RangeTemp   { p10: number; median: number; p90: number }
/** Precipitation anomaly (%) */
export interface RangePrecip { p10: number; median: number; p90: number }
/** Sea-level rise (m) */
export interface RangeSlr    { p17: number; median: number; p83: number }

// ── Scenario building blocks ──────────────────────────────────────────────────
export interface EconomicLoss {
  annual_loss_usd_b: number;
  gdp_loss_pct: number;
  infrastructure_risk: InfrastructureRisk;
}
export interface ScenarioMetrics {
  temp_c: RangeTemp;
  precip_pct: RangePrecip;
  slr_m: RangeSlr;
  /** Absolute sea level (m); present only for coastal countries */
  sl_m?: number;
  is_coastal?: boolean;
  hazard_score: number;
  habitability_stars: number;
  advisory: string;
  economic_loss: EconomicLoss;
}
export interface HazardProfile {
  regime: HazardRegime;
  regime_label: string;
  sea_level_surge_active: boolean;
  /** [lat, lon] cyclone-basin track vector; null for non-cyclone regimes */
  cyclone_basin_vec?: [number, number] | null;
}
// ── Dossier sub-types ─────────────────────────────────────────────────────────
export interface HotspotItem {
  zone: string;
  ecosystem: string;
  threat: string;
  bio_loss_2100_pct: number;
}

export interface ClippingItem {
  headline: string;
  period: string;
  summary: string;
  way_forward: string;
}

export interface BioEffects {
  physiological: string;
  epigenetic: string;
}

export interface DossierData {
  hotspots: HotspotItem[];
  clippings: ClippingItem[];
  class_impacts: { working_class: string; middle_class: string; upper_class: string };
  bio_effects: BioEffects;
}

// ── Top-level record types ────────────────────────────────────────────────────
export interface CountryRecord {
  iso3: string;
  name: string;
  continent: string;
  biome_id: string;
  biome_label: string;
  coordinates: [number, number];
  is_coastal: boolean;
  baseline_gdp_b: number;
  scenarios: Record<SspId, Record<HorizonYear, ScenarioMetrics>>;
  dossier: DossierData;
  hazard_profile: HazardProfile;
}

export interface DatasetRoot {
  metadata: {
    total_countries: number;
    baseline: string;
    geometry_source: string;
    science_basis: string;
  };
  countries: CountryRecord[];
}

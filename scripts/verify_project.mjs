import fs from "node:fs";
import path from "node:path";

const dataPath = path.resolve("public/data/global_ssp.json");
const raw = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

if (!Array.isArray(raw.countries) || raw.countries.length === 0) {
  throw new Error("global_ssp.json missing non-empty countries array");
}

const requiredSsps = ["SSP1-2.6", "SSP2-4.5", "SSP3-7.0", "SSP5-8.5"];
for (const c of raw.countries) {
  if (!c.iso3 || !Array.isArray(c.coordinates) || c.coordinates.length < 2) {
    throw new Error(`Invalid coordinates for country: ${JSON.stringify(c.iso3)}`);
  }
  if (!c.hazard_profile || !c.hazard_profile.regime) {
    throw new Error(`Missing hazard_profile.regime for ${c.iso3}`);
  }
  for (const ssp of requiredSsps) {
    if (!c.scenarios?.[ssp]?.["2050"]) {
      throw new Error(`Missing ${ssp} 2050 scenario for ${c.iso3}`);
    }
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

for (const file of walk("src")) {
  if (file.endsWith(".ts") || file.endsWith(".tsx")) {
    const lines = fs.readFileSync(file, "utf-8").split("\n").length;
    if (lines > 200) {
      console.warn(`[WARN] ${file} is ${lines} lines (target: 150-180 lines)`);
    }
  }
}

console.log(`OK: Verified ${raw.countries.length} countries in global_ssp.json.`);

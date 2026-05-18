import fs from "fs";
import path from "path";

const inputFile = "/home/cdc/dash/nevara_solutions/sky-greeter/airports.json";
const trimmedFile = "airports_trimmed.json";
const outputDir = "airports_by_country";

if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

const raw = fs.readFileSync(inputFile, "utf8");
const jsonStr = raw.trim().startsWith("[") ? raw : `[${raw.trim().replace(/,$/, "")}]`;
const data = JSON.parse(jsonStr);

console.log(`Loaded ${data.length.toLocaleString()} airports.`);

const trimmed = data
  .filter(a => (a.iata_code && a.iata_code.length === 3) || (a.icao_code && a.icao_code.length === 4))
  .map(a => ({
    name: a.name,
    city: a.municipality,
    country: a.iso_country,
    iata: a.iata_code || null,
    icao: a.icao_code || null,
    lat: +a.latitude_deg,
    lon: +a.longitude_deg,
  }));

fs.writeFileSync(trimmedFile, JSON.stringify(trimmed));
console.log(`✅ Trimmed file written: ${trimmedFile} (${trimmed.length} records)`);

const byCountry = {};
for (const a of trimmed) {
  const code = a.country || "UNKNOWN";
  (byCountry[code] ??= []).push(a);
}

for (const [country, list] of Object.entries(byCountry)) {
  const outPath = path.join(outputDir, `${country}.json`);
  fs.writeFileSync(outPath, JSON.stringify(list));
}

console.log(`✅ Split into ${Object.keys(byCountry).length} country files in ${outputDir}/`);

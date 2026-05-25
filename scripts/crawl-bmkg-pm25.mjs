import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const BMKG_PM25_URL = "https://www.bmkg.go.id/kualitas-udara/pm25/";

const currentFile = fileURLToPath(import.meta.url);
const __dirname = dirname(currentFile);
const projectRoot = resolve(__dirname, "..");

if (process.argv[1] && resolve(process.argv[1]) === currentFile) {
  const output = getArgValue("--out") ?? "data/bmkg_pm25_live.json";
  const result = await crawlBmkgPm25();
  const target = resolve(projectRoot, output);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  console.log(`Saved ${result.records.length} BMKG PM2.5 records to ${output}`);
}

export async function crawlBmkgPm25(fetchImpl = globalThis.fetch) {
  const response = await fetchImpl(BMKG_PM25_URL, {
    headers: {
      "user-agent": "Mozilla/5.0 academic fuzzy logic project",
      accept: "text/html,application/xhtml+xml"
    }
  });

  if (!response.ok) {
    throw new Error(`BMKG request failed with HTTP ${response.status}`);
  }

  const html = await response.text();
  const records = parseBmkgPm25Html(html);

  return {
    sourceName: "BMKG - Konsentrasi Partikulat PM2.5",
    sourceUrl: BMKG_PM25_URL,
    snapshotAt: new Date().toISOString(),
    records
  };
}

export function parseBmkgPm25Html(html) {
  const match = html.match(/<script[^>]*id=["']__NUXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!match) {
    throw new Error("Nuxt data payload not found in BMKG HTML");
  }

  const payload = JSON.parse(match[1]);
  const records = payload
    .filter((item) => item && typeof item === "object" && !Array.isArray(item) && "LOKASI" in item && "PM25" in item)
    .map((item) => ({
      fileName: readRef(payload, item.nama_file),
      location: readRef(payload, item.LOKASI),
      hour: formatHour(readRef(payload, item.JAM)),
      pm25: Number(readRef(payload, item.PM25)),
      condition: readRef(payload, item.KONDISI),
      lat: Number(readRef(payload, item.LAT)),
      lon: Number(readRef(payload, item.LON))
    }))
    .filter((item) => item.location && Number.isFinite(item.pm25))
    .sort((a, b) => b.pm25 - a.pm25);

  if (records.length === 0) {
    throw new Error("No BMKG PM2.5 records could be parsed");
  }

  return records;
}

function readRef(payload, ref) {
  if (typeof ref === "number") return payload[ref];
  return ref;
}

function formatHour(value) {
  if (typeof value === "number") return `${String(value).padStart(2, "0")}.00 WIB`;
  if (/^\d+$/.test(String(value))) return `${String(value).padStart(2, "0")}.00 WIB`;
  return value ?? "-";
}

function getArgValue(name) {
  const index = process.argv.indexOf(name);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

import test from "node:test";
import assert from "node:assert/strict";
import { parseBmkgPm25Html } from "../scripts/crawl-bmkg-pm25.mjs";

test("parseBmkgPm25Html extracts PM2.5 records from Nuxt payload", () => {
  const payload = [
    ["ShallowReactive", 1],
    {},
    [],
    { nama_file: 4, LOKASI: 5, JAM: 6, PM25: 7, KONDISI: 8, LAT: 9, LON: 10 },
    "pm25_kmy3.xml",
    "Kemayoran",
    14,
    33.4,
    "Sedang",
    "-6.15599",
    "106.84251"
  ];

  const html = `<html><body><script type="application/json" id="__NUXT_DATA__">${JSON.stringify(payload)}</script></body></html>`;
  const records = parseBmkgPm25Html(html);

  assert.equal(records.length, 1);
  assert.equal(records[0].location, "Kemayoran");
  assert.equal(records[0].hour, "14.00 WIB");
  assert.equal(records[0].pm25, 33.4);
  assert.equal(records[0].condition, "Sedang");
});

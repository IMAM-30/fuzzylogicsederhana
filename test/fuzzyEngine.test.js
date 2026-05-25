import test from "node:test";
import assert from "node:assert/strict";
import { categorizePm25, evaluateRisk, trapezoid } from "../src/fuzzyEngine.js";

test("trapezoid returns full membership inside plateau", () => {
  assert.equal(trapezoid(10, [0, 5, 15, 20]), 1);
});

test("BMKG PM2.5 category follows official ranges used by the system", () => {
  assert.equal(categorizePm25(10).label, "Baik");
  assert.equal(categorizePm25(33.4).label, "Sedang");
  assert.equal(categorizePm25(83.2).label, "Tidak Sehat");
  assert.equal(categorizePm25(180).label, "Sangat Tidak Sehat");
  assert.equal(categorizePm25(300).label, "Berbahaya");
});

test("low PM2.5 with short light activity stays low risk", () => {
  const result = evaluateRisk({ pm25: 8, duration: 1, intensity: 1, sensitivity: 1 });
  assert.equal(result.riskLabel, "Aman");
  assert.ok(result.score < 30);
});

test("high PM2.5 with sensitive user escalates risk", () => {
  const result = evaluateRisk({ pm25: 90, duration: 4, intensity: 2, sensitivity: 3 });
  assert.equal(result.riskLabel, "Berbahaya");
  assert.ok(result.score > 75);
});

test("sensitivity increases score for the same environmental condition", () => {
  const normal = evaluateRisk({ pm25: 35, duration: 3, intensity: 2, sensitivity: 1 });
  const sensitive = evaluateRisk({ pm25: 35, duration: 3, intensity: 2, sensitivity: 3 });
  assert.ok(sensitive.score > normal.score);
});

export const PM25_CATEGORY_RANGES = [
  {
    label: "Baik",
    min: 0,
    max: 15.4,
    action: "Aktivitas normal."
  },
  {
    label: "Sedang",
    min: 15.5,
    max: 55.4,
    action: "Kelompok sensitif perlu membatasi aktivitas luar."
  },
  {
    label: "Tidak Sehat",
    min: 55.5,
    max: 150.4,
    action: "Kurangi aktivitas luar dan gunakan masker."
  },
  {
    label: "Sangat Tidak Sehat",
    min: 150.5,
    max: 250.4,
    action: "Hindari aktivitas luar dan gunakan masker N95/KF94 bila perlu keluar."
  },
  {
    label: "Berbahaya",
    min: 250.5,
    max: Infinity,
    action: "Tetap di dalam ruangan dan tutup ventilasi bila memungkinkan."
  }
];

export const INPUT_SETS = {
  pm25: {
    baik: [0, 0, 10, 15.4],
    sedang: [10, 15.5, 55.4, 70],
    tidakSehat: [55.5, 80, 150.4, 175],
    sangatTidakSehat: [150.5, 180, 250.4, 285],
    berbahaya: [250.5, 310, 500, 500]
  },
  duration: {
    singkat: [0, 0, 0.75, 2],
    sedang: [1, 3.5, 3.5, 6],
    lama: [4, 6, 24, 24]
  },
  intensity: {
    ringan: [1, 1, 1.15, 1.7],
    sedang: [1.3, 2, 2, 2.7],
    berat: [2.3, 2.85, 3, 3]
  },
  sensitivity: {
    normal: [1, 1, 1.15, 1.7],
    sensitif: [1.3, 2, 2, 2.7],
    sangatSensitif: [2.3, 2.85, 3, 3]
  }
};

export const OUTPUT_SETS = {
  aman: [0, 0, 18, 35],
  waspada: [25, 38, 48, 62],
  tidakDisarankan: [52, 66, 76, 88],
  berbahaya: [78, 90, 100, 100]
};

export const RISK_LEVELS = [
  {
    key: "aman",
    label: "Aman",
    max: 30,
    recommendation: "Aktivitas luar ruangan dapat dilakukan normal. Tetap pantau kualitas udara bila durasi bertambah."
  },
  {
    key: "waspada",
    label: "Waspada",
    max: 55,
    recommendation: "Aktivitas masih memungkinkan, tetapi batasi durasi dan perhatikan gejala seperti batuk, sesak, atau iritasi."
  },
  {
    key: "tidakDisarankan",
    label: "Tidak Disarankan",
    max: 75,
    recommendation: "Kurangi aktivitas luar ruangan. Gunakan masker N95/KF94 terutama untuk kelompok sensitif."
  },
  {
    key: "berbahaya",
    label: "Berbahaya",
    max: Infinity,
    recommendation: "Hindari aktivitas luar ruangan. Pindahkan aktivitas ke dalam ruangan dan ikuti informasi resmi kualitas udara."
  }
];

export const RULE_BASE = [
  rule("PM2.5 berbahaya", { pm25: "berbahaya" }, "berbahaya"),
  rule("PM2.5 sangat tidak sehat dan pengguna sangat sensitif", { pm25: "sangatTidakSehat", sensitivity: "sangatSensitif" }, "berbahaya"),
  rule("PM2.5 sangat tidak sehat dan aktivitas berat", { pm25: "sangatTidakSehat", intensity: "berat" }, "berbahaya"),
  rule("PM2.5 sangat tidak sehat dan durasi lama", { pm25: "sangatTidakSehat", duration: "lama" }, "berbahaya"),
  rule("PM2.5 sangat tidak sehat", { pm25: "sangatTidakSehat" }, "tidakDisarankan"),
  rule("PM2.5 tidak sehat dan pengguna sangat sensitif", { pm25: "tidakSehat", sensitivity: "sangatSensitif" }, "berbahaya"),
  rule("PM2.5 tidak sehat, aktivitas berat, durasi lama", { pm25: "tidakSehat", intensity: "berat", duration: "lama" }, "berbahaya"),
  rule("PM2.5 tidak sehat dan aktivitas berat", { pm25: "tidakSehat", intensity: "berat" }, "tidakDisarankan"),
  rule("PM2.5 tidak sehat dan durasi lama", { pm25: "tidakSehat", duration: "lama" }, "tidakDisarankan"),
  rule("PM2.5 tidak sehat", { pm25: "tidakSehat" }, "tidakDisarankan"),
  rule("PM2.5 sedang dan pengguna sangat sensitif", { pm25: "sedang", sensitivity: "sangatSensitif" }, "tidakDisarankan"),
  rule("PM2.5 sedang, aktivitas berat, durasi lama", { pm25: "sedang", intensity: "berat", duration: "lama" }, "tidakDisarankan"),
  rule("PM2.5 sedang dan aktivitas berat", { pm25: "sedang", intensity: "berat" }, "waspada"),
  rule("PM2.5 sedang dan durasi lama", { pm25: "sedang", duration: "lama" }, "waspada"),
  rule("PM2.5 sedang dan pengguna sensitif", { pm25: "sedang", sensitivity: "sensitif" }, "waspada"),
  rule("PM2.5 sedang", { pm25: "sedang" }, "waspada"),
  rule("PM2.5 baik, pengguna sangat sensitif, aktivitas berat", { pm25: "baik", sensitivity: "sangatSensitif", intensity: "berat" }, "waspada"),
  rule("PM2.5 baik, pengguna sangat sensitif, durasi lama", { pm25: "baik", sensitivity: "sangatSensitif", duration: "lama" }, "waspada"),
  rule("PM2.5 baik dan aktivitas berat durasi lama", { pm25: "baik", intensity: "berat", duration: "lama" }, "waspada"),
  rule("PM2.5 baik", { pm25: "baik" }, "aman")
];

function rule(label, when, then) {
  return { label, when, then };
}

export function clamp(value, min, max) {
  return Math.min(Math.max(Number(value), min), max);
}

export function trapezoid(x, [a, b, c, d]) {
  const value = Number(x);
  if (value < a || value > d) return 0;
  if (value >= b && value <= c) return 1;
  if (value >= a && value < b) return safeRatio(value - a, b - a);
  return safeRatio(d - value, d - c);
}

export function fuzzifyValue(value, sets) {
  return Object.fromEntries(
    Object.entries(sets).map(([key, points]) => [key, round(trapezoid(value, points), 4)])
  );
}

export function categorizePm25(pm25) {
  const numeric = Number(pm25);
  return PM25_CATEGORY_RANGES.find((range) => numeric >= range.min && numeric <= range.max) ?? PM25_CATEGORY_RANGES.at(-1);
}

export function evaluateRisk(input) {
  const normalized = {
    pm25: clamp(input.pm25, 0, 500),
    duration: clamp(input.duration, 0, 24),
    intensity: clamp(input.intensity, 1, 3),
    sensitivity: clamp(input.sensitivity, 1, 3)
  };

  const memberships = {
    pm25: fuzzifyValue(normalized.pm25, INPUT_SETS.pm25),
    duration: fuzzifyValue(normalized.duration, INPUT_SETS.duration),
    intensity: fuzzifyValue(normalized.intensity, INPUT_SETS.intensity),
    sensitivity: fuzzifyValue(normalized.sensitivity, INPUT_SETS.sensitivity)
  };

  const activatedRules = RULE_BASE.map((item) => {
    const degrees = Object.entries(item.when).map(([variable, setName]) => memberships[variable][setName] ?? 0);
    return {
      ...item,
      strength: round(Math.min(...degrees), 4)
    };
  }).filter((item) => item.strength > 0);

  const outputActivations = Object.fromEntries(Object.keys(OUTPUT_SETS).map((key) => [key, 0]));
  for (const activeRule of activatedRules) {
    outputActivations[activeRule.then] = Math.max(outputActivations[activeRule.then], activeRule.strength);
  }

  const score = defuzzifyCentroid(outputActivations);
  const riskLevel = RISK_LEVELS.find((level) => score <= level.max) ?? RISK_LEVELS.at(-1);
  const pm25Category = categorizePm25(normalized.pm25);

  return {
    input: normalized,
    score: round(score, 1),
    riskKey: riskLevel.key,
    riskLabel: riskLevel.label,
    recommendation: riskLevel.recommendation,
    pm25Category,
    memberships,
    outputActivations,
    activatedRules: activatedRules.sort((a, b) => b.strength - a.strength)
  };
}

export function defuzzifyCentroid(outputActivations, step = 0.5) {
  let numerator = 0;
  let denominator = 0;

  for (let x = 0; x <= 100; x += step) {
    const aggregate = Object.entries(OUTPUT_SETS).reduce((maxValue, [key, points]) => {
      const clipped = Math.min(outputActivations[key] ?? 0, trapezoid(x, points));
      return Math.max(maxValue, clipped);
    }, 0);

    numerator += x * aggregate;
    denominator += aggregate;
  }

  if (denominator === 0) return 0;
  return numerator / denominator;
}

function safeRatio(numerator, denominator) {
  if (denominator === 0) return numerator >= 0 ? 1 : 0;
  return clamp(numerator / denominator, 0, 1);
}

function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

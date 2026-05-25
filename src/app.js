import { evaluateRisk } from "./fuzzyEngine.js";

const FALLBACK_DATASET = [
  { location: "Kemayoran", hour: "14.00 WIB", pm25: 33.4, condition: "Sedang", lat: -6.15599, lon: 106.84251 },
  { location: "Batam", hour: "14.00 WIB", pm25: 28.5, condition: "Sedang", lat: 1.124, lon: 104.126 },
  { location: "Musi 2 Palembang", hour: "14.00 WIB", pm25: 20.9, condition: "Sedang", lat: -3.031, lon: 104.72 },
  { location: "Talang Betutu Palembang", hour: "14.00 WIB", pm25: 18.6, condition: "Sedang", lat: -2.94, lon: 104.7 },
  { location: "Semarang", hour: "14.00 WIB", pm25: 14.6, condition: "Baik", lat: -6.985, lon: 110.381 },
  { location: "Medan", hour: "14.00 WIB", pm25: 13.3, condition: "Baik", lat: 3.59, lon: 98.85 },
  { location: "Maros", hour: "14.00 WIB", pm25: 13.1, condition: "Baik", lat: -4.997, lon: 119.57 },
  { location: "Kubu Raya", hour: "14.00 WIB", pm25: 11.5, condition: "Baik", lat: -0.14, lon: 109.45 },
  { location: "Muaro Jambi", hour: "14.00 WIB", pm25: 9.7, condition: "Baik", lat: -1.635, lon: 103.646 },
  { location: "Samarinda", hour: "14.00 WIB", pm25: 2.6, condition: "Baik", lat: -0.4825, lon: 117.1563 },
  { location: "Sorong", hour: "14.00 WIB", pm25: 0.7, condition: "Baik", lat: -0.883, lon: 131.298 }
];

const state = {
  dataset: [],
  selectedLocation: null
};

const elements = {
  locationSelect: document.querySelector("#location-select"),
  pm25Range: document.querySelector("#pm25-range"),
  pm25Input: document.querySelector("#pm25-input"),
  durationRange: document.querySelector("#duration-range"),
  durationInput: document.querySelector("#duration-input"),
  riskGauge: document.querySelector("#risk-gauge"),
  riskScore: document.querySelector("#risk-score"),
  riskLabel: document.querySelector("#risk-label"),
  pmCategory: document.querySelector("#pm-category"),
  recommendation: document.querySelector("#recommendation"),
  membershipList: document.querySelector("#membership-list"),
  ruleList: document.querySelector("#rule-list"),
  stationCount: document.querySelector("#station-count"),
  averagePm25: document.querySelector("#average-pm25"),
  highestLocation: document.querySelector("#highest-location"),
  datasetTable: document.querySelector("#dataset-table"),
  datasetMeta: document.querySelector("#dataset-meta"),
  syncSelected: document.querySelector("#sync-selected")
};

const labels = {
  pm25: "PM2.5",
  duration: "Durasi",
  intensity: "Intensitas",
  sensitivity: "Kondisi Pengguna",
  baik: "Baik",
  sedang: "Sedang",
  tidakSehat: "Tidak Sehat",
  sangatTidakSehat: "Sangat Tidak Sehat",
  berbahaya: "Berbahaya",
  singkat: "Singkat",
  lama: "Lama",
  ringan: "Ringan",
  berat: "Berat",
  normal: "Normal",
  sensitif: "Sensitif",
  sangatSensitif: "Sangat Sensitif",
  aman: "Aman",
  waspada: "Waspada",
  tidakDisarankan: "Tidak Disarankan"
};

await boot();

async function boot() {
  state.dataset = await loadDataset();
  renderDataset();
  initializeForm();
  bindEvents();
  updateResult();
}

async function loadDataset() {
  const candidates = ["data/bmkg_pm25_live.json", "data/bmkg_pm25_sample.json"];

  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) continue;
      const payload = await response.json();
      const records = Array.isArray(payload) ? payload : payload.records;
      if (Array.isArray(records) && records.length > 0) {
        state.datasetMeta = {
          sourceUrl: payload.sourceUrl ?? "https://www.bmkg.go.id/kualitas-udara/pm25/",
          snapshotAt: payload.snapshotAt ?? "Dataset lokal"
        };
        return records.sort((a, b) => b.pm25 - a.pm25);
      }
    } catch {
      continue;
    }
  }

  state.datasetMeta = {
    sourceUrl: "https://www.bmkg.go.id/kualitas-udara/pm25/",
    snapshotAt: "Fallback bawaan aplikasi"
  };
  return FALLBACK_DATASET;
}

function initializeForm() {
  elements.durationRange.value = 2;
  elements.durationInput.value = 2;
  const defaultLocation = state.dataset[0];
  state.selectedLocation = defaultLocation;
  elements.pm25Range.value = defaultLocation.pm25;
  elements.pm25Input.value = defaultLocation.pm25;
}

function bindEvents() {
  elements.locationSelect.addEventListener("change", () => {
    state.selectedLocation = state.dataset.find((item) => item.location === elements.locationSelect.value);
    syncSelectedLocation();
  });

  elements.syncSelected.addEventListener("click", syncSelectedLocation);
  bindSyncedInputs(elements.pm25Range, elements.pm25Input, updateResult);
  bindSyncedInputs(elements.durationRange, elements.durationInput, updateResult);

  document.querySelectorAll("input[name='intensity'], input[name='sensitivity']").forEach((item) => {
    item.addEventListener("change", updateResult);
  });
}

function bindSyncedInputs(range, number, callback) {
  range.addEventListener("input", () => {
    number.value = range.value;
    callback();
  });
  number.addEventListener("input", () => {
    range.value = number.value;
    callback();
  });
}

function syncSelectedLocation() {
  if (!state.selectedLocation) return;
  elements.pm25Range.value = state.selectedLocation.pm25;
  elements.pm25Input.value = state.selectedLocation.pm25;
  updateResult();
}

function getSelectedRadio(name) {
  return Number(document.querySelector(`input[name='${name}']:checked`).value);
}

function updateResult() {
  const result = evaluateRisk({
    pm25: Number(elements.pm25Input.value),
    duration: Number(elements.durationInput.value),
    intensity: getSelectedRadio("intensity"),
    sensitivity: getSelectedRadio("sensitivity")
  });

  elements.riskScore.textContent = result.score.toFixed(1);
  elements.riskLabel.textContent = result.riskLabel;
  elements.pmCategory.textContent = `PM2.5 ${result.pm25Category.label} - ${result.input.pm25.toFixed(1)} µg/m³`;
  elements.recommendation.textContent = result.recommendation;
  elements.riskGauge.style.setProperty("--score", result.score);
  elements.riskGauge.dataset.level = result.riskKey;

  renderMemberships(result.memberships);
  renderRules(result.activatedRules);
}

function renderDataset() {
  const count = state.dataset.length;
  const average = state.dataset.reduce((sum, item) => sum + item.pm25, 0) / Math.max(count, 1);
  const highest = state.dataset[0];

  elements.stationCount.textContent = count;
  elements.averagePm25.textContent = `${average.toFixed(1)} µg/m³`;
  elements.highestLocation.textContent = highest ? `${highest.location} (${highest.pm25.toFixed(1)})` : "-";
  elements.datasetMeta.textContent = `Snapshot: ${formatSnapshot(state.datasetMeta.snapshotAt)} | Sumber: BMKG PM2.5`;

  elements.locationSelect.innerHTML = state.dataset
    .map((item) => `<option value="${escapeHtml(item.location)}">${escapeHtml(item.location)} - ${Number(item.pm25).toFixed(1)} µg/m³</option>`)
    .join("");

  elements.datasetTable.innerHTML = state.dataset
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.location)}</td>
          <td>${escapeHtml(String(item.hour ?? "-"))}</td>
          <td>${Number(item.pm25).toFixed(1)} µg/m³</td>
          <td><span class="status-pill">${escapeHtml(item.condition ?? "-")}</span></td>
        </tr>
      `
    )
    .join("");
}

function renderMemberships(memberships) {
  const rows = Object.entries(memberships).flatMap(([variable, sets]) =>
    Object.entries(sets)
      .filter(([, value]) => value > 0)
      .map(([setName, value]) => ({ variable, setName, value }))
  );

  elements.membershipList.innerHTML = rows
    .map(
      (row) => `
        <div class="membership-row">
          <div>
            <strong>${labels[row.variable]}</strong>
            <span>${labels[row.setName] ?? row.setName}</span>
          </div>
          <div class="bar" aria-hidden="true"><i style="width: ${(row.value * 100).toFixed(1)}%"></i></div>
          <b>${row.value.toFixed(2)}</b>
        </div>
      `
    )
    .join("");
}

function renderRules(rules) {
  const topRules = rules.slice(0, 6);
  elements.ruleList.innerHTML = topRules.length
    ? topRules
        .map(
          (item) => `
            <li>
              <strong>${escapeHtml(item.label)}</strong>
              <span>Output: ${labels[item.then]} | α = ${item.strength.toFixed(2)}</span>
            </li>
          `
        )
        .join("")
    : "<li><strong>Tidak ada rule aktif</strong><span>Periksa nilai input.</span></li>";
}

function formatSnapshot(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

import { copyFile, mkdir, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");

const COPY_TARGETS = [
  ["index.html", "docs/index.html"],
  ["src/app.js", "docs/src/app.js"],
  ["src/fuzzyEngine.js", "docs/src/fuzzyEngine.js"],
  ["src/styles.css", "docs/src/styles.css"],
  ["assets/favicon.svg", "docs/assets/favicon.svg"],
  ["data/bmkg_pm25_sample.json", "docs/data/bmkg_pm25_sample.json"]
];

for (const [from, to] of COPY_TARGETS) {
  await copyProjectFile(from, to);
}

if (!(await exists("docs/data/bmkg_pm25_live.json")) && (await exists("data/bmkg_pm25_live.json"))) {
  await copyProjectFile("data/bmkg_pm25_live.json", "docs/data/bmkg_pm25_live.json");
}

await writeFile(resolve(projectRoot, "docs/.nojekyll"), "", "utf8");
console.log("GitHub Pages docs folder is synchronized.");

async function copyProjectFile(from, to) {
  const source = resolve(projectRoot, from);
  const target = resolve(projectRoot, to);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(source, target);
}

async function exists(path) {
  try {
    await stat(resolve(projectRoot, path));
    return true;
  } catch {
    return false;
  }
}

import fs from "node:fs";
import path from "node:path";

const BUDGETS = {
  maxImageBytes: 250 * 1024, // 250 KB max per public image asset
  maxFontSubsetBytes: 50 * 1024, // 50 KB max per WOFF2 font subset
  maxRoutePageChunkBytes: 180 * 1024, // 180 KB raw (~55 KB gzip) max for initial page entry JS
};

const failures = [];

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

console.log("=== Kavi Interior Designer — Performance Budget Verification ===\n");

// 1. Public image weight check
const imageFiles = walkFiles(path.resolve("public/images"));
let maxImg = { file: "", size: 0 };
for (const file of imageFiles) {
  const size = fs.statSync(file).size;
  if (size > maxImg.size) maxImg = { file: path.relative(".", file), size };
  if (size > BUDGETS.maxImageBytes) {
    failures.push(`Image exceeds 250 KB budget: ${path.relative(".", file)} (${(size / 1024).toFixed(1)} KB)`);
  }
}
console.log(
  `Images scanned: ${imageFiles.length} | Largest: ${maxImg.file} (${(maxImg.size / 1024).toFixed(1)} KB / limit 250 KB)`
);

// 2. Self-hosted WOFF2 font subset budget
const fontFiles = walkFiles(path.resolve("public/fonts")).filter((f) => f.endsWith(".woff2"));
let maxFont = { file: "", size: 0 };
for (const file of fontFiles) {
  const size = fs.statSync(file).size;
  if (size > maxFont.size) maxFont = { file: path.relative(".", file), size };
  if (size > BUDGETS.maxFontSubsetBytes) {
    failures.push(`Font subset exceeds 50 KB budget: ${path.relative(".", file)} (${(size / 1024).toFixed(1)} KB)`);
  }
}
console.log(
  `Fonts scanned:  ${fontFiles.length} | Largest: ${maxFont.file} (${(maxFont.size / 1024).toFixed(1)} KB / limit 50 KB)`
);

// 3. Build output page-entry chunk budgets (.next must exist)
const nextDir = path.resolve(".next");
if (!fs.existsSync(nextDir)) {
  failures.push(".next build directory not found. Run `pnpm build` before running perf:check.");
} else {
  const appChunksDir = path.join(nextDir, "static/chunks/app");
  const pageChunks = walkFiles(appChunksDir).filter((f) => path.basename(f).startsWith("page-") && f.endsWith(".js"));
  let maxPageChunk = { file: "", size: 0 };
  for (const file of pageChunks) {
    const size = fs.statSync(file).size;
    if (size > maxPageChunk.size) maxPageChunk = { file: path.relative(".next/static/chunks/app", file), size };
    if (size > BUDGETS.maxRoutePageChunkBytes) {
      failures.push(
        `Route page chunk exceeds 180 KB budget: ${path.relative(".", file)} (${(size / 1024).toFixed(1)} KB)`
      );
    }
  }
  console.log(
    `Page chunks:    ${pageChunks.length} | Largest: ${maxPageChunk.file} (${(maxPageChunk.size / 1024).toFixed(1)} KB / limit 180 KB)`
  );

  // 4. Verify Three.js is NOT bundled in rootMainFiles (must stay lazy-loaded)
  const buildManifestPath = path.join(nextDir, "build-manifest.json");
  if (fs.existsSync(buildManifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(buildManifestPath, "utf8"));
    const rootFiles = manifest.rootMainFiles || [];
    for (const rel of rootFiles) {
      const full = path.join(nextDir, rel);
      if (fs.existsSync(full)) {
        const content = fs.readFileSync(full, "utf8");
        if (content.includes("BufferGeometry") || content.includes("WebGLRenderer")) {
          failures.push(`Three.js runtime leaked into root initial bundle: ${rel}`);
        }
      }
    }
    console.log(`Root JS check:  Verified 0 KB Three.js in ${rootFiles.length} rootMainFiles chunks`);
  }
}

if (failures.length > 0) {
  console.error("\n❌ Performance Budget Check FAILED:");
  for (const err of failures) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log("\n✅ All performance budgets PASSED.\n");

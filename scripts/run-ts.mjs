import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const targetFile = process.argv[2];
if (!targetFile) {
  console.error("Usage: node scripts/run-ts.mjs <file.ts> [args...]");
  process.exit(1);
}

const tempDir = path.resolve(`.tmp-run-${Date.now()}`);
fs.mkdirSync(tempDir, { recursive: true });

function transpileFile(srcRel) {
  const fullSrc = path.resolve(srcRel);
  if (!fs.existsSync(fullSrc)) {
    return null;
  }
  const code = fs.readFileSync(fullSrc, "utf8");
  const transpiled = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  });

  const outRel = srcRel.replace(/\.tsx?$/, ".mjs");
  const outPath = path.join(tempDir, outRel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const rootUri = path.resolve(tempDir).replace(/\\/g, "/");
  const fixed = transpiled.outputText
    .replace(/from\s+["']@\/([^"']+)["']/g, `from "file:///${rootUri}/$1.mjs"`)
    .replace(/from\s+["'](\.[^"']+?)(?:\.ts)?["']/g, 'from "$1.mjs"');

  fs.writeFileSync(outPath, fixed, "utf8");
  return outPath;
}

function transpileDirectory(dirRel) {
  const fullDir = path.resolve(dirRel);
  if (!fs.existsSync(fullDir)) return;
  const entries = fs.readdirSync(fullDir, { withFileTypes: true });
  for (const entry of entries) {
    const relPath = path.join(dirRel, entry.name);
    if (entry.isDirectory()) {
      transpileDirectory(relPath);
    } else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".d.ts")) {
      transpileFile(relPath);
    }
  }
}

try {
  // Transpile db schema, lib, and any source dirs
  transpileDirectory("db/schema");
  transpileDirectory("lib");

  const entryOut = transpileFile(targetFile);
  if (!entryOut) {
    console.error(`Cannot find target file: ${targetFile}`);
    process.exit(1);
  }

  // Pass remaining arguments to the script
  process.argv.splice(1, 2, entryOut);

  await import(`file:///${entryOut.replace(/\\/g, "/")}`);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

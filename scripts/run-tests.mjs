import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const tempDir = path.resolve(".tmp-tests");
fs.mkdirSync(tempDir, { recursive: true });

function transpileAndWrite(srcRel) {
  const fullSrc = path.resolve(srcRel);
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

  // Resolve @/ to absolute file URL in .tmp-tests with .mjs extension
  const rootUri = path.resolve(tempDir).replace(/\\/g, "/");
  const fixed = transpiled.outputText
    .replace(/from\s+["']@\/([^"']+)["']/g, `from "file:///${rootUri}/$1.mjs"`)
    .replace(/from\s+["'](\.[^"']+)["']/g, 'from "$1.mjs"')
    .replace(/from\s+["']next\/headers["']/g, 'from "next/headers.js"')
    .replace(/from\s+["']next\/navigation["']/g, 'from "next/navigation.js"');

  fs.writeFileSync(outPath, fixed, "utf8");
}

try {
  console.log("=== Running Projects & Permission Tests ===");
  transpileAndWrite("db/schema/users.ts");
  transpileAndWrite("db/schema/projects.ts");
  transpileAndWrite("lib/seed-projects.ts");
  transpileAndWrite("lib/db/admin-projects.ts");
  transpileAndWrite("lib/db/projects.ts");
  transpileAndWrite("tests/projects-permission.test.ts");

  const permTestFile = path.join(tempDir, "tests/projects-permission.test.mjs");
  await import(`file:///${permTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Enquiry Status State Machine Tests ===");
  transpileAndWrite("lib/enquiry-status.ts");
  transpileAndWrite("tests/enquiry-status.test.ts");

  const statusTestFile = path.join(tempDir, "tests/enquiry-status.test.mjs");
  await import(`file:///${statusTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Admin Security & RBAC Permission Tests ===");
  transpileAndWrite("lib/auth/types.ts");
  transpileAndWrite("lib/auth/password.ts");
  transpileAndWrite("lib/auth/session.ts");
  transpileAndWrite("lib/auth/rate-limit.ts");
  transpileAndWrite("lib/auth/permissions.ts");
  transpileAndWrite("lib/auth/users.ts");
  transpileAndWrite("lib/auth/index.ts");
  transpileAndWrite("tests/admin-permissions.test.ts");

  const authTestFile = path.join(tempDir, "tests/admin-permissions.test.mjs");
  await import(`file:///${authTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Portfolio Publishing & Security Tests ===");
  transpileAndWrite("lib/db/admin-projects.ts");
  transpileAndWrite("tests/portfolio-publishing.test.ts");

  const pubTestFile = path.join(tempDir, "tests/portfolio-publishing.test.mjs");
  await import(`file:///${pubTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Pure Pricing Calculation Engine Tests ===");
  transpileAndWrite("lib/pricing/types.ts");
  transpileAndWrite("lib/pricing/default-rules.ts");
  transpileAndWrite("lib/pricing/calculate.ts");
  transpileAndWrite("tests/pricing-calculate.test.ts");

  const pricingTestFile = path.join(tempDir, "tests/pricing-calculate.test.mjs");
  await import(`file:///${pricingTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Price Manager & Quotation Integration Tests ===");
  transpileAndWrite("lib/db/admin-pricing.ts");
  transpileAndWrite("lib/enquiry-status.ts");
  transpileAndWrite("lib/db/leads.ts");
  transpileAndWrite("lib/db/admin-quotations.ts");
  transpileAndWrite("tests/pricing-quotation-integration.test.ts");

  const quoteTestFile = path.join(tempDir, "tests/pricing-quotation-integration.test.mjs");
  await import(`file:///${quoteTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Quanta AI Assistant 40+ Scenario Eval Suite ===");
  transpileAndWrite("lib/site-config.ts");
  transpileAndWrite("lib/ai/types.ts");
  transpileAndWrite("lib/ai/prompts/system-prompt.ts");
  transpileAndWrite("lib/ai/guardrails.ts");
  transpileAndWrite("lib/ai/rate-limit.ts");
  transpileAndWrite("lib/ai/tools.ts");
  transpileAndWrite("lib/ai/providers/mock-provider.ts");
  transpileAndWrite("lib/ai/providers/anthropic-provider.ts");
  transpileAndWrite("lib/ai/index.ts");
  transpileAndWrite("tests/ai-assistant-evals.test.ts");

  const aiEvalTestFile = path.join(tempDir, "tests/ai-assistant-evals.test.mjs");
  await import(`file:///${aiEvalTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Tamil Voice Provider Bake-off Tests ===");
  transpileAndWrite("lib/voice/types.ts");
  transpileAndWrite("lib/voice/utils.ts");
  transpileAndWrite("lib/voice/test-sentences.ts");
  transpileAndWrite("lib/voice/adapters/sarvam-stt.ts");
  transpileAndWrite("lib/voice/adapters/azure-voice.ts");
  transpileAndWrite("lib/voice/adapters/google-voice.ts");
  transpileAndWrite("lib/voice/adapters/mock-voice.ts");
  transpileAndWrite("lib/voice/index.ts");
  transpileAndWrite("tests/voice-providers.test.ts");

  const voiceTestFile = path.join(tempDir, "tests/voice-providers.test.mjs");
  await import(`file:///${voiceTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Quanta Character Rig & Accessibility Tests ===");
  transpileAndWrite("lib/ai/greetings.ts");
  transpileAndWrite("tests/quanta-character.test.ts");

  const charTestFile = path.join(tempDir, "tests/quanta-character.test.mjs");
  await import(`file:///${charTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Room Photo Upload & Design Ideas Security Tests ===");
  transpileAndWrite("lib/photo-ideas/schema.ts");
  transpileAndWrite("lib/photo-ideas/validation.ts");
  transpileAndWrite("lib/photo-ideas/storage.ts");
  transpileAndWrite("lib/photo-ideas/analyze.ts");
  transpileAndWrite("lib/photo-ideas/pilot.ts");
  transpileAndWrite("tests/room-photo-ideas.test.ts");

  const photoTestFile = path.join(tempDir, "tests/room-photo-ideas.test.mjs");
  await import(`file:///${photoTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Adaptive 3D Kitchen Configurator Tests ===");
  transpileAndWrite("lib/kitchen-3d/config.ts");
  transpileAndWrite("lib/kitchen-3d/capabilities.ts");
  transpileAndWrite("lib/kitchen-3d/telemetry.ts");
  transpileAndWrite("tests/kitchen-3d.test.ts");

  const kitchen3dTestFile = path.join(tempDir, "tests/kitchen-3d.test.mjs");
  await import(`file:///${kitchen3dTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Technical SEO, Attribution & Business KPI Tests ===");
  transpileAndWrite("app/robots.ts");
  transpileAndWrite("lib/services-data.ts");
  transpileAndWrite("lib/location-data.ts");
  transpileAndWrite("app/sitemap.ts");
  transpileAndWrite("lib/seo.ts");
  transpileAndWrite("lib/analytics-store.ts");
  transpileAndWrite("lib/kpi/compute.ts");
  transpileAndWrite("tests/seo-analytics-kpi.test.ts");

  const seoTestFile = path.join(tempDir, "tests/seo-analytics-kpi.test.mjs");
  await import(`file:///${seoTestFile.replace(/\\/g, "/")}`);

  console.log("\n=== Running Pre-Launch Hardening & Security Tests ===");
  transpileAndWrite("lib/storage/signing.ts");
  transpileAndWrite("tests/hardening-security.test.ts");

  const hardeningTestFile = path.join(tempDir, "tests/hardening-security.test.mjs");
  await import(`file:///${hardeningTestFile.replace(/\\/g, "/")}`);

  console.log("\n🎉 All test suites passed successfully!\n");
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

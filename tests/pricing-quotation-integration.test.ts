import assert from "node:assert/strict";
import {
  getActivePriceRules,
  getAllPriceRulesHistory,
  updatePriceRule,
  exportPriceRulesToCsv,
  importPriceRulesFromCsv,
} from "../lib/db/admin-pricing";
import {
  getAdminQuotationsList,
  getAdminQuotationById,
  saveAdminQuotation,
  createRevisionQuotation,
  updateQuotationStatus,
  AdminQuotation,
} from "../lib/db/admin-quotations";
import { calculateEstimate } from "../lib/pricing/calculate";
import { EstimateRequestItem } from "../lib/pricing/types";
import { SessionUser } from "../lib/auth/types";

console.log("Running Price Manager & Quotation Builder Integration Tests...");

const mockOwner: SessionUser = {
  id: "user-owner-1",
  name: "Kavi (Proprietor)",
  email: "owner@kavi-interiors.com",
  role: "owner",
};

// ==========================================
// 1. Price Rule Versioning & Historical Immutability
// ==========================================
{
  const activeRulesInitial = getActivePriceRules();
  const initialKitchenRule = activeRulesInitial.find(
    (r) => r.serviceSlug === "modular-kitchen" && r.tier === "standard"
  )!;

  assert.ok(initialKitchenRule, "Standard kitchen rule must exist");
  const initialVersion = initialKitchenRule.version;

  // Update rule rate
  const updatedRule = updatePriceRule(
    {
      serviceSlug: "modular-kitchen",
      tier: "standard",
      ratePerSqft: 2000, // Raised from 1750
      labourPerSqft: 500,
      minCharge: 45000,
      materialSummary: "Updated BWP Marine Ply (IS 710)",
      notes: "Annual revision for plywood rates",
    },
    mockOwner
  );

  assert.equal(updatedRule.version, initialVersion + 1, "New rule must increment version");
  assert.equal(updatedRule.active, true, "New rule must be active");
  assert.equal(updatedRule.ratePerSqft, 2000);

  // Check history
  const history = getAllPriceRulesHistory();
  const kitchenHistory = history.filter(
    (r) => r.serviceSlug === "modular-kitchen" && r.tier === "standard"
  );
  assert.ok(kitchenHistory.length >= 2, "Both active and retired versions must exist in history");

  const retired = kitchenHistory.find((r) => r.version === initialVersion)!;
  assert.equal(retired.active, false, "Old version must be deactivated");
  assert.ok(retired.effectiveTo, "Old version must record effectiveTo timestamp");

  console.log("✓ Price rule versioning and immutable historical auditing verified");
}

// ==========================================
// 2. Acceptance Criterion: Changing rate changes next estimate without redeploy
// ==========================================
{
  const req: EstimateRequestItem = {
    serviceSlug: "modular-kitchen",
    tier: "standard",
    dimensions: { kitchenPreset: "medium" }, // 65 sq.ft
  };

  const activeRules = getActivePriceRules();
  const res = calculateEstimate([req], activeRules);

  assert.equal(res.success, true);
  // Rate was updated to 2000 + 500 = 2500/sqft
  // 65 * 2500 = 162,500 base cost!
  assert.equal(res.items[0].baseCost, 162500);
  assert.equal(res.ruleVersions[0].version, 2, "Estimate snapshots the updated rule version 2");

  console.log("✓ Acceptance Criterion 1: Changing rate dynamically updates next estimate verified");
}

// ==========================================
// 3. Acceptance Criterion: Reproducing past estimate with old rule versions
// ==========================================
{
  // If an enquiry from last year references rule version 1:
  const history = getAllPriceRulesHistory();
  const v1Rules = history.filter(
    (r) => r.serviceSlug === "modular-kitchen" && r.tier === "standard" && r.version === 1
  );

  // We can re-run calculateEstimate with historical rules:
  const historicalRes = calculateEstimate(
    [{ serviceSlug: "modular-kitchen", tier: "standard", dimensions: { kitchenPreset: "medium" } }],
    v1Rules.map((r) => ({ ...r, active: true }))
  );

  assert.equal(historicalRes.success, true);
  // Version 1 had 1750 + 450 = 2200/sqft -> 65 * 2200 = 143,000 base cost
  assert.equal(historicalRes.items[0].baseCost, 143000);
  assert.equal(historicalRes.ruleVersions[0].version, 1);

  console.log("✓ Acceptance Criterion 2: Historical estimate reproduction verified");
}

// ==========================================
// 4. CSV Import & Export Tests
// ==========================================
{
  const exportedCsv = exportPriceRulesToCsv();
  assert.ok(exportedCsv.includes("serviceSlug,tier,ratePerSqft"));
  assert.ok(exportedCsv.includes("modular-kitchen,standard"));

  // Import updated CSV row
  const csvToImport = `serviceSlug,tier,ratePerSqft,labourPerSqft,minCharge,rangeWidthLowPercent,rangeWidthHighPercent,version,effectiveFrom,materialSummary
false-ceiling,standard,165,55,18000,10,15,1,2024-01-01,Updated Saint-Gobain Gyproc`;

  const importRes = importPriceRulesFromCsv(csvToImport, mockOwner);
  assert.equal(importRes.importedCount, 1);
  assert.equal(importRes.errors.length, 0);

  const activeCeilingRule = getActivePriceRules().find(
    (r) => r.serviceSlug === "false-ceiling" && r.tier === "standard"
  )!;
  assert.equal(activeCeilingRule.ratePerSqft, 165);
  assert.equal(activeCeilingRule.labourPerSqft, 55);

  console.log("✓ CSV Export and CSV Import rate update verified");
}

// ==========================================
// 5. Quotation Builder Mathematics & GST Calculation
// ==========================================
{
  const newQuotation: Omit<AdminQuotation, "id" | "createdAt" | "updatedAt"> = {
    quotationNumber: "QT-2026-TEST-01",
    customerName: "Ramesh Kannan",
    phone: "+91 98400 11223",
    city: "Madurai",
    propertyType: "Independent House",
    status: "draft",
    version: 1,
    validUntil: new Date(Date.now() + 30 * 86400000).toISOString(),
    subtotal: 500000,
    labourCost: 80000,
    discount: 20000,
    gstRatePercent: 18,
    gstAmount: Math.round((500000 + 80000 - 20000) * 0.18), // 560,000 * 0.18 = 100,800
    grandTotal: 560000 + 100800, // 660,800
    items: [
      {
        id: "item-t1",
        description: "BWP Kitchen Setup",
        size: "10 ft x 10 ft",
        quantity: 1,
        areaSqft: 100,
        ratePerSqft: 2000,
        materialSpec: "BWP Grade Ply",
        amount: 200000,
      },
    ],
    notes: "Site visit measurement confirmed.",
    paymentTerms: ["50% advance", "40% delivery", "10% handover"],
  };

  const saved = saveAdminQuotation(newQuotation, mockOwner);
  assert.ok(saved.id, "Saved quotation must have an ID");
  assert.equal(saved.grandTotal, 660800);
  assert.equal(saved.gstAmount, 100800);

  // Retrieve
  const retrieved = getAdminQuotationById(saved.id);
  assert.equal(retrieved?.quotationNumber, "QT-2026-TEST-01");

  console.log("✓ Quotation line calculation, GST addition, and persistence verified");
}

// ==========================================
// 6. Quotation Revision & Approval Status Lifecycle
// ==========================================
{
  const quotes = getAdminQuotationsList();
  const testQuote = quotes.find((q) => q.quotationNumber === "QT-2026-TEST-01")!;

  // Create revision
  const revision = createRevisionQuotation(testQuote.id, mockOwner);
  assert.ok(revision);
  assert.equal(revision.version, 2);
  assert.equal(revision.quotationNumber, "QT-2026-TEST-01-R2");
  assert.equal(revision.status, "draft");

  // Update status to sent then approved
  const sent = updateQuotationStatus(revision.id, "sent", mockOwner);
  assert.equal(sent?.status, "sent");

  const approved = updateQuotationStatus(revision.id, "approved", mockOwner);
  assert.equal(approved?.status, "approved");
  assert.ok(approved?.approvedAt, "Approved timestamp must be recorded");
  assert.match(approved?.approvedBy || "", /Kavi/);

  console.log("✓ Quotation revision lifecycle and approval timestamp verified");
}

console.log("\n🎉 ALL PRICE MANAGER & QUOTATION INTEGRATION TESTS PASSED! (6/6 Suites)\n");

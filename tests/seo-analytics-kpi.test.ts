import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { constructMetadata } from "../lib/seo";
import { recordAnalyticsEvent } from "../lib/analytics-store";
import { computeBusinessKPIs } from "../lib/kpi/compute";
import { createPublicLead, getAdminLeadById } from "../lib/db/leads";
import { createProjectFromLead, updateProjectContractValue } from "../lib/db/admin-projects";

console.log("Running Technical SEO, Attribution & Business KPI Tests...\n");

// ==========================================
// Suite 1: Technical SEO (Robots, Sitemap, Hreflang & Metadata)
// ==========================================
console.log("=== Suite 1: Technical SEO Audit & Validation ===");
{
  // 1. Robots allows /design-ideas while blocking internal /design and /admin
  const rb = robots();
  const rulesArr = Array.isArray(rb.rules) ? rb.rules : [rb.rules];
  const disallow = rulesArr[0]?.disallow as string[];
  assert.ok(disallow.includes("/design$"));
  assert.ok(disallow.includes("/design/"));
  assert.ok(disallow.includes("/admin/"));
  assert.equal(disallow.includes("/design-ideas"), false);
  console.log("✓ Test 1: robots.txt blocks internal /design & /admin while indexing /design-ideas");

  // 2. Sitemap includes canonical /projects (no /gallery), 7 services, city hubs & hreflang
  const sm = sitemap();
  const urls = new Set(sm.map((e) => e.url));
  assert.equal(
    [...urls].some((u) => u.endsWith("/gallery")),
    false
  );
  assert.ok([...urls].some((u) => u.endsWith("/en/projects")));
  assert.ok([...urls].some((u) => u.endsWith("/ta/services/modular-kitchen")));
  assert.ok([...urls].some((u) => u.endsWith("/ta/services/modular-kitchen/chennai")));
  assert.ok([...urls].some((u) => u.endsWith("/en/design-ideas")));
  assert.ok([...urls].some((u) => u.endsWith("/en/kitchen-3d")));
  assert.ok(sm[0]?.alternates?.languages?.ta);
  assert.ok(sm[0]?.alternates?.languages?.en);
  console.log(`✓ Test 2: Sitemap verified (${sm.length} canonical localized URLs with hreflang)`);

  // 3. Tamil & English Metadata canonical + hreflang
  const metaTa = constructMetadata({
    title: "மாடுலர் சமையலறை",
    description: "தமிழ்நாடு முழுவதும் மாடுலர் சமையலறை வடிவமைப்பு.",
    locale: "ta",
    path: "/services/modular-kitchen",
  });
  assert.ok(String(metaTa.alternates?.canonical).endsWith("/ta/services/modular-kitchen"));
  assert.ok(String(metaTa.alternates?.languages?.en).endsWith("/en/services/modular-kitchen"));
  assert.ok(String(metaTa.title).includes("மாடுலர் சமையலறை"));
  console.log("✓ Test 3: Tamil SEO title, canonical, and English/Tamil hreflang verified");

  // 4. Structured data integrity checks
  const structuredSrc = fs.readFileSync(
    path.resolve("components/site/structured-data.tsx"),
    "utf8"
  );
  const serviceSdSrc = fs.readFileSync(
    path.resolve("components/site/service-structured-data.tsx"),
    "utf8"
  );
  assert.equal(structuredSrc.includes("foundingDate"), false);
  assert.ok(structuredSrc.includes("HomeAndConstructionBusiness"));
  assert.ok(serviceSdSrc.includes("/${locale}"));
  console.log(
    "✓ Test 4: Structured data audit verified (zero invented dates, localized breadcrumbs)"
  );
}

// ==========================================
// Suite 2: Attribution & Computable Business KPIs
// ==========================================
console.log("\n=== Suite 2: Analytics Events, Attribution & KPI Computation ===");
{
  // Record sample field analytics events
  recordAnalyticsEvent({
    eventName: "page_view",
    sessionId: "sess_kpi_mob_1",
    deviceType: "mobile",
    path: "/ta/services/modular-kitchen",
    locale: "ta",
  });
  recordAnalyticsEvent({
    eventName: "page_view",
    sessionId: "sess_kpi_desk_1",
    deviceType: "desktop",
    path: "/en/estimate",
    locale: "en",
  });
  recordAnalyticsEvent({
    eventName: "call_click",
    sessionId: "sess_kpi_mob_1",
    deviceType: "mobile",
    path: "/ta",
    locale: "ta",
    props: { source: "sticky_mobile_bar" },
  });
  recordAnalyticsEvent({
    eventName: "whatsapp_click",
    sessionId: "sess_kpi_mob_1",
    deviceType: "mobile",
    path: "/ta",
    locale: "ta",
    props: { source: "sticky_mobile_bar" },
  });
  recordAnalyticsEvent({
    eventName: "chat_opened",
    sessionId: "sess_kpi_mob_1",
    deviceType: "mobile",
    path: "/ta",
    locale: "ta",
  });
  recordAnalyticsEvent({
    eventName: "web_vital",
    sessionId: "sess_kpi_mob_1",
    deviceType: "mobile",
    path: "/ta",
    locale: "ta",
    props: { metric: "LCP", value: 1850, rating: "good" },
  });

  // Create attributed lead and convert into project with manual revenue entry
  const lead = createPublicLead({
    customerName: "Suresh Babu",
    phone: "+919840155555",
    service: "modular-kitchen",
    city: "Madurai",
    source: "website_form",
    utmSource: "google",
    utmMedium: "gbp",
    utmCampaign: "profile",
  });
  const storedLead = getAdminLeadById(lead.id);
  assert.equal(storedLead?.utmSource, "google");
  assert.equal(storedLead?.utmMedium, "gbp");

  const proj = createProjectFromLead({
    leadId: lead.id,
    customerName: lead.customerName,
    customerPhone: lead.phone,
    city: lead.city,
    propertyType: "house",
    serviceId: "modular-kitchen",
    title: "Suresh Kitchen",
    teamLead: "Murugan",
    actorName: "Kavi",
  });
  const revUpdate = updateProjectContractValue(proj.id, 240000);
  assert.equal(revUpdate.success, true);

  // Compute all KPIs and verify
  const kpi = computeBusinessKPIs();
  assert.ok(kpi.visitorsByDevice.mobile >= 1);
  assert.ok(kpi.visitorsByDevice.desktop >= 1);
  assert.ok(kpi.enquiriesPerWeek.currentWeek >= 1);
  assert.ok(kpi.enquiryRatePercent !== null && kpi.enquiryRatePercent > 0);
  assert.ok(kpi.sourceBreakdown.some((s) => s.source === "website_form"));
  assert.ok(kpi.utmSourceBreakdown.some((u) => u.utmSource === "google"));
  assert.ok(kpi.funnel.enquiry >= 1);
  assert.ok(kpi.workOrdersAndRevenue.websiteLeadWorkOrders >= 1);
  assert.ok(kpi.workOrdersAndRevenue.websiteAttributedRevenueInr >= 240000);
  assert.ok(kpi.directClicks.callClicks >= 1);
  assert.ok(kpi.directClicks.whatsappClicks >= 1);
  assert.ok(kpi.webVitals.lcpMsAvg !== null);
  assert.equal(kpi.baselineStatus.showTargets, false);
  console.log(
    "✓ Test 5: All business KPIs (device visitors, weekly trend, funnel, quotes, manual revenue, CWV) verified"
  );
}

console.log("\n🎉 All Technical SEO, Attribution & Business KPI tests passed!\n");

# SEO, Tamil Search Strategy, Google Business Profile & Analytics Guide

**Client**: Kavi Interior Designer (Tamil Nadu)

---

## 1. Technical SEO Audit & Verified Fixes

| Audit Check                              | Status               | Details & Files Verified                                                                                                                                                                                                                                                                                                                                                |
| :--------------------------------------- | :------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Localized Titles & Meta Descriptions** | **Fixed / Verified** | Every key public route (`/`, `/services`, `/services/[slug]`, `/services/[slug]/[city]`, `/projects`, `/projects/[slug]`, `/estimate`, `/design-ideas`, `/kitchen-3d`, `/about`, `/contact`, `/privacy`) defines localized `en` and `ta` metadata via `constructMetadata()` (`lib/seo.ts`).                                                                             |
| **Canonical & `hreflang`**               | **Verified**         | Every public page emits self-referencing `canonical` plus `<link rel="alternate" hreflang="en" />`, `hreflang="ta"`, and `x-default`.                                                                                                                                                                                                                                   |
| **Sitemap (`app/sitemap.ts`)**           | **Fixed**            | Removed redirecting `/gallery`; expanded to emit canonical `/projects`, `/estimate`, `/design-ideas`, `/kitchen-3d`, `/services`, all **7 individual `/services/[slug]`** pages, **regional `/services/[slug]/[city]`** pages, and **all published project slugs** (`en` + `ta` alternates).                                                                            |
| **Robots (`app/robots.ts`)**             | **Fixed**            | Replaced prefix `/design` disallow with exact `/design$` and `/design/` so `/design-ideas` and `/ta/design-ideas` remain fully crawlable while `/admin`, `/design`, `/design/quanta`, `/design/kili`, `/track`, and `/api` are blocked.                                                                                                                                 |
| **Structured Data (JSON-LD)**            | **Fixed / Audited**  | `HomeAndConstructionBusiness` (`structured-data.tsx` — removed unverified founding year), `Service` + `FAQPage` + canonical `BreadcrumbList` (`service-structured-data.tsx` — fixed `/${locale}` prefix on breadcrumbs), `CreativeWork` + `ImageObject` (`project-structured-data.tsx`). Validate live URLs using Google Rich Results Test and Schema Markup Validator. |
| **Image Alt Coverage**                   | **Enforced**         | `lib/db/projects.ts` & admin publishing lock strictly reject public images missing `altText`. Hero, service templates, and photo previews include descriptive English/Tamil alt text.                                                                                                                                                                                   |
| **404 & Redirect Handling**              | **Fixed**            | Styled global (`app/not-found.tsx`) and localized (`app/[locale]/not-found.tsx`) 404 pages with quick recovery CTAs; `/gallery` cleanly redirects to `/projects`.                                                                                                                                                                                                       |
| **Core Web Vitals Field Monitoring**     | **Implemented**      | Zero-dependency `PerformanceObserver` (`components/site/telemetry-tracker.tsx`) reports real-user `LCP`, `CLS`, `FCP`, and `TTFB` to `/api/analytics` without blocking 4G rendering.                                                                                                                                                                                    |

---

## 2. Tamil SEO Strategy & Keyword Validation Candidates

Tamil search behaviour mixes **pure Tamil script queries**, **Tanglish/English transliteration**, and **district + service phrases**.

> **Zero Invented Search Volumes**: We do NOT guess search volumes. Validate every candidate below using:
>
> 1. **Google Search Console** (once indexed — check real impressions & queries under Search Results -> Tamil/India).
> 2. **Google Ads Keyword Planner** (Location: Tamil Nadu; Languages: Tamil & English).
> 3. **Google Trends** (`trends.google.com`, Region: `IN-TN`) to compare relative seasonal spikes (e.g., _Aadi / Pongal / Diwali_ renovation seasons).
> 4. **Google.co.in & YouTube Autocomplete** (type Tamil root phrases below and note live dropdown suggestions).

### Seed Tamil Keyword List to Validate

- **Modular Kitchen (மாடுலர் சமையலறை)**:
  - `மாடுலர் கிச்சன் டிசைன் தமிழ்`
  - `சமையலறை அலமாரி டிசைன் விலை`
  - `modular kitchen price in chennai` / `coimbatore` / `madurai`
  - `தண்ணீர் புகா பிளைவுட் சமையலறை`
- **Wardrobes & Carpentry (வார்ட்ரோப் & மரவேலை)**:
  - `படுக்கையறை வார்ட்ரோப் டிசைன்`
  - `பெட்ரூம் அலமாரி விலை தமிழ்நாடு`
  - `sliding wardrobe design tamil`
- **False Ceiling & TV Showcase (போலி கூரை & டிவி யூனிட்)**:
  - `வீட்டு ஃபால்ஸ் சீலிங் டிசைன் விலை`
  - `ஹால் டிவி யூனிட் ஷோகேஸ் டிசைன்`
  - `low cost false ceiling rate per sq ft tamil`
- **Full Home & Commercial (முழு வீடு & கடை)**:
  - `வீட்டு இன்டீரியர் டிசைன் தமிழ்நாடு`
  - `கடை ஷோரூம் இன்டீரியர் வேலை`
  - `interior designer near me tamil nadu`

---

## 3. Google Business Profile (GBP) Setup & Weekly Routine Checklist

_(Operational document — verify real business address in `PLACEHOLDERS.md` before submitting GBP postcard/video verification.)_

### Profile Setup Checklist

- **Primary Category**: `Interior designer`
- **Secondary Categories**: `Kitchen furniture store`, `Carpenter`, `Painter`, `Office refurbishment service`
- **Confirmed 7 Services to Add**:
  1. Residential Interior Design
  2. Commercial & Showroom Interiors
  3. Modular Kitchen Design & Installation
  4. Wardrobes & Loft Woodwork
  5. False Ceiling & Cove Lighting
  6. TV Units & Showcase Woodwork
  7. Interior & Exterior Painting
- **Service Areas**: Add all Tamil Nadu districts served (`Chennai`, `Coimbatore`, `Madurai`, `Tiruchirappalli`, `Salem`, `Tiruppur`, `Erode`, `Tirunelveli`, `Vellore`, `Thanjavur`, `Dindigul`, `Kanchipuram`, plus neighbouring states served).
- **Business Description**: State strictly **30 years of hands-on woodworking & interior craftsmanship**, dedicated teams per project, free on-site physical measurement, and itemized transparent quotations.
- **Website & Booking Links**: Link main Website to `https://[DOMAIN]/en` and Quote/Estimate button directly to `https://[DOMAIN]/en/estimate?utm_source=google&utm_medium=gbp&utm_campaign=profile`.
- **Photos Plan**: Upload minimum **15 real site photos** (only with explicit customer consent): Workshop/Team at work, Modular Kitchen before/after, Completed Wardrobe + Loft, TV Unit, Commercial Showroom, Sealed Quotation sample.

### Ethical Review Request Workflow (Zero Fake Reviews!)

- Only ask genuine completed clients **after final handover** (Step 7 of the admin completion checklist).
- Send GBP Direct Review Link via WhatsApp:
  > _"வணக்கம் [Customer Name], உங்கள் வீட்டின் இன்டீரியர் பணி நிறைவடைந்ததில் மகிழ்ச்சி. எங்கள் குழுவின் பணி மற்றும் தரம் குறித்து உங்கள் உண்மையான கருத்தை Google-ல் பகிர்ந்தால் மிகவும் உதவியாக இருக்கும்: [GBP REVIEW LINK]"_

### Weekly 20-Minute Maintenance Routine (Every Monday Morning)

1. **5 mins — Photos**: Upload 2–3 newly approved project or work-in-progress photos with city name captions (strips GPS first).
2. **5 mins — Google Update Post**: Publish 1 short bilingual Tamil/English post showing a completed kitchen/wardrobe with link `.../estimate?utm_source=google&utm_medium=gbp&utm_campaign=weekly_post`.
3. **5 mins — Reviews & Q&A**: Reply politely to every new customer review or Google Q&A question.
4. **5 mins — Insights Check**: Note phone calls and direction/website clicks from GBP Insights and compare against `/admin/analytics`.

---

## 4. Analytics Stack Recommendation & Implemented Tracking

### Recommended Analytics Stack: **Plausible Analytics (Optional Script) + First-Party DB Collector**

- **Why Plausible over GA4 or PostHog**:
  - **GA4**: Loads ~45–80 KB JS, requires cookie consent banners in strict jurisdictions, and has complex UI that busy proprietors rarely check weekly.
  - **PostHog**: Great for SaaS product session replays, overkill (~60+ KB) for local 4G service leads.
  - **Plausible Analytics**: `< 1 KB` script, zero cookies (no annoying mobile consent popups), instant clean traffic + UTM source reporting.
- **What Is Built Now**: Zero-cookie first-party event beacon (`lib/analytics.ts` -> `/api/analytics`) capturing all **13 required events** + device breakdown + **Core Web Vitals** (`LCP`, `CLS`, `FCP`, `TTFB`) + first-touch **UTM & Referrer Attribution** saved onto every lead in `lib/db/leads.ts`.

---

## 5. Computable KPI Definitions (`/admin/analytics`)

Every metric on `/admin/analytics` (`lib/kpi/compute.ts`) is computed directly from stored records:

1. **Visitors by Device**: Count of distinct `sessionId` values from `page_view` events grouped by `deviceType` (`mobile`, `desktop`, `tablet`).
2. **Enquiries per Week**: Count of `AdminLead` rows created within rolling 7-day windows (`This Week` vs `Last Week`).
3. **Enquiry Rate (%)**: `(totalLeads / totalUniqueVisitorSessions) * 100`.
4. **Source & UTM Breakdown**: `leads` grouped by `lead.source` (`website_form`, `cost_estimator`, `ai_chat`, `ai_photo`, `phone_call`, `whatsapp`) and `lead.utmSource || lead.referrer`.
5. **Conversion Funnel**: Cumulative lead counts across `Total -> Contacted -> Site Visit/Measured -> Quotation Sent -> Approved`.
6. **Quote Acceptance Rate (%)**: `approvedQuotes / (approvedQuotes + sentQuotes + rejectedQuotes) * 100`.
7. **Work Orders & Revenue**: Sum of manually entered `AdminProject.contractValueInr` across approved projects attributed to website `sourceEnquiryId`.
8. **AI Chat to Enquiry Conversion (%)**: `(chat_enquiry_created / chat_opened) * 100`.
9. **Call & WhatsApp Clicks**: Exact count of `call_click` and `whatsapp_click` events.

_(Note: Numeric targets remain intentionally hidden until 6–8 weeks of real production baseline exist.)_

---

## 6. Monthly Business Review Template (30-Minute Proprietor Review)

| Metric Observed                                                | Where to Check                      | Business Question to Ask                                   | Action / Decision Informed                                                                                 |
| :------------------------------------------------------------- | :---------------------------------- | :--------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| **Enquiries per Week & Trend**                                 | `/admin/analytics`                  | Is work order volume growing month-over-month?             | Increase GBP weekly posts / showcase fresh district projects if enquiries dip.                             |
| **Source Breakdown (`ai_chat`, `ai_photo`, `cost_estimator`)** | `/admin/analytics` & `/admin/leads` | Which website tool brings the highest-intent leads?        | Feature winning tool higher on Homepage or keep/remove optional 3D/AI pilots.                              |
| **Mobile vs Desktop Enquiry Rate**                             | `/admin/analytics`                  | Are 4G Android visitors bouncing before submitting?        | Inspect `Avg LCP` (>2.5s) and simplify above-the-fold CTA or form steps.                                   |
| **Site Visit -> Quote Sent Drop-off**                          | Lead Funnel                         | Are uncontacted (>2h) leads waiting too long?              | Reassign initial callback follow-up SLA among managers.                                                    |
| **Quote Acceptance Rate (%)**                                  | Quotations KPI                      | Are customers dropping after seeing sealed quotes?         | Audit per-sq-ft pricing rules (`/admin/pricing`), explain material specs clearer, or follow up at Day 2/5. |
| **Website Work Orders Revenue (₹)**                            | Projects Revenue                    | Does website revenue justify running ads or 3D/photo APIs? | Decide monthly marketing/API budget based on real collected ₹ revenue.                                     |

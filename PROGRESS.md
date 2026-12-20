# Project Progress — Kavi Interior Designer

## Project Summary

A high-converting, mobile-first commercial web platform for **Kavi Interior Designer** (Tamil Nadu), featuring bilingual support (English & Tamil), cost estimation calculator, project showcase, AI inquiry assistant, and a streamlined admin management dashboard.

---

## Roadmap & Status

### Phase 1: Foundation Setup (Completed)

- [x] Initialise Next.js 16 (App Router) + TypeScript (strict) + Tailwind CSS
- [x] Establish architecture folder structure:
  - `app/(public)/` — Public customer-facing routes
  - `app/admin/` — Admin dashboard (protected)
  - `app/api/` — API handlers
  - `components/ui/`, `components/site/`, `components/admin/`
  - `lib/` (db, auth, storage, validation, notifications, pricing, ai)
  - `content/` (en/ta message dictionaries)
  - `db/` (schema, migrations, seed)
  - `public/images/`, `public/fonts/`
- [x] Strict TypeScript configuration and ESLint setup
- [x] Prettier & Husky pre-commit hooks (lint-staged + type-check)
- [x] Environment configuration with Zod validation (`.env.example` & `lib/env.ts`)
- [x] Bilingual routing skeleton with `next-intl` (English default, Tamil at `/ta/...`)
- [x] Self-hosted font subsets (`Noto Sans Tamil` and `Inter`) with `font-display: swap`
- [x] CI/CD: GitHub Actions workflow (`lint`, `type-check`, `build`)
- [x] Baseline "Hello" / "வணக்கம்" verification page
- [x] Documentation: `PROGRESS.md`, `PLACEHOLDERS.md`, `CONTRIBUTING.md`

### Phase 2: Design System & Base Components (Completed)

- [x] Warm, earthy colour palette (Teak `#5C3D2E`, Brass `#B8860B`, Warm Off-White `#FDFAF6`, Charcoal `#1C1917`)
- [x] WCAG AA contrast verification across all foreground/background pairings
- [x] Typography pairing: `Noto Serif` & `Noto Serif Tamil` for headings; `Inter` & `Noto Sans Tamil` for body and UI
- [x] Tailwind theme tokens and CSS variables implemented in `app/globals.css`
- [x] Base UI Component Library in `components/ui/` (Button, Input, Select, Textarea, Checkbox, RadioCard, Stepper, Card, Badge, Tabs, Accordion, Modal, Toast, ResponsiveImage, Logo)
- [x] Internal `/design` catalog page (`noindex`) demonstrating all components & states on 360px viewport

### Phase 3: Global Site Shell & Navigation (Completed)

- [x] Centralized business configuration (`lib/site-config.ts`) with development sample contacts (`+91 9876543210`, `abc@gmail.com`)
- [x] Global Header (`components/site/header.tsx`) with wordmark, nav links, language switcher, CTA, and mobile drawer
- [x] Mobile Navigation Drawer (`components/site/mobile-nav.tsx`) with focus trapping and $\ge 48\text{px}$ touch targets
- [x] Sticky Mobile Contact Bar (`components/site/sticky-contact-bar.tsx`) with Call, WhatsApp, and Free Estimate
- [x] Desktop Floating WhatsApp Button (`components/site/floating-whatsapp.tsx`)
- [x] Global Footer (`components/site/footer.tsx`) with 7 services, coverage, contacts, and copyright
- [x] Conversion Click Tracking (`lib/analytics.ts`)
- [x] Search Engine Optimization (SEO) & Structured Data:
  - `lib/seo.ts` metadata constructor with Open Graph defaults
  - `app/sitemap.ts` dynamic sitemap for `/en` and `/ta`
  - `app/robots.ts` indexing permissions
  - `components/site/structured-data.tsx` Schema.org `HomeAndConstructionBusiness` JSON-LD
- [x] Privacy Policy Template (`app/[locale]/(public)/privacy/page.tsx`) flagged for legal review

### Phase 4: Public Website & Core Pages (In Progress - Home, Services & Portfolio Completed)

- [x] **Homepage (`app/[locale]/(public)/page.tsx`)**:
  - [x] Hero section: Headline, subtitle, Primary CTA ("Get Free Estimate" $\to$ `/estimate`), Secondary CTA ("View Our Projects" $\to$ `/projects`), tap-to-call link, preloaded static interior hero placeholder. Primary CTA guaranteed visible on 360x640 mobile viewports without scrolling.
  - [x] Trust strip: Strictly confirmed facts only (30 years, in-house team per project, all property types, statewide and interstate coverage).
  - [x] Services grid: 7 confirmed services with icons, descriptions, and direct links to `/services/[service]`.
  - [x] Featured projects: 6 sample placeholder project cards with location and category tags.
  - [x] "How it works": 5 verified process steps + mandatory measurement notice.
  - [x] Cost estimator teaser card: Highlights 60-second approximate calculation with mandatory site measurement disclaimer.
  - [x] Testimonials section: Strictly conditional (evaluates to empty/null until real approved client reviews exist in DB).
  - [x] Why choose us: 4 reasons drawn exclusively from confirmed facts.
  - [x] Service areas: District list from `siteConfig.coverage.keyDistricts` + statewide & interstate coverage badges.
  - [x] FAQ accordion: 6 process-based questions & answers with accessible accordion + Schema.org `FAQPage` JSON-LD.
  - [x] Final CTA band & Lead Enquiry Form: High-converting form with name, phone, service, city, notes with Zod validation, server action (`app/actions/enquiry.ts`), direct WhatsApp fallback, and privacy reassurance.
- [x] **Service Pages System (`/services`)**:
  - [x] Centralized, typed content architecture (`lib/services-data.ts`) driving all 7 services without copy-pasted JSX (Modular Kitchen, TV Units, Residential, Wardrobes, False Ceiling, Commercial, Painting).
  - [x] Reusable Service Page Template (`components/site/service-page-template.tsx`) implementing all 8 required sections.
  - [x] Services Overview Hub (`app/[locale]/(public)/services/page.tsx`).
  - [x] Dynamic Service Routes (`app/[locale]/(public)/services/[service]/page.tsx`) with `generateStaticParams`.
  - [x] Regional Location Pages (`app/[locale]/(public)/services/[service]/[city]/page.tsx`) for Chennai, Coimbatore, and Madurai.
  - [x] Accessible Breadcrumbs (`components/site/breadcrumbs.tsx`) with Schema.org Microdata.
  - [x] Schema.org `Service` & `BreadcrumbList` JSON-LD (`components/site/service-structured-data.tsx`).
- [x] **Project Portfolio (`/projects`)**:
  - [x] Data Model & Drizzle DDL (`db/schema/projects.ts`) with `isPublished`, `hasClientPermission`, and strictly enforced non-empty `altText`.
  - [x] Data Access Layer (`lib/db/projects.ts`) strictly enforcing `WHERE isPublished = true AND hasClientPermission = true`.
  - [x] Automated Permission Security Test (`tests/projects-permission.test.ts` & `npm run test:permissions`) verifying unpermitted/draft projects are never returned.
  - [x] Seed data (`lib/seed-projects.ts`) with 6 comprehensive projects across Chennai, Coimbatore, Madurai, Salem, Trichy, and Erode.
  - [x] URL-driven filter bar (`components/portfolio/project-filter-bar.tsx`) with desktop pills and mobile bottom-sheet drawer (`service`, `propertyType`, `city`).
  - [x] Portfolio card grid (`components/portfolio/portfolio-project-card.tsx`) with 4:3 aspect ratios for zero CLS.
  - [x] Pagination controls with "Previous / Next" buttons (NO infinite scroll, preserving footer reachability).
  - [x] Project Detail Page (`app/[locale]/(public)/projects/[slug]/page.tsx`):
    - [x] Breadcrumbs and project specifications (city, locality, property type, scope/sqft, year).
    - [x] Interactive Image Gallery (`components/portfolio/project-gallery-lightbox.tsx`) with touch swipe on mobile, keyboard controls (ArrowLeft/ArrowRight/Escape) on desktop, fullscreen lightbox modal, and before/after comparison toggle.
    - [x] Itemized "Work Done" breakdown and materials used (draft verification badge).
    - [x] Client quote (strictly conditional, rendered only if approved).
    - [x] High-converting CTA: _"Want something similar? Get a free estimate"_ with enquiry form pre-filled with project reference.
    - [x] Related projects grid.
    - [x] Schema.org `CreativeWork` / `ImageGallery` JSON-LD (`components/portfolio/project-structured-data.tsx`).
  - [x] `/gallery` redirect wrapper ensuring backward compatibility.
- [x] Cost estimate range calculator with mandatory disclaimers (`/estimate` and `/estimator`)
- [ ] Contact & enquiry page (`/contact`)
- [ ] About page (`/about`)

### Phase 5: Database & Admin Architecture (Completed: Schema, State Machine, Admin Workspace, Projects, Pricing & Quotations)

- [x] **Relational Schema (23 Tables with Drizzle ORM)**:
  - [x] Comprehensive Mermaid ERD document (`docs/erd.md`) covering all 23 entities, foreign keys, and audit relationships.
  - [x] Modular Drizzle schemas in `db/schema/` (`users`, `customers`, `services`, `enquiries`, `projects`, `materials`, `pricing`, `quotations`, `documents`, `testimonials`, `conversations`, `consents`, `uploads`, and `relations`).
  - [x] Preserved backward compatibility for portfolio types (`Project`, `ProjectWithDetails`, `ProjectImage`, `PropertyType`).
  - [x] Common query indexes: `(status, assigned_to)`, `created_at`, customer `phone` lookup, `(is_published, has_client_permission)`, etc.
- [x] **Auditable Enquiry Status State Machine (`lib/enquiry-status.ts`)**:
  - [x] 10 confirmed sequential statuses: `new`, `contacted`, `site_visit_scheduled`, `measurement_done`, `quotation_sent`, `follow_up`, `approved`, `project_started`, `completed`, `lost`.
  - [x] Strict business rule validation (`validateStatusTransition`): illegal skips and backward transitions to `new` rejected; `lost` strictly requires non-empty `lost_reason`.
  - [x] Automated test suite in `tests/enquiry-status.test.ts` (5/5 passing).
- [x] **Versioned Pricing Architecture**:
  - [x] `price_rules` historical versioning (`version`, `effective_from`, `effective_to`, `active`) ensuring past quotes are never mutated.
  - [x] `estimates` records JSON snapshot of exact rule IDs and versions used.
- [x] **Migrations (UP & DOWN)**:
  - [x] `db/migrations/0001_initial_schema_up.sql`: Complete DDL creating all 23 tables, foreign keys, and indexes.
  - [x] `db/migrations/0001_initial_schema_down.sql`: Safe teardown dropping all tables in reverse dependency order.
  - [x] Migration runner `db/migrate.ts` with dry-run syntax verification and live execution support (`npm run db:migrate`, `npm run db:migrate --down`).
- [x] **Database Seeding (`db/seed/seed.ts`)**:
  - [x] 7 confirmed services, demo owner account, 6 placeholder projects (permission-flagged).
  - [x] 10 sample enquiries explicitly marked `"SAMPLE DATA"`.
  - [x] Sample materials and versioned price rules explicitly marked `"SAMPLE RATES, NOT REAL"`.
  - [x] Single-command execution: `npm run db:seed`.
- [x] **Secure Admin Authentication & Session Management**:
  - [x] OWASP-compliant salted `crypto.scrypt` password hashing and timing-safe verification.
  - [x] Cryptographically signed HMAC SHA-256 session tokens with `httpOnly`, `secure`, `sameSite=lax` cookies.
  - [x] In-memory sliding-window login rate limiting (max 5 failed attempts per 15 mins).
  - [x] Password reset request mock/token flow at `/admin/forgot-password`.
  - [x] 1-click test credential fill for Owner, Manager, and Team roles.
- [x] **Server-Side RBAC & Automated Permission Tests**:
  - [x] Strict role hierarchy (`owner`, `manager`, `team`) enforced on every server action and route handler.
  - [x] `tests/admin-permissions.test.ts` (14/14 assertions passing) verifying Team role cannot access leads or owner routes even by calling APIs directly.
- [x] **Dashboard Overview (`/admin`)**:
  - [x] 4 real-time KPI cards: New Enquiries Today, Follow-ups Due, Site Visits This Week, Quotes Awaiting Reply.
  - [x] "Needs Action Now" priority section for uncontacted leads (> 2h), overdue follow-ups, and upcoming visits.
  - [x] Quick search input jumping directly to filtered leads.
- [x] **Mobile-First Lead Management (`/admin/leads`)**:
  - [x] Multi-criteria filters: search query, status, service, property type, city, and sorting.
  - [x] Mobile cards layout fitting 360px viewports with $\ge 48\text{px}$ high native Call (`tel:`) and WhatsApp (`wa.me`) touch buttons.
  - [x] Automated 2-hour contact delay warning badge (`⚠️ Uncontacted (>2h)`).
- [x] **Lead Detail Workspace (`/admin/leads/[id]`)**:
  - [x] Comprehensive customer specs, AI assistant summary, and estimator calculation when available.
  - [x] Auditable state machine control showing ONLY valid forward transitions with mandatory `lost_reason` on lost leads.
  - [x] Interactive action tabs: Log Phone Call, Add Internal Note, Schedule Site Visit (with pre-approved WhatsApp confirmation preview), Follow-Up scheduler (+2, +5, +10 Day presets).
  - [x] Full chronological audit timeline of all events and updates with user name and timestamp.
- [x] **Admin PWA & Offline Resilience**:
  - [x] Web App Manifest (`/manifest.webmanifest`) and app icon (`/icon.svg`) matching Teak/Brass palette.
  - [x] Lightweight offline service worker (`/sw.js`) with friendly offline recovery shell.
  - [x] Real-time offline indicator (`components/admin/offline-indicator.tsx`) using React 19 `useSyncExternalStore`.
- [x] **Project & Media Management from Mobile Phone**:
  - [x] Project creation from approved enquiries copying customer specs, city, property type, and service with team allocation and target dates (`/admin/projects`).
  - [x] Fast mobile media uploader (`components/admin/mobile-media-uploader.tsx`) with camera roll multi-select, signed direct-to-storage API (`/api/storage/sign` and `/api/storage/upload`), per-file progress, retry on connection failure, and simulated throttling controls.
  - [x] Client-side photo compression (`lib/media/mobile-compress.ts`) downsampling 12MP/48MP photos to ~250–400KB on HTML5 Canvas.
  - [x] Zero-dependency client-side EXIF GPS coordinate stripping via canvas pixel rasterization, safeguarding client residential privacy.
  - [x] Client-side video poster frame snapshot generation (0.5s) without server transcoding overhead; production transcoding roadmap documented in `docs/video-transcoding.md`.
  - [x] Project Progress Updates timeline with "Share with customer" toggle, photo attachments, and pre-formatted "Copy WhatsApp message" button for supervisor client communication.
  - [x] Customer Progress Tracking Portal (`/track/[token]`) with unguessable 128-bit cryptographic tokens, expiry enforcement, admin revocation, and mobile-first live timeline.
  - [x] Portfolio Publishing Workflow (`components/admin/project-detail-panels.tsx`) with draft status, photo reordering, cover selection, AI-suggested alt-text helper, and **mandatory client permission gate** (hard block preventing publish without explicit consent).
  - [x] Confidential Staff Documents repository with session-authenticated streaming API (`/api/documents/[id]/download`) strictly blocking public or unauthorized downloads.
  - [x] Post-completion Testimonial Capture with explicit customer permission proof recording before public display.
  - [x] 8-Point Milestone Completion Checklist (site measurement, carpentry, electrical, cleaning, final photography, review, permission, handover).
  - [x] 41/41 automated tests passing across 4 suites (`tests/projects-permission.test.ts`, `tests/enquiry-status.test.ts`, `tests/admin-permissions.test.ts`, `tests/portfolio-publishing.test.ts`).
- [x] **Customer Estimator, Price Manager & Quotation Builder**:
  - [x] Pure pricing calculation engine (`lib/pricing/calculate.ts`) with zero UI dependencies, dimension helpers (feet/metres), range computation (-X% / +Y%), rounding rules (<₹25k to ₹100, >=₹25k to ₹1,000), minimum charges, and 100% unit test coverage (`tests/pricing-calculate.test.ts`).
  - [x] Admin Price Manager (`/admin/pricing`, Owner only) with versioned rules, effective date auditing, dynamic spreadsheet CSV Import/Export, and interactive "Preview Estimate" sandbox.
  - [x] Mobile-first Customer Cost Estimator Wizard (`/estimator` & `/estimate`) with 5-step flow, progress bar, `localStorage` state restoration, material quality cards (Basic / Standard / Premium), mandatory estimate disclaimer notice, and seamless lead submission pipeline.
  - [x] Post-Measurement Quotation Builder (`/admin/quotations`) with line item math (qty &times; area &times; rate), auto-prefill from customer estimates, configurable GST (0% or 18%), payment milestones schedule, revision versioning (`v1`, `Rev v2...`), and status flow (`draft` &rarr; `sent` &rarr; `approved` &rarr; `rejected`).
  - [x] Printable Official Sealed Quotation Document with letterhead header, line item table, totals, terms, verified physical seal stamp, and 1-click PDF print styling.
  - [x] 55/55 automated tests passing across 6 suites (`tests/pricing-calculate.test.ts`, `tests/pricing-quotation-integration.test.ts`, etc.).

### Phase 6: AI Assistant & Operations (Completed)

- [x] **Grounded Conversational AI Assistant ("Quanta" / குவாண்டா)**:
  - [x] Grounded strictly in confirmed client questionnaire facts (30 years woodworking experience, dedicated teams allocated per project, Tamil Nadu statewide and inter-state coverage, 7 confirmed services, physical site visit and measurement process, transparent quotation based on area and materials).
  - [x] Conversational Spoken Tamil, natural Tanglish, and warm English code-switching support with language mirroring and polite pacing (one question at a time).
  - [x] Zero-dependency Server-Sent Events (SSE) streaming API at `/api/chat` with backpressure control and client abort handling.
  - [x] LLM Provider abstraction (`lib/ai/types.ts`, `lib/ai/providers/anthropic-provider.ts`, `lib/ai/providers/mock-provider.ts`, `lib/ai/index.ts`) supporting Anthropic Claude 3.5 Sonnet streaming and deterministic offline testing.
  - [x] 6 Confirmed Assistant Tools (`lib/ai/tools.ts`):
    - `get_services`: Returns confirmed services with English and Tamil names.
    - `search_projects`: Verified completed project search filtered by service and city.
    - `calculate_estimate`: Pure pricing range calculation with mandatory disclaimer attached.
    - `save_enquiry_draft`: Direct registration of structured leads in database (`source: ai_chat`).
    - `request_human_callback`: Escalation to senior designer callback for structural or bespoke queries.
    - `get_business_info`: Returns 30-year credentials, physical site measurement workflow, and direct contacts.
  - [x] Multi-layer Security Guardrails (`lib/ai/guardrails.ts`):
    - Exact price trap detector: Intercepts demands for fixed prices and explains need for physical measurement while guiding to approximate ranges.
    - Adversarial prompt injection defense: Blocks "ignore previous instructions", DAN exploits, and system prompt extractions.
    - PII & Financial Sanitizer: Redacts 16-digit credit cards, 12-digit Indian Aadhaar numbers, PAN cards, CVVs, and passwords.
    - Unconditional date guarantee trap detector: Prevents premature delivery promises.
    - Mandatory AI disclosure notice: _"Quanta is an AI assistant. Kavi's team will personally review your enquiry."_
  - [x] In-Memory Rate Limiting & Safety Controls (`lib/ai/rate-limit.ts`):
    - Sliding window IP rate limiter (20 requests / 5 mins).
    - Session token budget cap (5,000 tokens per session).
    - Daily token ceiling and owner-controlled emergency kill-switch.
  - [x] Mobile-First Chat UI Component (`components/ai/chat-widget.tsx`, `components/ai/chat-wrapper.tsx`):
    - Floating pill launcher ("Chat with Quanta" • 30 Yrs Exp) positioned above mobile sticky contact bar.
    - Responsive bottom-sheet drawer on mobile (85vh) and elegant floating modal on desktop (420px &times; 620px).
    - Quick starter chips (Tamil & English), streaming word display, quick escape to human call / WhatsApp, and zero-weight lazy loading via `next/dynamic`.
  - [x] Admin AI Operations & Analytics Panel (`app/admin/ai/page.tsx`, `components/admin/admin-ai-panel.tsx`):
    - Live tracking of requests today, token volume, estimated cost (USD & INR), and leads converted.
    - Master kill-switch toggle with immediate UI feedback and role protection (`owner` and `manager`).
    - Guardrails and active tools registry status.
  - [x] 48/48 automated AI eval scenarios passing (`tests/ai-assistant-evals.test.ts`), bringing total automated test assertions to 103 across 7 suites with 0 type errors and 0 lint warnings.

---

## Log of Changes

- **2026-11-18**: Foundation setup with Next.js 16, TypeScript strict, next-intl bilingual routing, self-hosted Tamil font, and Zod env validation.
- **2026-11-21**: Design system completed with warm teak/brass palette and 15 accessible base UI components.
- **2026-11-21**: Global site shell completed: Header, Drawer, Sticky Mobile Contact Bar, Floating WhatsApp, Footer, SEO schema, Sitemap, Robots, Analytics, and Privacy Policy page.
- **2026-11-21**: High-converting, mobile-first Homepage completed with all 11 top-to-bottom sections, bilingual English and Tamil dictionaries, Schema.org FAQPage JSON-LD, server action enquiry handler.
- **2026-11-22**: Reusable Service Page Template and Location Pages system completed with typed data architecture (`lib/services-data.ts`, `lib/location-data.ts`), pre-filled enquiry forms, Breadcrumbs microdata, Service JSON-LD, and zero duplicated paragraphs across all 7 services.
- **2026-11-22**: Full Project Portfolio completed with URL-driven filters, mobile bottom sheet, responsive cards, touch/keyboard lightbox gallery, before/after comparison, Drizzle schema, automated security permission tests (7/7 passing), and pre-filled estimate enquiry CTA.
- **2026-11-22**: Relational database architecture completed: Drizzle ORM schema for 23 tables, auditable enquiry status state machine with 5/5 automated tests, versioned pricing engine, UP and DOWN migrations, dry-run & live migration runner (`npm run db:migrate`), and seed script (`npm run db:seed`) with verified facts and clearly marked sample data.
- **2026-11-22**: Secure Admin Login & Lead Management Platform completed: OWASP-compliant scrypt authentication, session cookies, rate limiting, strict server-side RBAC (14/14 automated permission tests passed), Dashboard Overview with 4 KPIs and "Needs Action Now" cards, mobile-first Lead List (`/admin/leads`) with $\ge 48\text{px}$ Call & WhatsApp touch targets, Lead Detail page (`/admin/leads/[id]`) with auditable status state machine, action panels, and PWA manifest + offline fallback shell.
- **2026-11-23**: Admin Project & Media Portfolio Publishing Engine completed: Mobile multi-photo/video uploader with client canvas compression (~250-400KB) and zero-dependency EXIF GPS stripping; client-side video poster frame snapshot generation with detailed transcoding roadmap (`docs/video-transcoding.md`); project progress update feed with WhatsApp pre-formatted copy; private tokenised customer tracking links (`/track/[token]`); portfolio publishing workflow with mandatory client permission lock; confidential staff documents streaming API (`/api/documents/[id]/download`); testimonial capture gating; 8-point completion checklist; and 41/41 passing automated tests.
- **2026-11-23**: Customer Cost Estimator, Admin Price Manager & Quotation Builder completed: Pure pricing engine (`lib/pricing/calculate.ts`) with unit conversion and rounding rules; 5-step mobile-first wizard (`/estimator` and `/estimate`) with `localStorage` persistence, quality tiers, and mandatory disclaimers; Owner-only Admin Price Manager (`/admin/pricing`) with versioned rules, CSV import/export, and preview calculator; and post-measurement Quotation Builder (`/admin/quotations`) with line item math, revisions, GST toggling, sealed printable PDF layout, WhatsApp sharing, and 55/55 passing automated test assertions.
- **2026-11-23**: Quanta AI Assistant completed: Text-based conversational AI assistant named "Quanta" (குவாண்டா) grounded in 30 years of woodworking craftsmanship across Tamil Nadu. Built with zero-dependency SSE streaming at `/api/chat`, multi-provider abstraction (`AnthropicProvider` & `MockProvider`), 6 confirmed tools, strict price-trap and prompt injection guardrails, PII redaction, token budgets & rate-limiting, lazy-loaded mobile bottom-sheet UI (`components/ai/chat-widget.tsx`), Admin AI Operations Panel (`/admin/ai`), and 48 automated scenario tests bringing total test coverage to 103 passing assertions.
- **2026-11-23**: Step A: Tamil Voice Provider Bake-Off completed: Defined `STTProvider` and `TTSProvider` interfaces (`lib/voice/types.ts`) with adapters for Sarvam AI (`saaras:v4`), Microsoft Azure AI Speech (`ta-IN-PallaviNeural` & `ta-IN-ValluvarNeural`), and Google Cloud (`Chirp / Chirp 3: HD`). Verified official documentation, limits, and pricing in `docs/voice-providers.md`. Created 40-sentence Tamil/Tanglish/Acoustic test suite with scoring CSV (`docs/voice-bakeoff-scoring.csv` & `public/voice-bakeoff-scoring.csv`). Built owner-only `/admin/voice-lab` bake-off tool with in-browser recording, side-by-side transcripts, latency, cost, and interactive 1-5 star TTS naturalness scoring. Added 19 automated tests (`tests/voice-providers.test.ts`), bringing total test coverage to 122 passing assertions across 8 test suites. Stopped after Step A for client review before implementing Step B Voice UX.
- **2026-11-23**: Quanta AI Platform Integration & Bundle Hardening: Added `<noscript>` fallback in `components/ai/chat-wrapper.tsx` for zero-JS browser resilience; implemented purple "Quanta AI Lead" source badges in `/admin/leads` and `/admin/leads/[id]`; created rich conversation summary card in lead workspace; validated zero client-bundle API secret leaks across `.next/static/`; verified 100% test pass rate across 122 assertions, 0 lint warnings, 0 type errors, and clean production compilation across all 19 routes.
- **2026-11-25**: Step A Voice Bake-Off Hardening & Live Docs Alignment: Re-verified official Sarvam (`saaras:v4` 30s REST cap), Azure Speech (Short Audio WAV/OGG constraint & F0/S0 limits), and Google Cloud (`ta-IN-Chirp3-HD-Aoede` voice naming, Opus `WEBM_OPUS`/`OGG_OPUS` sample-rate mapping, 1m/10MB sync quota) documentation in `docs/voice-providers.md`; added client-side 16kHz Mono PCM WAV conversion in `VoiceLabClient` so microphone recordings work uniformly across all three providers; registered optional voice env vars in `lib/env.ts` and `.env.example`. Step A remains ready for owner bake-off review prior to Step B.
- **2026-11-25**: Quanta Character Rig & 9-State Showcase Completed: Built lightweight, non-human architectural craft-parrot SVG companion (`components/ai/quanta-character.tsx`, `<8 KB` SVG+CSS vs 100 KB budget) using pure GPU `transform`/`opacity` keyframes in `app/globals.css`; implemented automatic pausing via `IntersectionObserver`, `visibilitychange`, chat-closed guard, and `prefers-reduced-motion` static poses; added polite ARIA live announcements and permanent `localStorage` dismissal toggle in `components/ai/chat-widget.tsx`; drafted Tamil/Tanglish/English welcome greetings in `lib/ai/greetings.ts` flagged for native review; created `/design/quanta` and `/design/kili` interactive 9-state showcase pages with illustrator layer specification (`docs/quanta-character-spec.md`).
- **2026-11-25**: Room Photo Upload & Design Ideas Platform Completed: Built mobile-first `/design-ideas` workflow + chat entry points with explicit 48-hour consent checkbox, client-side Canvas downsampling & EXIF GPS scrubbing, server-side binary magic-byte validation, malware polyglot guards, resolution bounds, and server JPEG `APP1` EXIF stripping (`lib/photo-ideas/validation.ts`); implemented Claude Vision + deterministic fallback analyzer returning Zod-validated observations, non-room/poor photo polite retake requests, 3 style directions with hex swatches labelled `"Preliminary suggestion, not a professional design"`, and zero invented measurements or structural feasibility claims (`lib/photo-ideas/analyze.ts`); wired `"Share with Kavi's team"` enquiry bundling (`source = "ai_photo"`) directly into Admin Leads list and detail pages alongside customer photo and preferences; implemented delete endpoint + 48-hour retention auto-purge job with audit logging (`lib/photo-ideas/storage.ts`, `/api/cron/photo-retention`); documented off-by-default AI Concept Image-Editing Pilot research (`docs/room-photo-concept-pilot.md`).
- **2026-11-25**: Adaptive 3D Modular Kitchen Configurator Completed: Installed `three`, `@react-three/fiber@9`, `@react-three/drei@10` with zero initial bundle load (`KitchenLauncher` strictly defers dynamic import until user tap on `"Try the 3D kitchen"` inside `/services/modular-kitchen` or `/kitchen-3d`); implemented 3 adaptive modes selected by hardware/preference capability signals + 1.1s FPS benchmark probe + continuous runtime auto-downgrade (`lib/kitchen-3d/capabilities.ts`): Mode C (zero-WebGL 2D interactive architectural elevation + plan), Mode B (balanced capped `dpr=1.5`, shadows off), and Mode A (soft shadows, `dpr=2`); enforced `frameloop="demand"`, `IntersectionObserver` + `visibilitychange` pausing, explicit Three.js geometry/material/renderer disposal on unmount, and graceful `webglcontextlost` Mode C fallback (`components/kitchen-3d/kitchen-3d-canvas.tsx`); integrated `"Save this design and get an estimate"` pre-filling `/estimator` with mandatory `"Concept only, final design after site measurement"` notice and server telemetry (`/api/kitchen-3d/telemetry`). Documented GLB/Draco/Meshopt/KTX2 asset budgets in `docs/kitchen-3d-spec.md`.
- **2026-11-25**: Technical SEO, Privacy Analytics, Attribution & Business KPI Dashboard Completed: Fixed `app/robots.ts` disallow boundary (`/design$` so `/design-ideas` remains crawlable); expanded `app/sitemap.ts` with canonical `/projects`, all 7 service routes, regional city pages, and public project slugs; cleaned structured data schemas (`HomeAndConstructionBusiness`, `Service`, localized `BreadcrumbList`, `FAQPage`, `CreativeWork`); added styled bilingual 404 recovery pages (`app/not-found.tsx`, `app/[locale]/not-found.tsx`); built zero-cookie first-party event beacon (`lib/analytics.ts`, `/api/analytics`), UTM/referrer attribution saved across all lead sources (`website_form`, `cost_estimator`, `ai_chat`, `ai_photo`), and native `PerformanceObserver` Core Web Vitals field monitoring (`components/site/telemetry-tracker.tsx`); added manual `contractValueInr` revenue tracking on approved projects; built `/admin/analytics` KPI Dashboard (`lib/kpi/compute.ts`) tracking device visitors, weekly enquiries, conversion funnel, quote acceptance, AI conversion, Call/WhatsApp clicks, and website revenue without premature targets; authored Tamil SEO, Plausible justification, Google Business Profile weekly checklist, and Monthly Review Template in `docs/seo-and-analytics.md`.

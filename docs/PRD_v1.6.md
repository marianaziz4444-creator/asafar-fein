# أسافر فين؟ – Product Requirements Document

**Version:** 1.6  
**Status:** Draft – brand tokens and UI system require product-owner approval and accessibility validation  
**Date:** 01 January 2027

أسافر فين؟

ASAFAR FEIN

PRODUCT REQUIREMENTS DOCUMENT

MVP • Egypt Hotel Discovery & Comparison Platform

| Document control | Value |
| --- | --- |
| Version | 1.6 – Owned video content and official social channels – Brand identity, design system, iconography and motion |
| Date | 01 January 2027 |
| Status | Draft for product-owner approval |
| Primary market | Egypt; pilot destinations: Hurghada and Sharm El Sheikh |
| Product model | Hotel discovery, comparison and outbound booking referrals |
| Implementation approach | AI-assisted coding; modular monolith; API-first integrations |

Core principle: Trustworthy information before feature volume.

## 1. Executive Summary

أسافر فين؟ is an Arabic-first travel discovery platform that helps people in Egypt discover hotels, understand their facilities and trade-offs, compare suitable options, watch real experiences, and continue to a trusted external booking provider.

The MVP is not an online travel agency and will not process bookings or payments. Its initial value is decision support: structured hotel information, transparent sources, useful filters, side-by-side comparison, and original or properly licensed media.

The product will prefer free/open data sources and free tiers wherever practical. The recommended MVP backend platform is Supabase Free, using managed PostgreSQL plus Supabase Auth and Storage where appropriate. This is a proposed default, subject to M0 validation of current quotas, commercial terms, deployment fit, security, backup/restore procedures, and total operating cost. Free data is not assumed to include reliable hotel inventory, live room availability, or bookable prices; those capabilities remain gated behind approved partner access or a licensed provider.

### 1.1 Product goals

- Help a visitor find relevant hotels in Hurghada or Sharm El Sheikh without needing to know a hotel name.
- Make hotel information understandable, comparable, and traceable to its source.
- Allow visitors to compare two or three hotels before leaving to book externally.
- Publish original video experiences and destination content that differentiates the brand.
- Give the owner a simple CMS to manage destinations, hotels, facilities, editorial content, and booking links.
- Launch a measurable MVP with low fixed operating costs and a clear path to paid integrations later.
### 1.2 Non-goals for MVP

- No internal booking, payment, cancellation, refund, or reservation management.
- No scraping of Booking.com, Expedia, Google, Tripadvisor, or other websites.
- No claim that a displayed price is live unless returned by an approved provider for the exact search parameters.
- No copying or republishing third-party reviews, hotel photos, or descriptions without explicit usage rights.
- No native mobile application, loyalty program, AI chatbot, price alerts, or advanced personalization.
## 2. Product Strategy & Scope

### 2.1 Target users

| Segment | Primary need | MVP support |
| --- | --- | --- |
| Families | Kids facilities, pools, aqua parks, beach, meal plan, value | Family filters and structured facilities |
| Couples | Quietness, beach quality, dining, room experience, location | Couples-friendly tags and video/editorial content |
| Budget-conscious travellers | Understand total value and avoid unsuitable choices | Budget-oriented filters and transparent booking links |

### 2.2 Initial market and content scope

- Country: Egypt only.
- Pilot destinations: Hurghada and Sharm El Sheikh.
- Initial catalogue target: 30–50 hotels, subject to verified data and content rights.
- Language: Arabic-first (RTL). English-ready architecture; English UI may be activated after Arabic MVP acceptance.
- Currency: display currency is configurable. Do not imply that a converted reference amount is a provider's bookable price.
### 2.3 MVP modules

| Module | MVP requirement | Priority |
| --- | --- | --- |
| Destinations | Destination landing pages, intro, hotel listing and related videos | P0 |
| Hotel directory | Search, filters, sorting, cards and pagination | P0 |
| Hotel details | Profile, facilities, location, licensed gallery, pros/cons with provenance, videos and outbound links | P0 |
| Comparison | Compare 2–3 hotels on consistent fields; show unknown values explicitly | P0 |
| Video & experiences | Embed/host owned or authorized video; associate with hotel/destination | P0 |
| Admin CMS | Secure admin CRUD, publishing workflow, media and source metadata | P0 |
| SEO & analytics | Indexable public pages, metadata, sitemap, analytics events | P0 |
| Guest favourites | Local browser-based saved list, no account required | P1 |
| Authentication | Accounts and cloud-synced favourites | Later |
| AI assistant | Conversational recommendations | Later |

## 3. Core User Journeys

1. Discover: Home → choose destination or trip type → browse hotel results → open hotel details.
1. Search: Enter destination and optional filters → see matching hotels → sort by relevance, rating source, or available verified price.
1. Evaluate: Open hotel details → review facilities, source dates, pros/cons, photos, videos, location, and booking options.
1. Compare: Add 2–3 hotels to comparison → review differences → open selected hotel or external booking provider.
1. Admin publishing: Admin signs in → creates/edits hotel → attaches source and rights metadata → previews → publishes.
## 4. Functional Requirements

| ID | Feature | Requirement | Priority |
| --- | --- | --- | --- |
| FR-001 | Home page | The home page shall explain the product and provide destination discovery, a hotel search entry point, featured hotels, and recent video/editorial content. | P0 |
| FR-002 | Destination pages | Each destination page shall show its name, original editorial introduction, available hotels, and associated content. | P0 |
| FR-003 | Hotel listing | Users shall browse hotel cards with name, destination, cover image, star classification where verified, source-attributed rating where licensed, and key facilities. | P0 |
| FR-004 | Search | Users shall search by destination and hotel name. Search shall tolerate case and common Arabic/English spelling variations where feasible. | P0 |
| FR-005 | Filters | Users shall filter by destination, star category, facilities, beach access, aqua park, family suitability, meal plan, and price only when valid price data exists. | P0 |
| FR-006 | Sorting | Users shall sort by relevance, name, and verified rating. Price sorting is available only when comparable provider prices exist for the same query. | P0 |
| FR-007 | Hotel details | A hotel page shall show overview, location, facilities, gallery, content, pros/cons, data sources, last-verified dates, and outbound booking links. | P0 |
| FR-008 | Comparison | Users shall compare 2–3 hotels using normalized fields. Missing or unverified values shall display as Unknown/Not verified, not as No. | P0 |
| FR-009 | Video content | The platform shall embed videos from permitted sources or serve owner-authorized media. Each item shall identify its related hotel/destination. | P0 |
| FR-010 | Outbound booking | Booking links shall open the configured partner or official hotel website. Affiliate links shall be clearly disclosed and tracked as outbound events. | P0 |
| FR-011 | Admin authentication | Admin routes and write operations shall require authentication and role-based authorization. | P0 |
| FR-012 | Hotel CMS | Admins shall create, edit, preview, publish, unpublish, and archive hotel records. | P0 |
| FR-013 | Data provenance | Important hotel fields and media assets shall store source, verification status, checked date, and rights/usage notes. | P0 |
| FR-014 | Content workflow | Records shall support Draft, Pending Review, Published, Needs Update, and Archived states. | P0 |
| FR-015 | SEO | Public pages shall have unique title/description, canonical URL, Open Graph metadata, sitemap inclusion, and crawlable server-rendered content. | P0 |
| FR-016 | Responsive UI | All public journeys and admin essentials shall work on mobile, tablet, and desktop; Arabic RTL shall be supported. | P0 |
| FR-017 | Analytics | Track search, filter use, hotel detail views, compare actions, video engagement, and outbound booking clicks. | P0 |
| FR-018 | Favourites | Visitors may save hotels locally in their browser without creating an account. | P1 |
| FR-019 | Contact/report | Visitors may report incorrect hotel information or broken links using a simple form. | P1 |

## 5. Data Model & Data Quality

### 5.1 Core entities

| Entity | Key fields (indicative) |
| --- | --- |
| Destination | id, slug, name_ar, name_en, country_code, description_ar, description_en, coordinates, status |
| Hotel | id, slug, name_ar, name_en, destination_id, address, coordinates, star_classification, overview, status |
| Facility | id, code, name_ar, name_en, category |
| HotelFacility | hotel_id, facility_id, value/status, source_id, verified_at |
| HotelMedia | id, hotel_id, media_type, URL/storage_key, caption, source_id, rights_status, attribution, sort_order |
| HotelSourceRecord | id, hotel_id, source_name, source_url, field_group, checked_at, verification_status, notes |
| HotelOpinion | id, hotel_id, type(pro/con), text, basis, source_id, reviewed_at, disclaimer |
| BookingLink | id, hotel_id, provider_name, URL, affiliate_flag, active, last_checked_at |
| Video | id, title, platform, embed_url, hotel_id/destination_id, rights_status, published_at |
| AdminUser | id, email, role, status, created_at |
| AuditLog | id, admin_user_id, action, entity_type, entity_id, timestamp |

### 5.2 Data quality rules

- Never infer a facility from an image or from a hotel's marketing category.
- Unknown, Not verified, Not applicable, and No are distinct states.
- Every externally sourced factual field must retain provenance and a checked date.
- Ratings must remain attributed to their original provider; do not merge ratings from different platforms into one score.
- Do not publish a price without currency, stay dates, occupancy, room/board context, provider, and checked timestamp.
- Do not persist or display provider content beyond its licence and retention rules.
- Hotel identity matching must be reviewed where confidence is low; avoid silently merging similarly named properties.
## 6. Free / Low-Cost API Strategy

Principle: use open datasets and free tiers for supporting capabilities, but keep the hotel catalogue owned and curated by the product. Free APIs are not a substitute for licensed hotel inventory or live booking rates.

| Capability | Preferred starting option | Cost/limits and implementation rule |
| --- | --- | --- |
| Hotel catalogue | Owner-curated records; seed only from permitted open data or direct hotel submissions | No reliable universal free hotel-content API is assumed. Do not scrape OTAs. |
| Map display | OpenStreetMap data with a compliant tile provider or self-hosted tiles | OSM data is open under ODbL; public tile servers have separate usage policies. Attribution required. |
| Geocoding | Provider-abstracted geocoding; use manually entered coordinates for initial pilot | Public Nominatim has strict limits and restrictions; do not use it as a generic geocoding backend generated by a vibe-coding platform. |
| Currency reference | Frankfurter API | Free, no API key; reference exchange rates only, not guaranteed transaction/booking rates. |
| Images | Owner-provided hotel media, hotel permission, licensed media, or Unsplash for generic destination/editorial imagery | Unsplash API requires hotlinking and attribution; its licence/API rules do not grant rights to hotel-specific images. |
| Live hotel prices | Not included in MVP | Booking.com Demand API requires Managed Affiliate Partner access and credentials; Expedia Rapid requires partner approval. Treat as future gated integrations. |
| Reviews/ratings | Do not import in MVP unless an approved API/licence is secured | Display only permitted ratings with provider name, count, and date. |
| Weather (optional later) | A provider with a documented free tier, behind an adapter | Not an MVP dependency; validate current terms and quotas before use. |

### 6.1 API adapter design

All external providers must be called server-side through an adapter layer. UI components must not call providers directly. Each adapter must expose normalized domain objects, timeout handling, retries where safe, caching, rate-limit handling, health status, and source attribution.

Suggested interfaces: HotelContentProvider (only if a licensed content source is approved), GeocodingProvider, CurrencyRateProvider, MapProvider, and BookingPartnerProvider. The system must work when any optional provider is disabled.

### 6.2 Free-first constraints

- No paid API is required for the MVP critical path.
- A provider may be enabled only after its licence, commercial use, caching, attribution, rate limits, and data-retention rules are reviewed.
- Store API keys only in server-side environment variables; never expose secrets to the browser or commit them to Git.
- Add per-provider request limits, timeouts, logs, and a kill switch.
- Use mock adapters and curated seed data for local development and automated tests.
- Do not design the UI around fields that no approved data source can legally supply.

### 6.3 API-First Hotel Data Acquisition Strategy

**Objective**

The primary data-acquisition strategy is to identify and evaluate existing official travel, tourism, hotel, and hospitality APIs that can provide reliable hotel information and related content. Prefer genuinely free plans or commercially usable free quotas where available. API availability, coverage, pricing, and rights must be verified; none are assumed.

The project must evaluate existing providers before committing to AI-based web research or manual collection as the primary enrichment mechanism.

**Priority 1 — Discover and evaluate existing APIs**

During M0, assess official APIs and partner programmes from:
- Online travel agencies (OTAs).
- Hotel booking and accommodation platforms.
- Travel and tourism content providers.
- Hotel review and destination information platforms.
- Hotel affiliate networks and travel data providers.
- Official tourism and government sources.

Candidate providers for investigation (not approved integrations or guaranteed access):
- Tripadvisor Content API / Terra.
- Amadeus Self-Service APIs.
- Booking.com Demand API.
- Expedia Rapid API.
- Agoda affiliate APIs and hotel data feeds.
- KAYAK affiliate/travel APIs.
- Travelpayouts hotel-related feeds and partner APIs.

**API evaluation criteria**

Evaluate each candidate against:
1. Genuine free access, free monthly quota, and overage costs.
2. Explicit commercial-use permission for a travel discovery platform.
3. Egypt coverage and completeness, especially Hurghada and Sharm El Sheikh.
4. Available hotel fields: identity, description, address, coordinates, amenities, facilities, and classification.
5. Media availability and image display, attribution, caching, retention, and reuse rights.
6. Ratings/reviews availability and their licensing/attribution requirements.
7. Pricing/availability fields, occupancy, stay dates, currency, taxes, and booking links, if supported.
8. Data freshness and update frequency.
9. Documentation, authentication, rate limits, pagination, response format, reliability, and technical effort.
10. Partner approval, affiliate registration, minimum traffic, commercial agreements, payment-card requirements, and certification.
11. Property identity resolution, duplicate handling, and branch/property matching.
12. Storage, caching, retention, redistribution, and deletion restrictions.

**M0 API Feasibility Register**

M0 must produce a register containing provider name, official documentation URL, API product/endpoints, fields, sample Egypt results, free quota and overage costs, commercial/licensing status, media and attribution rules, authentication/approval requirements, storage/caching restrictions, integration complexity, and a decision: Approved, Conditional, Rejected, or Pending Provider Approval.

**Selection rules**

- Prefer official APIs and documented partner integrations over unofficial aggregators.
- Prefer commercially permitted free quotas, but never select on price alone.
- Access to hotel data does not automatically grant rights to republish images, descriptions, ratings, or reviews.
- A sandbox/testing quota does not establish production access.
- Do not make the MVP dependent on unapproved production access or unconfirmed commercial permissions.
- Multiple providers may supply different capabilities.
- Integrate all providers through replaceable server-side adapters and comply with each provider's terms.
- A candidate may be recommended for further assessment, but it must not be described as free, approved, available, or commercially usable until verified from current official terms and actual access.

**Priority 2 — Hybrid AI fallback**

If no single API or combination of APIs provides sufficient coverage, quality, rights, and affordable production access, use the Hybrid AI-based enrichment approach in Section 6.4. If APIs cover only some fields, retain them for those fields and use the fallback only for gaps. The fallback must preserve the core catalogue, data model, and public UI.

**Decision gate**

Complete the API-first assessment before selecting the Hybrid fallback as the primary enrichment mechanism. The product owner must approve the strategy before implementation. The system must remain usable when any external API or AI provider is unavailable.

### 6.4 Hybrid AI-Based Data Enrichment

**Objective**

Provide a controlled alternative when approved APIs cannot supply sufficient hotel information or when their commercial access requirements are not feasible for the MVP.

**Architecture**

The Hybrid approach combines:
1. **Curated database:** stores approved and verified core hotel records.
2. **Approved API integrations:** supply data from providers that pass the Section 6.3 review.
3. **AI research layer:** discovers, extracts, and structures additional information from permitted sources.
4. **Validation layer:** checks evidence, consistency, freshness, and verification state.
5. **Admin approval:** supports review and approval of individual field-level changes.

**Permitted AI-assisted research**

AI may assist with hotel descriptions and general information, facilities/amenities, beach characteristics and access, family/couples suitability indicators, nearby activities and attractions, location/address cross-checking, identifying missing/conflicting data, and drafting editorial summaries or potential pros/cons.

AI must not independently establish official licensing, official hotel star classification, or legal verification status. Those require the official evidence defined in the Egypt-only hotel policy.

**Execution and governance rules**

- AI research must not run on every public page visit.
- Admins may trigger research manually; scheduled jobs may identify stale or missing fields.
- AI findings are stored as suggestions with supporting source evidence, not directly published.
- Individual field changes must be reviewable and approvable.
- Existing approved data remains available if an AI provider fails.
- AI-generated statements must not be labelled officially verified without the required evidence.
- Images, reviews, ratings, and videos remain subject to their existing authenticity, licensing, attribution, and publication rules. AI must not generate or invent hotel photos, reviews, ratings, or experiences.
- Every externally sourced factual field must retain its source and last-checked timestamp.
- Refresh intervals are configurable by field/source and must respect provider quotas and retention policies.
- Failed, unsupported, or conflicting research must never overwrite approved data.

**Cost controls**

Use suitable free tiers/economical models; enforce configurable monthly budgets and request limits; cache approved findings; deduplicate research; log model/provider usage, cost, and failures; and support disabling any AI provider without affecting public hotel pages.

**Acceptance criteria**

- Approved hotel information remains available without AI services.
- AI findings are not published without required review and approval.
- Every external factual update retains provenance and a last-checked timestamp.
- Failed or conflicting research cannot overwrite approved values.
- AI usage stays within configurable cost limits.
- Disabling an AI provider does not break public catalogue pages.


### Data domains and source-of-truth separation

The platform separates data into **five** domains (the supplied proposal described four groups but enumerated five):
| Data domain | Preferred source of truth / acquisition route |
|---|---|
| Hotel identity and official verification | Egyptian Ministry of Tourism and Antiquities and other authoritative official evidence |
| Hotel content and facilities | Approved travel APIs, official hotel sources, and reviewed direct submissions |
| Images, reviews, and ratings | Explicitly licensed APIs or content supplied with documented permission; exact-property photo verification remains mandatory |
| Prices and availability | Approved booking APIs/partners only, with dates, occupancy, currency, taxes, and terms made explicit; not a baseline MVP promise |
| Nearby activities | Approved place/tourism APIs and permitted, verifiable local sources; Egypt-only and coordinate/radius rules continue to apply |

No single provider is assumed to cover all domains. Provider coverage and rights must be evaluated field-by-field. Google Places may be evaluated for place discovery/geographic context, but its storage, caching, attribution, and reuse terms must be reviewed before any use; it is not automatically an approved source for the core hotel catalogue.


### Initial provider investigation order (hypothesis only)

For M0 research prioritization, investigate Tripadvisor and Amadeus first, then Agoda, Booking.com, and Expedia, followed by KAYAK and Travelpayouts. This is only an investigation order based on the proposed capability fit; it is not a statement that any provider currently offers free commercial access, Egypt coverage, image reuse rights, or production approval. Verify all such details against current official provider documentation and written terms during M0.

## 7. Technical Requirements & Suggested Stack

| Layer | MVP recommendation | Notes |
| --- | --- | --- |
| Web application | Next.js + TypeScript | SSR/SEO-friendly; Arabic RTL; responsive |
| UI | Tailwind CSS + accessible component library | Create tokens and reusable components |
| Backend | Next.js server routes/actions in a modular monolith | Keep provider integrations and domain logic out of UI |
| Database / backend platform | Supabase (managed PostgreSQL) | Recommended MVP default: start on Free for development/prototype; verify current quotas, inactivity pausing, backup/restore, commercial suitability and production readiness at M0. PostgreSQL remains portable. |
| ORM/migrations | Prisma or Drizzle, or Supabase CLI migrations | Select one migration authority during M0; do not maintain competing schema histories. All migrations must be version-controlled and reproducible. |
| Authentication | Supabase Auth | Admin/editor authentication only in MVP; enforce role authorization and least privilege. Public accounts remain deferred. Validate session handling and RLS design. |
| Media | Supabase Storage initially for authorized images; external video hosting/embeds | Free storage is limited; do not use Supabase Storage as a video hosting strategy. Rights and attribution checks remain mandatory. Keep storage access behind an adapter. |
| Search | PostgreSQL full-text/trigram initially | Dedicated search service only when measured need exists |
| Hosting | A platform suitable for Next.js, selected at M0 | Recheck commercial-use, bandwidth, build and sleep limits before production; hosting is evaluated separately from Supabase. |
| Monitoring | Structured logs + error monitoring free tier | Never log credentials or personal data |

### 7.1 Architecture rules
### 7.2 Supabase implementation recommendation

Supabase is the recommended MVP backend platform, while PostgreSQL remains the underlying relational database and the portable source of truth. This is a proposed default pending M0 validation, not a commitment to use every Supabase feature.

- Start with Supabase Free for development, integration, and a controlled prototype only after M0 verifies current official plan limits and project suitability.
- Keep the application as a modular monolith. Next.js server-side routes/actions own business rules, validation, authorization decisions, and provider adapters. Do not move core domain logic into database triggers or client-side Supabase calls.
- Use Supabase PostgreSQL for relational data. Keep migrations in one source of truth (Supabase CLI migrations or the selected ORM); never mix independent migration histories.
- Use Supabase Auth for Owner/Admin and Editor access only. Public user accounts and cloud-synced favourites remain out of scope.
- Apply Row Level Security (RLS) to exposed tables and storage buckets as defence in depth. Test policies explicitly. The service-role/secret key must remain server-side and must never enter browser bundles.
- Use Supabase Storage only for authorized image assets if its quota and delivery limits fit. Do not store or serve hotel videos through the MVP database/storage bucket by default; use approved external video hosting or authorized embeds.
- Do not rely on Free-plan automatic backups. Establish scheduled logical database exports and off-site retention, and test restore before any real production data is entered.
- Free-plan projects may pause after a period of inactivity and have finite database, storage, and egress quotas. These are prototype constraints, not acceptable assumptions for a production availability commitment.
- Before public production launch, explicitly approve the hosting/database plan, backup and restore evidence, monitoring, security configuration, data export path, and monthly cost. Upgrade or migrate if the Free tier cannot meet those requirements.
- Keep persistence and storage access behind repository/provider interfaces so the application can move to another PostgreSQL host or object-storage provider without rewriting domain logic.

Official plan limits and policies change. M0 must verify them directly from Supabase's current pricing and documentation rather than hard-coding quotas as permanent product requirements.


- Start as a modular monolith; do not introduce microservices for the MVP.
- Separate presentation, application/use-case, domain, persistence, and provider-adapter concerns.
- Use stable internal hotel IDs; external provider IDs belong in source-mapping tables.
- All schema changes must be migration-based and reproducible.
- Use seed scripts with clearly labelled demo data; never present demo records as verified live data.
- Provide a health endpoint and graceful degradation for optional integrations.
## 8. Non-Functional Requirements

| Area | Requirement |
| --- | --- |
| Performance | Set a measurable baseline: public pages should render quickly on mid-range mobile; optimize images, lazy-load media, and monitor Core Web Vitals. |
| Availability | MVP target 99.5% monthly availability where hosting tier supports it; disclose provider-dependent functionality. |
| Security | HTTPS, secure admin sessions, least privilege, input validation, CSRF protections as applicable, rate limits, secure headers, dependency updates. |
| Privacy | Collect minimum personal data; analytics consent/cookie requirements to be reviewed for applicable jurisdictions. |
| Accessibility | Semantic HTML, keyboard support, visible focus, contrast, alt text, reduced-motion support. |
| Localization | Arabic RTL first; database and routes must support English labels and LTR later. |
| Maintainability | Typed contracts, linting, formatting, automated tests, documented setup, no secrets in source control. |
| SEO | SSR/indexable public pages, unique metadata, canonical URLs, sitemap, robots.txt, breadcrumbs and appropriate structured data. |

## 9. UX / Page Inventory

| Page | Required sections |
| --- | --- |
| Home | Brand proposition, destination search, featured destinations, selected hotels, trip-type discovery, latest videos, footer |
| Destination | Intro, destination facts/editorial, filters, hotel cards, related videos |
| Hotel listing/search | Search summary, filters, sorting, cards, pagination/empty state |
| Hotel detail | Header, gallery, overview, facilities, location/map, pros/cons, videos, source/last checked, booking links |
| Compare | 2–3 hotel columns/cards, normalized comparison rows, missing-data labels, remove/swap controls |
| Videos | Video grid, filters by destination/hotel, individual video detail or embed |
| About/legal | About, contact, privacy, terms, cookie notice, affiliate disclosure, content/copyright policy |
| Admin | Dashboard, destinations, hotels, facilities, media, videos, booking links, sources, users/roles, audit log |

## 10. Admin & Editorial Workflow

- Roles: Owner/Admin and Editor. Editors cannot manage roles or critical system settings.
- Hotel lifecycle: Draft → Pending Review → Published → Needs Update → Archived.
- Publishing checklist: required fields, source metadata, image rights, link validation, Arabic copy review, preview.
- Admin edits must create audit log entries.
- Support bulk import via validated CSV only after the manual workflow is stable.
- Admin must be able to mark a field as unverified and schedule/recommend re-check.
## 11. Analytics & Success Metrics

| Event/KPI | Definition |
| --- | --- |
| search_submitted | User submitted a destination/hotel search |
| filter_applied | A search filter was applied |
| hotel_detail_viewed | A hotel detail page was opened |
| comparison_added | A hotel was added to comparison |
| comparison_viewed | Comparison page/panel was viewed |
| video_started | A video was started (where measurable) |
| booking_outbound_clicked | User clicked an external booking link; include provider and hotel IDs |
| Data completeness | Share of published hotels meeting required field completeness |
| Data freshness | Share of key fields checked within their defined freshness window |
| Broken-link rate | Share of tested outbound links that fail validation |

Initial targets must be set after baseline traffic and data collection. Do not invent conversion targets before the product has real usage data.

## 12. QA, Acceptance & Release Gates

### 12.1 Test coverage

- Unit tests for validation, comparison logic, filters, normalization, and provider adapters.
- Integration tests for database repositories, admin permissions, and provider failure handling.
- End-to-end tests for search → details → compare → outbound booking.
- Responsive and cross-browser tests for mobile, tablet, and desktop.
- Security tests for authorization, input handling, rate limiting, and secret exposure.
- SEO checks for metadata, canonical URLs, sitemap, robots, and rendered content.
- Data QA for source attribution, stale records, duplicate hotel identity, unknown values, and broken links.
### 12.2 Release gates

- Zero open Blocker/Critical defects.
- All P0 acceptance criteria pass.
- No unlicensed media or unapproved third-party review content is published.
- No unverified or stale value is presented as confirmed fact.
- Admin access and authorization tests pass.
- Production secrets, backups, monitoring, and rollback approach are verified.
- A database backup has been exported off-platform and a restore test has passed; Free-tier pausing/quota constraints have been addressed or a production-suitable plan has been approved.
- Business owner signs off the release candidate.
## 13. MVP Acceptance Criteria

- A visitor can browse the two pilot destinations and open their published hotel lists.
- A visitor can search by destination/name and apply supported filters.
- A visitor can open a hotel page and identify which important facts are verified, unknown, and when they were checked.
- A visitor can compare at least two and up to three hotels without treating missing values as negative values.
- A visitor can play permitted video content and open a valid external booking link.
- An authorized admin can create, edit, preview, publish, unpublish, and archive destinations and hotels.
- The public site is usable in Arabic RTL on common mobile and desktop viewports.
- Public pages expose crawlable content and valid SEO metadata.
- The app remains usable if optional third-party APIs are unavailable.
- No API key or secret is exposed in client bundles, repository history, or logs.
## 14. Delivery Roadmap

| Phase | Indicative timing | Deliverables / exit criteria |
| --- | --- | --- |
| 0. Product, Data & API Feasibility Validation | Weeks 1–2 | Approved PRD and pilot scope; pilot destination/hotel shortlist; API Feasibility Register covering travel/tourism providers; verified free quotas and commercial-use rights; sample API responses tested against Egyptian hotels; assessment of hotel content, facilities, images, ratings, and pricing coverage; API-first / partial API / Hybrid AI fallback decision; content licensing/data-rights checklist; hosting, database, and authentication feasibility. **Exit:** product owner approves the data-acquisition strategy before catalogue integration is implemented. |
| 1. UX & technical foundation | Weeks 3–4 | Sitemap, wireframes, design system, schema, app skeleton, CI checks, seed data |
| 2. Core catalogue | Weeks 5–7 | Admin CMS, destinations, hotel records, facilities, media provenance, public listing/detail pages |
| 3. Decision tools | Weeks 8–9 | Search, filters, comparison, video associations, outbound booking links |
| 4. Quality & SEO | Weeks 10–11 | Automated tests, responsive fixes, security checks, SEO, analytics, data QA |
| 5. Private beta | Week 12 | Production candidate, selected-user feedback, critical fixes, launch decision |

Timing is an initial planning estimate for a small focused team using AI coding assistance. Re-estimate after the data and API feasibility spike.

## 15. Risks & Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| No free source provides usable live hotel prices | High | Exclude live prices from MVP; use outbound links; apply for affiliate partnerships in parallel. |
| Free APIs change quotas/terms | Medium | Provider adapters, quota monitoring, caching, kill switches, manual fallback. |
| Unlicensed hotel photos/reviews | High | Use hotel permission, owned media, approved embeds, and documented licences. |
| Stale/inaccurate hotel information | High | Source and freshness metadata, review workflow, report-correction form. |
| Scope creep from AI coding | High | P0/P1 labels, explicit non-goals, acceptance criteria, require approval for new scope. |
| Free hosting limitations | Medium | Prototype on free tier; verify commercial terms, backups, bandwidth, build limits before launch. |
| Duplicate hotel records | Medium | Stable internal IDs, source mappings, manual review for uncertain matches. |

## 16. AI Coding Agent Implementation Instructions

This PRD is the product contract. The coding agent must not implement all modules in one giant generation step. It must work incrementally, preserve architectural boundaries, and stop for clarification when a requirement is ambiguous.

1. Read this PRD fully before changing files. First produce a proposed repository structure, architecture summary, implementation plan, and list of assumptions.
1. Implement one milestone at a time. Do not start the next milestone until the current one builds, passes tests, and is reviewed.
1. Create a TASKS.md or equivalent backlog mapping each FR ID to code changes and tests.
1. Use TypeScript strict mode, linting, formatting, typed request/response schemas, and database migrations.
1. Keep all provider calls server-side. Put credentials in environment variables and provide .env.example with placeholder names only.
1. Implement mock providers and seed data first. Do not make external APIs a hard dependency for local development or tests.
1. Never scrape websites or bypass authentication, rate limits, paywalls, or terms of service.
1. Do not fabricate hotel facts, ratings, availability, prices, photos, or review text. Clearly label seeded/demo content.
1. Use accessible, responsive components and test Arabic RTL layouts.
1. Write unit, integration, and end-to-end tests alongside each feature.
1. At the end of each milestone, report changed files, migrations, tests run, test results, known limitations, and next steps.
1. Do not add AI chatbot, public accounts, booking/payment, price alerts, or other non-MVP features unless the product owner explicitly approves a scope change.

### API-First Implementation Rules (Mandatory)

1. Before implementing AI-based data enrichment, research and evaluate official travel, tourism, hotel, and hospitality APIs using Section 6.3.
2. Prioritize providers with commercially permitted free access or suitable free monthly quotas, but verify actual commercial terms.
3. Verify real access, Egypt coverage, available fields, production limitations, and licensing requirements from current official documentation and provider approval.
4. Never assume a testing/sandbox quota is free for commercial production use.
5. Produce the M0 API Feasibility Register and recommend the most suitable provider combination.
6. Do not begin production API integration until access and intended usage permissions are confirmed.
7. If no suitable API combination exists, propose the Section 6.4 Hybrid AI fallback and document why API-first was rejected or partially adopted.
8. Keep API and AI providers replaceable through independent adapters; preserve the curated catalogue and public UI if a provider is disabled.
9. Never invent API capabilities, credentials, access approvals, sample responses, or provider terms.
10. Obtain explicit product-owner approval of the data-acquisition strategy before implementing catalogue integrations or AI enrichment.
11. Keep official hotel identity/licensing verification separate from AI research; AI cannot confer official verification.
12. Never use AI-generated, stock, generic, or unrelated imagery as hotel photos. Apply the Hotel Photo Authenticity policy in Section 22.

## 17. Suggested Milestones for the Coding Agent

| Milestone | Implementation slice | Definition of done |
| --- | --- | --- |
| M0 | Repository bootstrap, lint/typecheck/test scripts, env validation, CI | Clean install/build; health page; documented setup |
| M1 | Database schema, migrations, seed data, admin auth/roles | Migration and seed reproducible; protected admin routes |
| M2 | Admin CRUD for destinations, hotels, facilities, sources, media | Validation, audit log, draft/publish workflow |
| M3 | Public home, destination, hotel listing and detail pages | Responsive Arabic RTL pages with seeded content |
| M4 | Search, filters, sorting, comparison | P0 flows and tests pass; unknown values handled correctly |
| M5 | Video content, booking links, analytics, SEO | Embeds and links validated; tracking and metadata verified |
| M6 | Hardening, QA, security, beta deployment | Release gates passed; runbook and rollback notes documented |

## 18. Open Decisions Requiring Product Owner Approval

| Decision | Recommended default | Status |
| --- | --- | --- |
| English at MVP launch? | Arabic launch; English-ready architecture | Open |
| Hotel count for pilot? | 30–50 records if data rights and verification permit | Open |
| Admin authentication provider? | Choose after hosting/database decision | Open |
| Map provider/tiles? | OSM-based compliant provider; no reliance on public tile server for scale | Open |
| Hotel images? | Hotel permissions/owned media first; generic Unsplash imagery only for editorial placeholders | Open |
| Exact hosting/database free tiers? | Compare current commercial-use, quota, backups, and sleep limits before selection | Open |
| AI coding tool? | Tool-agnostic instructions; adapt prompt/workflow to chosen agent | Open |
| Brand design system? | Approve palette, logo, typography and visual references separately | Open |

## 19. API & Policy Reference Links

- Booking.com Demand API prerequisites — https://developers.booking.com/demand/docs/getting-started/prerequisites (Partner approval and credentials required before API use.)
- Expedia Rapid API setup — https://developers.expediagroup.com/rapid/setup (Partner onboarding and approval required.)
- OpenStreetMap Nominatim usage policy — https://operations.osmfoundation.org/policies/nominatim/ (Strict usage limits, attribution, caching and restrictions.)
- OpenStreetMap licence FAQ — https://osmfoundation.org/wiki/Licence/Licence_and_Legal_FAQ (Open map data is distinct from public tile-server service terms.)
- Frankfurter exchange-rate API — https://frankfurter.dev/ (Free reference exchange-rate API; not a booking price source.)
- Unsplash API documentation — https://unsplash.com/documentation (API rules including hotlinking and attribution.)
- Unsplash API guidelines — https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines (Detailed API usage and attribution requirements.)
## 20. Definition of Ready for Development

- Product owner approves MVP scope and non-goals.
- Pilot destinations and pilot hotel list are agreed.
- A data source/rights decision is recorded for each field/media type to be published.
- Hosting, database, and authentication options are chosen after checking current free-tier terms.
- Wireframes and core user flows are approved.
- Each P0 feature has acceptance criteria and at least one test scenario.
- The coding agent has the repository instructions and this PRD.
END OF PRD v1.0


## 17. Technical decision status

**Recommended default (pending M0 validation): Supabase Free + PostgreSQL for development and controlled MVP prototyping.** Supabase is a managed platform around PostgreSQL, not a replacement database engine. The product owner must approve production hosting and backup arrangements separately. See `DECISIONS.md` ADR-008 and `docs/SUPABASE_FREE_TIER_NOTES.md`.



## 18. Nearby Activities on Hotel Details

### 18.1 Product intent

Add a dedicated **Nearby Activities** section to every published Hotel Details page. The section helps visitors discover things to do in the same local area as the selected hotel, using visual cards with photos and concise location information.

This is a discovery feature, not an activity booking marketplace. The MVP does not sell tickets, take reservations, or guarantee availability.

### 18.2 User experience

- Display the section on the Hotel Details page after the core hotel information and before or near the map/location area.
- Show a responsive image-card grid or horizontal carousel. Each card may include:
  - Activity/place name.
  - One approved representative image.
  - Activity category (e.g. beach, diving/snorkelling, water sports, desert safari, sightseeing, museum/heritage, family activity, nature).
  - Short factual description.
  - Area/district and distance from the hotel (km), calculated from verified coordinates.
  - Optional estimated travel time only when supported by a routing provider and clearly labelled as an estimate.
  - Source/verification indicator and last-checked date where useful.
  - External official information link when available.
- Add a map/list view only if it can be implemented without obscuring source, distance, or verification information.
- Sort nearby results by distance by default. Allow category filtering if the result count warrants it.
- Do not show an empty or fabricated section. If no activity meets the publication rules, hide the section or show a neutral “No verified nearby activities available yet” message.
- Clearly distinguish an activity operator/business from a public attraction/place. A location is not automatically an activity provider.

### 18.3 Geographic and relevance rules

- The hotel and every displayed activity/place must be physically located in **Egypt**.
- Only show activities within a configurable nearby radius. Initial default: 25 km straight-line distance from the hotel's verified coordinates; M0/M1 may recommend a different default based on the pilot destinations and real data.
- Distance must be calculated from verified latitude/longitude for both hotel and activity. Do not infer distance from city names or textual addresses.
- Do not show activities from another city/region simply because they share a broad destination label, unless they fall within the configured radius.
- For islands, marine trips, desert excursions, or other activities whose route extends beyond the radius, show them only when their departure/meeting point is within the radius and the route/coverage is clearly described. Do not imply the entire activity occurs beside the hotel.
- Exclude closed, permanently unavailable, duplicate, unlocated, or unverifiable entries.
- Never invent an activity, location, image, distance, travel time, opening hour, price, safety claim, or availability.

### 18.4 Activity data and provenance

Create an `Activity` entity with at least:
- `id`, `name`, `slug`, `category`, `description`
- `country_code` (must be `EG` for public records)
- `governorate`, `city`, `area`, `address`
- `latitude`, `longitude`
- `operator_name` (nullable), `official_website_url` (nullable)
- `status` (draft, pending_verification, verified, rejected, inactive)
- `verification_method`, `verification_source_name`, `verification_source_url`
- `verified_at`, `last_checked_at`
- `created_at`, `updated_at`

Create `HotelActivity` as the relationship between a hotel and a nearby activity, including:
- `hotel_id`, `activity_id`
- `distance_km` (derived from coordinates; do not treat a manually typed value as authoritative)
- `relationship_status`, `display_order`, `admin_note`
- Optional `relevance_reason` to explain why the activity is useful to guests of this hotel.

Create `ActivityMedia` or reuse a generalized media entity with:
- `activity_id`, `media_url`/storage key, `alt_text`
- `source_name`, `source_url`, `rights_status`, `licence/permission evidence`
- `verified_at`, `last_checked_at`

Every public activity and image must have traceable provenance and documented usage rights. Do not scrape images or descriptions from map/review/travel platforms. Prefer owned media, operator-submitted media with permission, official destination/attraction media with explicit permitted use, or properly licensed assets. If image rights cannot be established, do not publish the image; the activity itself may be shown only if its factual listing is independently verified and the UX supports a safe no-image state.

### 18.5 Admin CMS workflow

- Admin can create/edit an activity and attach it to one or more hotels.
- Admin must enter or confirm country, coordinates, source, verification status, and media rights before publication.
- Admin can review the automatically calculated distance and choose whether the activity is relevant to a hotel.
- Admin can mark an activity inactive or rejected; it must immediately disappear from public pages.
- Any change to verification status, coordinates, source, or rights must be recorded in the audit log.
- Activity publication must be blocked unless the record is verified, located in Egypt, inside the allowed radius, and all displayed media has approved rights.

### 18.6 Acceptance criteria

- A Hotel Details page displays only verified Egyptian activities within the configured radius of that hotel's verified coordinates.
- Each card displays a valid image only when the usage rights are documented; otherwise it uses an approved no-image state.
- Distances are computed from coordinates and are reproducible.
- An activity outside Egypt, outside the radius, unverified, duplicate, inactive, or missing valid coordinates is never shown.
- Admin can add, edit, verify, reject, deactivate, and associate activities with hotels.
- Source, verification date, and image rights can be audited.
- No booking, ticket sales, price promise, opening-now claim, or availability guarantee is introduced by this feature.

## 19. Egypt-Only Verified Hotel Catalogue Policy

### 19.1 Geographic restriction

- The public hotel catalogue is restricted to hotels physically located in **Egypt**.
- Every published hotel must have `country_code = EG` and a verified Egyptian governorate/city/location.
- Do not import, seed, recommend, or display hotels located outside Egypt, even if they are returned by a third-party provider or appear in generic search results.
- Search, filters, comparison, related hotels, favourites, SEO pages, sitemap generation, and all API responses must enforce the Egypt-only restriction server-side, not only through frontend filters.
- Destination selection and hotel ingestion must be limited to Egyptian destinations approved for the catalogue.

### 19.2 What “verified hotel” means

A hotel may be publicly published only after its identity and legal hotel-establishment status in Egypt have been checked against an authoritative source. Preferred evidence:
1. The Egyptian Ministry of Tourism and Antiquities' official directory of fixed hotels/resorts or floating hotels, as applicable.
2. A current valid hotel-establishment licence or direct written confirmation from the competent Ministry channel when the official directory does not provide sufficient details.

The Ministry's official directory provides hotel name, governorate, city, and classification fields; the Ministry also provides hotel-establishment licensing services. These are the primary verification references for the MVP. A third-party booking listing, Google Maps profile, social-media page, user review, or hotel website alone is not sufficient proof of official licensing.

### 19.3 Required hotel verification fields

Add or ensure the `Hotel` entity includes:
- `country_code` (must equal `EG` for public records)
- `governorate`, `city`, `area`, `address`
- `latitude`, `longitude`
- `verification_status` (draft, pending_verification, verified, rejected, suspended)
- `verification_method` (official_directory, licence_document, direct_ministry_confirmation)
- `verification_source_name`, `verification_source_url`
- `licence_reference` (nullable; protect sensitive documents/references appropriately)
- `classification_stars` (nullable; only if supported by verified source)
- `verified_at`, `last_checked_at`
- `verification_notes`

### 19.4 Publication and re-verification rules

- No hotel appears in public search, comparison, hotel details, related hotels, sitemap, or API output unless `country_code = EG` and `verification_status = verified`.
- The hotel's name and physical location must match the official evidence. Resolve spelling/transliteration variants manually; do not merge similarly named hotels without identity evidence.
- Do not infer a hotel's star rating from a booking platform or marketing copy. If official classification is missing or unclear, display it as “Not verified” or omit it.
- Re-check the official source periodically and whenever a material discrepancy is reported. Store the last verification date.
- If the licence/identity cannot be confirmed, or the official record indicates closure/suspension, move the hotel to pending/rejected/suspended and remove it from public surfaces until resolved.
- “Verified” means identity/licensing evidence was checked; it is not a guarantee of service quality, guest satisfaction, safety, current availability, or endorsement by the platform.
- Keep source evidence and changes in `HotelSourceRecord`/audit logs.
- Do not use third-party inventory feeds to bypass the Egypt-only or official-verification gates.

### 19.5 Enforcement and QA

- Enforce `country_code = 'EG' AND verification_status = 'verified'` in the server-side public catalogue query/service layer.
- Add database constraints or safe publication validation so a non-Egypt hotel cannot be marked publicly verified.
- Add automated tests for all public endpoints and SEO routes to ensure non-Egypt and unverified hotels never appear.
- Add tests for mixed provider responses containing hotels outside Egypt, duplicate names, missing country, missing coordinates, unverified star ratings, and suspended licences.
- Admin preview may show draft/unverified records to authorized admins, but public pages and public APIs must never expose them.
- Analytics must not count unpublished or rejected hotels as catalogue inventory.

## 20. Updated Functional Requirements

Add the following requirements to the existing FR list:

| ID | Requirement | Priority |
|---|---|---|
| FR-020 | Hotel Details shall include a Nearby Activities section with image cards for verified nearby activities/places. | P1 |
| FR-021 | Nearby activities shall be physically located in Egypt and within the configured radius of the hotel's verified coordinates. | P0 |
| FR-022 | The system shall calculate hotel-to-activity distance from verified coordinates and shall not accept manually entered distance as authoritative. | P0 |
| FR-023 | Every public activity and displayed image shall have traceable source provenance and documented media usage rights. | P0 |
| FR-024 | Admin shall be able to create, edit, verify, reject, deactivate, and associate activities with hotels. | P1 |
| FR-025 | Public hotel catalogue, search, filters, comparison, related hotels, APIs, and SEO routes shall return only verified hotels physically located in Egypt. | P0 |
| FR-026 | A hotel shall not be published unless its identity and Egyptian hotel-establishment status are verified against an official Ministry directory or valid licence/official confirmation. | P0 |
| FR-027 | Hotel verification evidence, method, source URL, verification date, and re-check history shall be stored and auditable. | P0 |

## 21. Official Egypt Hotel Verification References

- Ministry of Tourism and Antiquities — Official directory of fixed hotels and tourist resorts: https://www.mota.gov.eg/ar/الشركات-والمنشآت-الفندقية-والسياحية/دليل-المنشآت-الفندقية-والمحال-والأنشطة-السياحية/دليل-المنشآت-الفندقية-الثابتة-والمنتجعات-السياحية/
- Ministry of Tourism and Antiquities — Hotel establishment licensing services: https://www.mota.gov.eg/ar/الخدمات-الرقمية/الشركات-والمنشآت-الفندقية-والسياحية/تراخيص-المنشآت-الفندقية/
- Ministry portal — Hotel licensing search services: https://acastg.mota.gov.eg/MOTA/welcome.aspx?target=HPL

M0 must check the current availability, completeness, update frequency, access conditions, and permitted reuse of these official sources. Do not assume that a public directory grants bulk-download or republication rights. Where automated verification is unavailable, use documented manual verification.


## 22. Hotel Photo Authenticity, Recency & Display Policy (P0)

### 22.1 Product principle

Hotel photography is a trust-critical part of the product. Every image presented as a hotel photo must be a genuine, identifiable photo of that exact hotel. A photo being attractive, licensed, or geographically nearby does not make it an acceptable substitute. Photo authenticity and usage rights are separate mandatory checks: both must pass before publication.

### 22.2 Accepted sources and evidence

- Prefer current photos supplied by the hotel or its authorized representative with documented permission, or official hotel media for which reuse is explicitly permitted.
- Licensed third-party hotel-content providers may be used only after their terms permit the intended display, storage, caching, attribution, and commercial use.
- Store the source URL or source reference, source type/name, rights evidence/reference, rights status, hotel association, verification status, and verification timestamps for every image.
- Confirm that the photo depicts the exact property, not another branch, a similarly named hotel, a nearby resort, a destination, or a generic room/pool/beach.
- Do not treat a hotel's social-media presence or a public image URL as proof of reuse rights.
- Do not scrape, hotlink, or copy images from booking platforms, maps/review platforms, social networks, or search-engine results unless a specific approved agreement/API explicitly permits the intended use.
- AI-generated, stock, illustrative, generic destination, unrelated-property, and fabricated images must never be represented as actual hotel photography.

### 22.3 Recency and re-verification

- Prefer photos with a known capture date that reasonably reflects the hotel's current appearance. Capture date and ingestion/upload date are different fields and must never be conflated.
- Store `captured_at` when reliably supplied, `obtained_at`, and `last_verified_at`. A missing capture date must be represented as unknown, not inferred from upload time.
- Use a configurable freshness policy. The initial operational target is to prefer photos captured within the last 24 months; older photos require an explicit editorial review and approval before publication. M0 must validate whether this threshold is practical for the pilot inventory and record any approved exception policy.
- Re-check photos when the hotel reports renovations/rebranding, when a material mismatch is identified, or when the freshness review is due. Remove or suspend photos that no longer represent the property accurately.
- Do not claim a photo is recent unless its capture date or other reliable evidence supports that claim.

### 22.4 Publication and rendering rules

A hotel photo may be publicly displayed only when all of the following are true:
1. It is linked to the correct verified Egyptian hotel.
2. Its authenticity has been reviewed and approved.
3. Its usage rights are documented and approved for the intended use.
4. It is not rejected, suspended, expired, or known to be materially outdated/misleading.
5. Its source and review metadata are retained for audit.

If no eligible photo exists, render no photo and no image container, placeholder, skeleton, empty frame, generic fallback, or default hotel image. The hotel name and remaining verified content must continue to render normally. The UI must collapse the image region without leaving blank reserved space. This applies to hotel cards, hotel details, search results, comparison views, related hotels, and all other public surfaces.

Do not fill missing hotel photos with destination/activity photos. Activity images must remain associated with the relevant activity and must not be presented as hotel images.

### 22.5 Data model

Extend `HotelMedia` (or the chosen equivalent) with:
- `hotel_id`
- `media_type` and `media_role` (e.g. exterior, room, pool, restaurant; nullable when unknown)
- `source_type`, `source_name`, `source_url` or provider asset reference
- `usage_rights_status` and `rights_evidence_reference`
- `authenticity_status` (pending, verified, rejected)
- `verification_method`, `verified_by`, `verified_at`, `last_verified_at`
- `captured_at` (nullable; only when supported by reliable evidence)
- `obtained_at`
- `freshness_status` (unknown, current, review_required, outdated)
- `publication_status` (draft, approved, suspended, rejected)
- `rejection_reason` / editorial notes
- optional asset checksum/provider ID to detect duplicates and preserve provenance

Keep capture date, acquisition date, and verification date distinct. Do not store unsupported claims about the photo's date or subject.

### 22.6 Admin workflow

- Admin/Editor can attach a candidate image to a specific hotel, record source and rights evidence, and submit it for review.
- Admin must explicitly verify the property match, rights, and freshness before approval.
- The CMS must show the source, known capture date, obtained date, last verification date, and review status.
- Admin can reject, suspend, replace, or request re-verification of a photo, with an auditable reason.
- A photo with pending/unknown rights or pending authenticity must not be publicly served.
- Bulk imports must preserve per-image provenance and must not auto-approve images.

### 22.7 QA and acceptance criteria

- Public APIs and UI never expose pending, rejected, suspended, unlicensed, or unverified hotel images.
- A photo belonging to another hotel, another branch, a destination, or an activity cannot be approved as a hotel photo without verified exact-property evidence.
- AI-generated, stock, generic, and unrelated photos are rejected as hotel photography.
- Upload date is never used as a substitute for capture date.
- An image with unknown capture date is not labelled recent; it follows the configured review policy.
- When a hotel has zero eligible photos, all public surfaces show no image and no empty image template or reserved blank space.
- Missing hotel photos do not break layout, accessibility, card dimensions, or content rendering.
- Activity images are never substituted into hotel image slots.
- Automated tests cover API serialization, image eligibility filters, no-image rendering, and all public hotel surfaces.

### 22.8 New functional requirement

| ID | Requirement | Priority |
|---|---|---|
| FR-028 | The platform shall display only authentic, rights-approved, reviewed photos of the exact hotel; when no eligible photo exists, it shall display no image and no placeholder/empty image area. | P0 |
| FR-029 | The platform shall record photo provenance, usage rights, capture date when known, acquisition date, verification status, and freshness/review status, and shall support re-verification and suspension. | P0 |


## 23. Brand Identity, UI Theme, Iconography & Motion System (P0)

### 23.1 Brand direction

The supplied "أسافر فين؟" logo is the primary brand reference. Its visual language is a bright, optimistic Egyptian summer/travel mood: vivid fuchsia, turquoise, sunny yellow, and orange, with rounded dimensional forms and a friendly question-mark motif. The product UI must translate this energy into a polished, trustworthy travel discovery experience—not a children's game or a toy-like interface.

Brand personality:
- Cheerful, curious, welcoming, energetic, and easy to understand.
- Visually distinctive and memorable, while keeping hotel information, comparison, source labels, and booking decisions calm and legible.
- Arabic-first and RTL by default; English-ready without duplicating or distorting the brand.

The logo image is a brand reference, not a source of hotel/activity photography. Do not use the logo's 3D objects as factual representations of hotels or destinations.

### 23.2 Core colour tokens

The following are initial digital UI tokens sampled/approximated from the supplied logo artwork. They are implementation starting values, not claims of official print/brand colour measurements. Confirm contrast in actual UI before release.

| Token | Initial value | Intended use |
|---|---|---|
| Brand Fuchsia | `#F20A91` | Primary brand accent, selected states, key CTA emphasis |
| Brand Turquoise | `#08BFC8` | Secondary accent, discovery highlights, supporting actions |
| Brand Orange | `#FF8A00` | Small emphasis, badges for meaningful highlights, illustration accent |
| Sunny Cream | `#FFF19A` | Occasional campaign/hero background, not default text surface |
| Warm White | `#FFFEF8` | Main light page background |
| Surface White | `#FFFFFF` | Cards, panels, input surfaces |
| Ink | `#25232A` | Main text and headings |
| Muted Ink | `#6F6A73` | Secondary text and metadata |
| Border | `#EAE5E8` | Dividers, outlines, subtle card borders |
| Success | `#16845B` | Success feedback only |
| Warning | `#A65B00` | Warning feedback only |
| Error | `#C62845` | Error feedback only |

Rules:
- Use Warm White/Surface White as the default interface foundation. Fuchsia and turquoise are accents, not large competing page backgrounds.
- Use dark Ink text on light brand surfaces. Never put small white text on bright yellow/orange without a verified contrast pass.
- Do not use fuchsia and turquoise together for every component; assign clear primary/secondary roles.
- Avoid gradients as a default UI treatment. Gradients may be used sparingly in campaign/hero artwork only.
- Semantic status colours must remain distinct from brand colours.
- Do not communicate status by colour alone; pair it with text/icon.

### 23.3 Theme and component styling

- Default theme: light. Dark mode is not required for MVP; keep tokens semantic so it can be added later without rewriting components.
- Visual style: rounded, bright, friendly, contemporary, clean, and content-first.
- Use generous whitespace and clear visual hierarchy. Hotel cards and comparison tables should feel credible and easy to scan.
- Rounded corners: small controls 10–12px; cards 16–20px; hero/feature panels 24–28px. Avoid excessive pill shapes everywhere.
- Buttons: primary filled fuchsia with accessible contrast; secondary turquoise outline or soft-tint treatment; tertiary text/ghost. Use consistent heights and visible focus states.
- Cards: white surface, subtle border, restrained shadow, consistent image ratio when a verified image exists. Never reserve a blank image slot when no eligible hotel photo exists (see Section 22).
- Inputs: clear labels, visible focus ring, error text, helper text, and large touch targets.
- Use sunny cream as a deliberate highlight for hero or seasonal campaign areas, not as a general page background behind long text.
- 3D/playful brand illustrations may be used for empty states, onboarding or campaign decoration only when they do not imply factual hotel imagery. Avoid unnecessary decoration on comparison and data-heavy pages.

### 23.4 Typography and RTL

- Arabic is the primary interface language and all primary layouts must support RTL correctly, including navigation, forms, filters, comparison, breadcrumbs, and pagination.
- Recommended Arabic typeface: Alexandria for display/headings and IBM Plex Sans Arabic for body/UI, subject to licensing and performance checks. Use a system sans-serif fallback if remote fonts fail.
- Establish a consistent type scale: display/hero, page title, section title, card title, body, caption/metadata. Avoid too many weights and sizes.
- Body text must remain comfortably readable on mobile; do not use tiny text for hotel sources, last-checked dates, rights notes, or data-quality labels.
- Use logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`) rather than hard-coded left/right rules.
- Isolate Latin text, numbers, dates, prices, and provider identifiers where needed using bidi-safe rendering. Keep phone numbers, URLs, and mixed Arabic/English strings readable.
- Test Arabic line wrapping, punctuation, numerals, icon placement, and responsive layouts on real mobile widths.

### 23.5 Iconography and brand app icon

- Use one consistent rounded-outline icon family (Lucide-style or equivalent) for ordinary UI controls. Keep stroke weight, optical size, and corner language consistent.
- Icons must have a clear meaning and accessible labels; do not replace important text labels with unfamiliar icons alone.
- Create a dedicated brand mark derived from the logo language: a simplified question mark integrated with a location-pin/sun/discovery motif. Use fuchsia as the main field, with a turquoise/orange accent and a clean silhouette that remains recognizable at 16–32px.
- The orange question-mark disc in the supplied logo is a useful starting motif, but the app icon must be simplified for small sizes. Do not shrink the complete 3D logo composition into a favicon.
- Primary app icon deliverables: square master, rounded-square app icon, monochrome/single-colour variant, favicon sizes, and social avatar. Keep clear space and avoid tiny lettering.
- The flamingo may be developed as a secondary brand mascot/illustration for seasonal campaigns and friendly empty states. It is not the primary navigation icon and must not distract from hotel content.
- Do not use emojis as substitutes for production UI icons.

### 23.6 Motion and animation principles

Motion should make the interface feel lively and responsive while keeping the product fast, calm, and accessible. Animation is functional feedback, not decoration on every element.

Recommended timings:
- Micro-interactions (button press, toggle, chip selection): 120–180ms.
- Hover/focus emphasis and card feedback: 160–220ms.
- Menus, accordions, filter panels, and modal transitions: 180–260ms.
- Page/section entrance: 240–380ms, used selectively.
- Brand/hero illustration motion: 500–900ms, only on intentional landing/marketing moments and never blocking interaction.

Motion behaviours:
- Buttons: subtle scale/press feedback and colour transition; no bounce on every click.
- Hotel cards: restrained lift/shadow on hover for pointer devices; no hover-only information.
- Search/filter: smooth but quick panel/accordion transitions; preserve state and keyboard focus.
- Comparison: brief highlight when an item is added or removed; do not animate the whole table excessively.
- Loading: use a small, purposeful progress indicator. Never show image skeletons/placeholders in place of missing hotel images.
- Brand mascot/illustration: optional subtle float or wave in a hero/empty state; avoid continuous motion and avoid animating factual hotel images.
- Route transitions must not delay navigation or content access.

Accessibility and performance:
- Respect `prefers-reduced-motion`; provide a reduced/no-motion experience.
- Avoid flashing, parallax that causes discomfort, large layout shifts, and long blocking animations.
- Keep animations GPU-friendly and avoid animating layout-heavy properties where possible.
- All functionality must remain usable with keyboard, touch, and screen readers when motion is disabled.
- Do not autoplay audio/video. Any video motion must follow the media consent and playback rules.

### 23.7 Responsive behaviour and interaction

- Mobile-first implementation. Prioritize one-handed use, readable Arabic text, clear search/filter entry points, and touch targets of at least 44×44 CSS pixels.
- Desktop may use wider comparison layouts and multi-column hotel cards; mobile comparison must remain understandable through horizontal scroll or stacked comparison sections with clear labels.
- Maintain consistent spacing, grid, card, and breakpoint tokens. Do not introduce one-off component styling without a design-system reason.
- Keep sticky navigation/CTAs restrained and ensure they do not obscure content or keyboard focus.

### 23.8 Brand asset governance

- Store approved logo variants, icon masters, font licences, colour tokens, and illustration assets in a documented brand-assets location in the repository.
- Do not redraw, recolour, distort, crop, or add effects to the supplied logo without product-owner approval.
- Keep the logo asset separate from the app icon, UI icon library, and editorial photography.
- Any new mascot/illustration must be labelled as illustration and must never be presented as a real hotel, room, facility, beach, or activity.
- M0/M1 must validate font licensing, asset formats, responsive logo variants, and whether the current logo has transparent/light/dark-background variants.

### 23.9 QA acceptance criteria

- UI colour tokens are centralized and semantic; no uncontrolled one-off brand hex values across components.
- Contrast meets WCAG 2.2 AA for normal text, large text, controls, and focus indicators.
- Arabic RTL and mixed Arabic/English content are verified on mobile and desktop.
- Focus, hover, pressed, disabled, loading, success, warning, and error states are defined for interactive components.
- `prefers-reduced-motion` is respected and no core interaction depends on animation.
- No animation causes content to be hidden, delayed, or inaccessible.
- Brand icon remains legible at favicon/app-icon sizes and has a monochrome variant.
- Hotel photos remain subject to Section 22; playful brand artwork never substitutes for genuine hotel photography.

### 23.10 New functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-030 | The platform shall implement a centralized, accessible brand design system based on the approved أسافر فين؟ logo, including semantic colour, typography, spacing, radius, elevation, and component-state tokens. | P0 |
| FR-031 | The platform shall provide consistent Arabic-first RTL layouts and bidi-safe handling of mixed Arabic/English text, numbers, dates, and URLs. | P0 |
| FR-032 | The platform shall use a consistent UI icon family and a simplified responsive brand app icon derived from the logo's question-mark/discovery motif. | P1 |
| FR-033 | The platform shall provide restrained, purposeful motion for interaction feedback and selected brand moments, respecting reduced-motion preferences and accessibility requirements. | P0 |


## 24. Owned Video Content, Video Library & Social Channels (P0)

### 24.1 Product objective

Owned video content is a core part of the Asafar Fein discovery experience. The platform must let authorized Admin/Editors add, manage, publish, organize, and feature videos produced or commissioned by the Asafar Fein team. Videos must be reusable across the homepage, destination pages, hotel details, and nearby-activity pages where relevant.

The official social channels are:
- Facebook: https://www.facebook.com/asafr.fyn
- YouTube: https://www.youtube.com/@asafer_fen

These are brand-owned channel links supplied by the product owner. Display them as official social links in the site footer and relevant brand/about areas. They are not, by themselves, proof that every post/video on those channels is cleared for reuse or embedding.

### 24.2 Video ingestion methods

The Admin CMS must support two content-ingestion methods:

**A. Add an owned video by URL (MVP default / P0)**
- Admin can paste a supported YouTube video or playlist URL.
- Admin can paste a public Facebook video/Reel URL when it is eligible for Meta's official embedded video player.
- Validate the provider and URL; store a normalized provider reference and canonical URL.
- Use the provider's supported embed/player integration; do not accept arbitrary iframe HTML or arbitrary embed code from users.
- For YouTube, use the official embedded player and respect YouTube terms and player policies.
- For Facebook, only public videos that support the official embed player can be embedded. If the post becomes private, unavailable, region-restricted, or embedding is disabled, show a clear unavailable state with a link to the original post; do not show a broken player.
- Admin can set a local title, description, thumbnail/poster if permitted, language, captions/subtitles metadata, category, publication status, and display order.
- The MVP must not require a YouTube Data API or Facebook Graph API merely to add a single video URL manually.

**B. Upload an original video file (P0 capability, subject to M0 storage/streaming provider approval)**
- Admin can upload an original video file owned by or explicitly licensed to Asafar Fein.
- Store the original in approved object/video storage and use a suitable video delivery/streaming provider for playback, adaptive bitrate/transcoding, and poster generation where available.
- Do not serve large raw video files directly from the application server.
- Validate file type, size, duration, resolution, and upload completion; reject unsupported or unsafe files.
- Upload limits, supported formats, maximum duration, retention, transcoding, bandwidth, and monthly cost must be configurable and validated during M0.
- If no affordable, rights-compliant video storage/streaming solution is approved for MVP, launch URL-based publishing first while retaining the upload workflow as a documented follow-up. Do not silently incur paid usage.

### 24.3 Video library and content management

Admin CMS must provide a Video Library with:
- Add URL / upload original video.
- Edit title, description, language, tags, category, poster/thumbnail, and captions/subtitle metadata.
- Associate one video with one or more destinations, hotels, or activities, where relevant.
- Set featured status, display order, publication start/end dates if needed, and publication status (draft, review, published, suspended, archived).
- Preview before publishing.
- Search/filter by provider, category, associated entity, status, and date.
- Replace or remove a video and retain an audit record.
- Track content owner, rights status, source URL/provider, created_at, published_at, last_checked_at, and review notes.
- Distinguish Asafar Fein original content from third-party/partner content.

### 24.4 Public video discovery and placement

- Homepage: curated "شوف التجربة" / "Watch the experience" video section with selected featured videos.
- Destination details: destination-specific video collection.
- Hotel details: hotel-related videos only when the video genuinely depicts that exact hotel or a clearly labelled review/visit of that hotel. Do not associate generic destination footage as hotel footage.
- Nearby Activities: relevant activity videos only when they depict or accurately describe that activity/location.
- Optional standalone Videos/Experiences page with filters by destination, content type, and category.
- Cards show poster, title, short description, duration when known, provider/source, and relevant destination/hotel/activity tags.
- Clicking opens an accessible player or the original provider page. External provider links remain available.
- No video should be presented as an official hotel promotional video unless the source/relationship is verified.
- Video content must not replace hotel photo requirements in Section 22. A video thumbnail/poster is not a hotel photograph.

### 24.5 Playback, privacy, performance and accessibility

- No autoplay with sound. Default playback begins only after explicit user action.
- Load player scripts/iframes lazily; show a locally stored/rights-cleared poster first to avoid loading third-party trackers on initial page render.
- Where supported, use privacy-enhanced YouTube embedding and respect provider consent, cookie, and terms requirements.
- Provide accessible controls, keyboard operation, captions when available, meaningful title/alt text for posters, and transcript/summary where supplied.
- Respect reduced-motion preferences for surrounding UI; do not animate video content itself.
- Handle provider errors, deleted/private videos, network failure, and unavailable embeds gracefully.
- Avoid loading many third-party players on one page; use poster cards and load the player on demand.
- Do not download or rehost YouTube/Facebook videos unless explicit rights and provider terms permit it.

### 24.6 Rights, ownership and moderation

- Admin must confirm ownership or permission before publishing an uploaded file or external video.
- Record rights status, rights evidence/reference, content owner, provider, original URL, and review date.
- Do not assume a public social post is reusable or that a social profile link grants rights to download/rehost its videos.
- Do not scrape channel feeds or automatically import all posts without a separately reviewed API, permissions, and product-owner approval.
- Do not use AI-generated footage as real hotel/activity evidence. Clearly label illustrative or AI-generated content if ever used for non-factual brand campaigns, subject to approval.
- User-submitted or partner videos require review before publication.
- Admin can suspend content immediately after a rights complaint, factual mismatch, or provider availability issue.

### 24.7 Social channel links

- Store official social channel URLs in centralized site settings rather than hard-coding them in page components.
- Initial official links:
  - Facebook: `https://www.facebook.com/asafr.fyn`
  - YouTube: `https://www.youtube.com/@asafer_fen`
- Show recognizable, accessible social icons and text labels in the footer and About/brand area.
- Open external social links safely in a new tab/window with appropriate `rel` protections.
- Admin can update links without a code deployment; changes must be audited.
- Do not display follower counts or live social metrics unless obtained through an approved provider/API and their use is permitted.

### 24.8 Data model

Add/extend:
- `Video`: id, title, description, provider (youtube/facebook/uploaded/other_approved), provider_video_id, canonical_url, storage_asset_id (nullable), playback_url (nullable), poster_asset_id, duration_seconds (nullable), language, captions_url/metadata, content_type, ownership_type (owned/licensed/partner), rights_status, rights_evidence_reference, verification_status, publication_status, featured, sort_order, created_by, created_at, updated_at, published_at, last_checked_at, review_notes.
- `VideoAssociation`: video_id, entity_type (destination/hotel/activity), entity_id, association_role, display_order.
- `SocialChannel`: platform, display_name, url, is_active, display_order, updated_by, updated_at.
- `VideoAuditLog` or existing AuditLog extension for create/update/publish/suspend/delete actions.

Do not store arbitrary raw iframe HTML as trusted executable content. Store provider identifiers/URLs and render through controlled provider-specific components.

### 24.9 QA acceptance criteria

- Admin can add a YouTube video URL and a supported public Facebook video URL, preview them, and publish after rights review.
- Admin can upload an original video only when an approved storage/streaming provider and limits are configured.
- Only published and rights-approved videos are exposed on public pages.
- Videos are displayed only in correctly associated destination/hotel/activity contexts.
- Generic destination footage is never presented as a hotel-specific video.
- A video that becomes private, deleted, blocked, or unavailable degrades gracefully to a source link or is hidden according to editorial policy.
- No autoplay with sound; player is loaded on demand.
- Keyboard access, captions where available, and reduced-motion support are verified.
- Official Facebook and YouTube links are centrally managed and appear correctly in the footer/About area.
- Public pages remain usable if YouTube, Facebook, or video storage provider is unavailable.
- Automated tests cover URL validation, provider allow-list, rights/publication filters, entity associations, no-autoplay behaviour, and provider failure states.

### 24.10 New functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-034 | Admin/Editor shall be able to add, preview, organize, associate, and publish owned/authorized videos by supported YouTube/Facebook URL, subject to provider availability and rights approval. | P0 |
| FR-035 | Admin/Editor shall be able to upload original owned/licensed video files through an approved video storage/delivery provider, subject to M0 cost and technical validation. If not approved for MVP, URL-based publishing remains available. | P0 |
| FR-036 | The platform shall provide curated video sections on homepage, destination, hotel, and activity pages, showing only published, rights-approved, correctly associated videos. | P0 |
| FR-037 | The platform shall centrally manage official Facebook and YouTube channel links and display them in the footer/About area. | P0 |
| FR-038 | The platform shall provide lazy-loaded, accessible, non-autoplay video playback with graceful handling of unavailable external videos. | P0 |


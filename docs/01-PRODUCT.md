# Product requirements

## 1. Summary

**Problem.** People in Egypt planning a beach holiday struggle to tell which hotel suits them, and which information to trust.

**Product.** An Arabic-first website to discover hotels in Hurghada and Sharm El Sheikh, compare two or three side by side, watch real experiences, and continue to the hotel's official site to book.

**Difference.** Every important fact shows where it came from and when it was checked. Unknown is shown as unknown, never as "no".

**Out of scope.** Bookings, payments, live prices, imported reviews, scraping, public accounts, mobile apps, price alerts and AI chat.

## 2. Target audience

| Audience | Main question | What release 1 offers | Limit |
|---|---|---|---|
| Families (primary) | "Will the children enjoy it, and is the beach suitable?" | Kids' facilities, aqua park, pools, beach access, meal plan, comparison | Suitability rule needed (Q-11) |
| Couples | "Is it nice, and is it the right atmosphere?" | Beach, dining, location, visit videos | Quietness has no reliable source |
| Budget-conscious | "What do I get for my money?" | Meal plan, star class and facility comparison | No prices at launch |
| Admin (the owner) | "What can I publish, and what needs rechecking?" | CMS, checklists, freshness list | One person holds every role |

Leading with families is a recommendation: their needs map best to facts we can verify. These segments come from the PRD, not from research; test them with 5–8 short interviews in M0.

## 3. Features and modules

All modules below are in release 1 (D-03).

| Module | Contents | Requirements |
|---|---|---|
| Discovery | Home, destinations, trip-type shortcuts | FR-001, 002 |
| Hotel catalogue | Listing, search, filters, sorting, hotel pages | FR-003–007, 025 |
| Comparison | Two or three hotels on the same fields | FR-008 |
| Favourites | Saved in the browser, no account | FR-018 |
| Nearby Activities | Verified places within 25 km by default | FR-020–024 |
| Video | Library, YouTube/Facebook links, file upload (built, off) | FR-009, 034–036, 038 |
| Booking links | Official website links with click tracking | FR-010 |
| Trust | Sources, verification, photo rights, freshness, audit log | FR-013, 026–029 |
| Admin CMS | Content, publishing workflow, roles, settings | FR-011, 012, 014, 037 |
| Report a problem | Wrong information or broken link | FR-019 |
| Platform | SEO, analytics, design system, RTL, motion | FR-015–017, 030–033 |

## 4. Functional requirements

The PRD's FR-001 to FR-038 remain the contract. This section adds the testable behaviour the PRD leaves open.

### Search and listing
- Arabic search treats common letter variants as equal (أ/إ/آ/ا, ى/ي, ة/ه) and ignores diacritics. Each hotel can store alternative Arabic and English spellings.
- Filters combine across groups: a hotel must match every group. Star class and meal plan accept any selected value; facilities require all selected.
- A facility filter returns only confirmed "yes" hotels. The page says how many hotels were left out because the fact is unknown.
- Filters and sort live in the page address, so results can be shared and survive the back button.
- Empty results suggest removing a named filter.
- Launch sorts are relevance and name. Price and rating controls stay hidden (P-06).

### Hotel page
- Each key fact has one of five values: Yes, No, Unknown, Not verified, Not applicable.
- Source and last-checked date are visible on the page, not only on hover.
- "Verified" is explained in place: identity and licence were checked; quality is not guaranteed.
- With no approved photo, no image area or blank space appears.
- With no working booking link, the button is hidden and a neutral note is shown.

### Comparison and favourites
- Maximum three hotels. Adding a fourth asks which one to replace.
- The selection is stored in the page address for sharing. Differences can be highlighted.
- A hotel that is later unpublished disappears from comparison and favourites with a short explanation.

### Nearby Activities
- An activity appears only if it is verified, active, in Egypt, has checked coordinates and lies within the radius.
- Distance is calculated, labelled as straight-line, and cannot be typed in.
- Trips show their departure point and say that the route goes further.
- The section is hidden when nothing qualifies, and does not block hotel publication.

### Video
- Admins paste a link; embed code is never accepted.
- The player loads only after a click. A removed or private video falls back to a source link or is hidden.
- A video is attached to a hotel only if it shows that hotel.
- File upload cannot be switched on until storage, limits and a monthly cost are approved.

### Admin and publishing
- A record cannot be published while a required check fails; the CMS lists what is missing.
- Suspending a hotel, photo, activity or video removes it from every public page, the search list and the sitemap. The time this takes depends on rebuilding the site (P-15); M1 measures it and the owner accepts the figure.
- Every publish, suspend, verification, rights and role change is logged with person, time and reason.

### Minimum for publishing a hotel
Arabic name, slug, destination, address, checked coordinates, verification evidence that meets P-14, original Arabic overview, meal plan and beach access values (Unknown allowed), at least eight facilities with sources, and a tested official link where one exists. Photos and videos are optional. The eight-facility minimum is proposed; confirm it after the first three hotels.

## 5. Non-functional requirements

Numbers are proposed targets where the PRD gives none.

| Area | Requirement |
|---|---|
| Speed | At the 75th percentile on mobile: main content within 2.5 s, interaction within 200 ms, layout shift under 0.1 |
| Page weight | First load under 200 KB of compressed script; no third-party player before a click |
| Availability | 99.5% monthly is a goal, not a promise, on free tiers. Public pages keep working if the database, video or map provider fails |
| Accessibility | WCAG 2.2 AA; keyboard use; 44 px touch targets; reduced motion respected |
| Arabic | RTL by default; mixed Arabic/English text, numbers and links display correctly |
| Security | Two-step sign-in for admins, least privilege, server-side permission checks, rate limits, no secrets in the browser |
| Privacy | Cookieless analytics; the report form asks for no name or phone, and email is optional; legal review before launch |
| Backup | Scheduled export kept off-platform, at least weekly and before each release; restore tested before launch |
| SEO | Readable without scripts; unique Arabic titles; canonical links; sitemap of published pages only; structured data that never invents ratings or prices |
| Browsers | Current and previous versions of Chrome, Safari, Edge, Firefox and Samsung Internet |
| Cost | No automatic paid overage. Alert at 70% of any free quota where the provider supports it |

## 6. Measuring success

Main measure: **share of hotel-page visitors who compare hotels or click a booking link.** Set a target only after four weeks of real traffic.

Supporting measures: searches with no result, comparisons viewed, booking clicks by hotel, video starts, completeness, freshness and broken links. Zero-result searches show which hotels to add next.

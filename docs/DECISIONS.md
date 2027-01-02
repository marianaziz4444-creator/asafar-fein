# Decisions

Status: **Confirmed** = the product owner chose it. **Approved** = a recommendation the product owner accepted. New recommendations are marked **Proposed** until accepted.

## 1. Confirmed (1 January 2027)

| ID | Decision | Consequence |
|---|---|---|
| D-01 | One person builds and runs the MVP with AI tools | Work is sequential; content and development compete for the same hours |
| D-02 | No hotel content, permissions or shortlist exists yet | Content is a workstream from day one |
| D-03 | Release 1 includes everything in the PRD, including Nearby Activities and video file upload | All P0 and P1 requirements are in scope; items marked "Later" are not |
| D-04 | Booking buttons link to official hotel websites first; affiliate applications run in parallel | No commission at launch; no launch dependency on partners |
| D-05 | Running-cost budget is zero | Free tiers only. Video file upload is built but stays off until a provider and budget are approved (allowed by FR-035) |
| D-06 | Public launch needs at least 20 verified hotels: 10 in Hurghada, 10 in Sharm El Sheikh | Growth to 30–50 happens after launch |
| D-07 | Hotels may launch without photos | Text-only cards and pages must look complete; photo permissions do not block launch |
| D-08 | The Hurghada destination includes Sahl Hasheesh and Makadi Bay | Every hotel shows its exact area. El Gouna, Soma Bay, Safaga, El Quseir and Marsa Alam stay outside the pilot |

Carried over from the PRD: Egypt only, Arabic-first RTL, no bookings or payments, no scraping, no live prices, no public accounts, no AI chatbot.

## 2. Approved recommendations (P-01 to P-13, approved 1 January 2027)

P-04 approves the test order, not a host. If neither host passes, the decision returns to the product owner. Result on 1 January 2027: Cloudflare passed the public-site test, so the test site runs there. The admin part is tested in M2.

| ID | Decision | Why | Applies from |
|---|---|---|---|
| P-01 | Curate the first 20 hotels by hand; do not integrate a hotel API for release 1 | Small catalogue, zero budget. Confirm with the M0 API register the PRD requires | End of M0 |
| P-02 | Leave AI enrichment (PRD 6.4) out of release 1 | The PRD makes it a conditional fallback, and 20 hotels do not justify the extra module | End of M0 |
| P-03 | Serve public pages as prebuilt pages, refreshed when content is published or suspended | Fits free hosting, and pages survive a paused database | M1 |
| P-04 | Test Cloudflare first and Netlify second; do not use Vercel's free plan | Vercel's free plan is limited to non-commercial use | M1 |
| P-05 | Filter the small catalogue from a server-generated list of public hotels; add PostgreSQL text search when it grows | Simpler and faster at 20–50 hotels. Departs from PRD section 7 | M1 |
| P-06 | Hide price and rating filters and sorts until an approved source exists | There is no licensed data for either at launch | M4 |
| P-07 | Keep `#F20A91` for the logo, decoration and large accents; use `#D60880` behind white button text | White on `#F20A91` has 4.02:1 contrast; WCAG AA needs 4.5:1. `#D60880` gives 4.99:1 | M1 |
| P-08 | Keep `#08BFC8` decorative; use `#067A80` for turquoise outlines and text | `#08BFC8` on white is 2.26:1, below the 3:1 needed for control outlines. `#067A80` gives 5.12:1 | M1 |
| P-09 | Separate two statuses on every record: verification (is it true?) and publication (is it visible?) | The PRD mixes them and uses different lists per entity | M2 |
| P-10 | Allow one person to submit and approve, with a completed checklist and audit entry | There is no second reviewer. Turn on two-person approval when an editor joins | M2 |
| P-11 | Show the address and an "open in maps" link first; add an embedded map only with an approved free tile provider | Avoids a tile-provider dependency and cost | M3 |
| P-12 | Pros and cons must come from recorded facts or the team's own dated visit | Avoids unlicensed reviews and unsupported claims about hotels | M2 |
| P-13 | Use cookieless analytics and load YouTube/Facebook players only after a click | Collects less personal data and loads faster | M5 |

### Approved after M0 research (1 January 2027)

| ID | Decision | Why | Applies from |
|---|---|---|---|
| P-14 | Verify a hotel with a Ministry directory match or licence, **plus** confirmation from the last 12 months; accept the hotel's written statement as that confirmation | The directory is dated June 2022 and has no city or licence number | First published hotel |
| P-15 | Publish the public site as static files and rebuild it when content changes; accept a measured suspension time instead of a fixed one minute | Free processor limits make server rendering risky. Refines P-03 | M1 |

**Data strategy signed off:** the owner approved building the first 20 hotels by hand, with no hotel API or AI enrichment in release 1. This closes the PRD's data-acquisition gate and confirms P-01 and P-02. The evidence is in [m0/1](m0/1-API_REGISTER.md).

### Approved after design exploration (1 January 2027)

| ID | Decision | Why | Applies from |
|---|---|---|---|
| P-16 | Build in the real-photo direction: aerial beach hero, white sections, navy text, fuchsia for actions, sky-blue hotel sheet | Follows the owner's two references, sent again on 1 January 2027 with a request for that mood; hotels without photos show the logo's float and a camera label. See 05-DESIGN.md | M1 |
| P-17 | Use the whole logo artwork, including the float, with its yellow background removed | Asked for by the owner; the header is 116px high so the name stays readable | M1 |

### Technical choices made while building (tell the owner if they start to cost anything)

| ID | Choice | Why | Applies from |
|---|---|---|---|
| T-01 | The admin pages talk to Supabase directly. Permissions and publishing rules live in the database, not in separate server endpoints | One place to enforce and test the rules, no secret key on the website, and no dependence on Cloudflare's 10 ms limit. Refines 03-ARCHITECTURE.md | M2 |
| T-02 | An editor can change drafts only. Anything published, verified or suspended is changed by the owner | Otherwise an editor could change a public page without review | M2 |
| T-03 | Hotels are archived, never deleted | Keeps the history complete | M2 |
| T-04 | The database starts a new site build after any change to a published hotel, and once a day. The secret Cloudflare link is kept in the database, out of reach of the website and the repository | Publishing and suspending need no second step, and a hotel whose confirmation passes 12 months disappears by itself. About 45 of the 3,000 free build minutes a month go to the daily build | M2 |
| T-05 | If the database cannot be reached, the build stops and the last good version stays online. Until then a suspended hotel may still show; the admin says so | A failed read must never publish an empty site | M2 |
| T-06 | Photos are stored privately. The build copies approved photos of public hotels into the site in two sizes. A photo that cannot be read is left out instead of stopping the build | Suspending a hotel removes its photos too, and a missing photo must never keep a suspended hotel online | M2 |
| T-07 | Every photo records who gave permission, where it is and when. The owner approves each one as showing this exact hotel. The browser shrinks photos and removes hidden details, such as location, before upload | P-10 and the PRD rule on exact-property photos | M2 |
| T-08 | A weekly copy holds hotels, facts, photo records, history and public photos. Accounts and the secret site link are left out and set up again after a restore. Withdrawn photos are removed from the latest copy, but stay in the private repository's history until it is cleaned | Keeps passwords and two-step secrets out of backups | M2 |
| T-09 | Each pro or con points to one recorded "yes" or "no" fact, or to a dated visit by the team. The database refuses anything else, and hides a point whose fact loses its answer | Enforces P-12 | M3 |
| T-10 | Only the owner edits a city introduction, and it needs a source and date to be published | It is public at once, as in T-02 | M3 |
| T-11 | Search, filters and comparison run in the browser on the list already in the page, with no search service | Free, fast for tens of hotels, and never shows a hidden hotel. Revisit above a few hundred hotels | M4 |
| T-12 | Favourites and comparison choices stay in the visitor's browser and are never sent | No accounts, no personal data | M4 |
| T-13 | A video names one hotel or one city. A hotel's video is hidden whenever the hotel is. Someone else's video needs a credit and a recorded permission before it can be published | FR-009 and the rights rules, kept by the database | M5 |
| T-14 | Visits are counted in our own database as daily totals, with no cookie, address, device or identifier. Searches without results are kept as text for 90 days, unless they could be a phone number or an e-mail. Weekly backups leave the counts out | Covers the events in FR-017 at no cost and keeps P-13. It counts visits, not people, and someone determined could inflate the totals, so no decision should rest on them alone | M5 |
| T-15 | A report holds a type, a note, the hotel and an optional e-mail. Only the owner reads it. The e-mail is erased when the report is closed or after 180 days, and closed reports are deleted after 90 days. Reports stay out of the change log and the backups. The limit is 100 a day for everyone together | Covers FR-019 with the least personal data, and needs no visitor tracking to limit abuse. The cost is that a flood can block real reports for a day, and a lost database loses open reports | M5 |
| T-16 | A nearby place or trip is shown only when the owner verified it, its check is at most 12 months old, it was ticked for that hotel, and the two points on the map are at most 25 km apart in a straight line. The distance is worked out on every build and never typed. Places must lie in a box around their city; the governorate follows from the city. Each has at most one picture, approved together with the record. Without one the card has words only | Covers FR-020 to FR-024. Ticking each hotel keeps the choice with the owner, at the cost of visiting the list when a hotel is added. Display order, category filters and travel times are left out until the lists are long enough to need them | M6 |

## 3. Open questions

Development can start with the default, except where the last column says it blocks something.

| # | Question | Default until answered | Blocks |
|---|---|---|---|
| Q-01 | How many hours a week are available? (asked, not answered) | No launch date is promised | Calendar |
| Q-02 | Does "zero" include the yearly domain fee, and is a domain already owned? | Treat the domain as a separate yearly cost to approve | Public launch |
| Q-03 | Is there a registered business or a named legal owner for the site? | None assumed | Legal pages, affiliate applications |
| Q-04 | Who will advise on Egypt's data protection law (151/2020)? | No public personal-data form goes live before advice | Report form; public launch |
| Q-05 | Which 20 hotels? | Start from the 30 draft candidates in m0/3 | Content work |
| Q-06 | Will the Ministry confirm current licences for our list? The directory opens but is dated June 2022, and no reuse licence was found | Send one letter covering all candidates (m0/4) | Publishing any hotel |
| Q-07 | How should the Latin name be spelled? The PRD says Asafar Fein, Facebook `asafr.fyn`, YouTube `asafer_fen` | Asafar Fein | Domain, SEO |
| Q-08 | Do the two social channels already hold videos you own, and do any show specific hotels? | None assumed; empty video sections are hidden | Video content |
| Q-09 | Are there logo masters with a transparent background? | Use the supplied image as reference only | Final brand assets |
| Q-10 | **Answered 1 January 2027:** Egyptian dialect for all Arabic, facts included. English terms such as All inclusive stay in English letters. Still open: may the legal pages use it? | Legal pages wait for the adviser | Legal pages |
| Q-11 | What makes a hotel "suitable for families" or "couples"? | A published rule based on recorded facilities; no "quiet" claim without evidence | Filters, trip types |
| Q-12 | How long before a fact counts as stale? | 6 months for facilities and links, 12 for official status, 24 for photos (the photo target is the PRD's) | Freshness reports |
| Q-13 | English at launch? | No; structure is ready for it | – |
| Q-14 | What happens if a hotel asks for payment or asks to edit its page? | Corrections need evidence; no paid placement in release 1 | – |

## 4. Corrections needed in the PRD

| Conflict | How this plan resolves it |
|---|---|
| Section 19.2 accepts the directory, a licence or Ministry confirmation as evidence | P-14 adds a recent confirmation, and accepts the hotel's written statement for that part only |
| Nearby Activities is P1 (FR-020, FR-024) but its rules are P0 (FR-021–023) | In release 1 by D-03; the P0 rules apply whenever an activity is shown |
| FR-003 requires a cover image; section 22 forbids image placeholders | Section 22 wins: image only when approved |
| M0 means "feasibility" in most sections but "repository bootstrap" in section 17 | One numbering in 04-MILESTONES.md: M0 feasibility, M1 foundation |
| Section numbers 17–20 are each used twice; "END OF PRD v1.0" sits mid-document | Cite requirement IDs; renumber in v1.7 |
| "Budget-conscious travellers" are a target, but there is no price data | Served at launch through meal plan, star class and facility comparison only |
| "Trip type" discovery appears on the home page with no requirement behind it | Treated as a shortcut to preset filters, pending Q-11 |
| FR-034 lets Editors publish; section 22.6 reserves photo verification for Admins | Editors prepare and submit; Admin approves |
| The PRD cites `DECISIONS.md` ADR-008 and `docs/SUPABASE_FREE_TIER_NOTES.md`, which were not supplied | This file starts a new register; share the old ones if they exist |
| The Word file's cover says 1.4, though it contains the 1.5 and 1.6 additions | The Markdown v1.6 is the reference |

## 5. External facts checked on 1 January 2027

First gathered from web search summaries. The [m0](m0/) files hold the later, more direct evidence and take precedence. Still from search only: Amadeus, Vercel, and the data protection law.

| Finding | Effect on the plan | Source |
|---|---|---|
| Amadeus closed its Self-Service APIs in July 2026; enterprise access continues | Remove it from the PRD's first-choice candidates | [PhocusWire](https://www.phocuswire.com/amadeus-shut-down-self-service-apis-portal-developers), [Amadeus GitHub](https://github.com/amadeus4dev) |
| Tripadvisor allows only the location ID to be cached and bars displaying similar content. Its free allowance is unclear | Cannot fill our own stored catalogue; conflicts with a strict zero budget | [FAQ](https://tripadvisor-content-api.readme.io/reference/faq), [caching policy](https://docs.terra.tripadvisor.com/docs/caching-policy) |
| Vercel's free plan is for non-commercial personal use | Unsuitable, since affiliate income is planned | [Vercel](https://vercel.com/docs/limits/fair-use-guidelines) |
| Supabase Free: 500 MB database, 1 GB files, 5 GB traffic, pauses after one idle week, no automatic backups; Pro is $25 a month | Public pages must not depend on a live database; backups are our job | [Supabase](https://supabase.com/pricing) |
| Cloudflare Workers Free: 100,000 requests a day, 10 ms processor time per request | Prebuilt pages fit; heavy per-request rendering may not. No commercial ban found in its terms; not expressly permitted either | [Cloudflare](https://developers.cloudflare.com/workers/platform/limits/) |
| Netlify Free: 300 credits a month; 15 per production deploy, 20 per GB of traffic; sites pause when credits run out | Workable fallback, but traffic is tight. No commercial ban found in its agreement; free sites can be removed without notice | [Netlify](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) |
| Egypt's data protection rules became fully enforceable around 1 November 2026, with licences or permits for controllers and processors | Needs legal advice before collecting personal data or hosting it abroad | [A&O Shearman](https://www.aoshearman.com/en/insights/ao-shearman-on-data/egypt-personal-data-protection-law-grace-period-ends-and-full-compliance-is-required), [Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy) |
| The Ministry's directory opens: 271 Red Sea and 240 South Sinai entries, dated June 2022, with name and star class only | Usable as a first check; needs recent confirmation | [m0/3](m0/3-HOTEL_VERIFICATION.md) |

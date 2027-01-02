# Development milestones

## 1. Planning basis

The PRD's 12 weeks assumed a small team. This plan is for one person, full PRD scope and no content, so **12 weeks should not be treated as a commitment**. Weekly hours are not yet known (Q-01), so this plan gives order and exit criteria, not dates.

Two tracks run side by side:
- **Build:** AI tools do most of the writing; your time goes to decisions, review and testing on real phones.
- **Content:** verifying and writing 20 hotels. Much of this needs a person, and it is the likeliest thing to decide the launch date.

### Forecasting content

Time the first three hotels fully, then calculate: `20 × hours per hotel ÷ weekly content hours`.

Illustration only, assuming half of your weekly hours go to content:

| Your hours per week | If a hotel takes 3 h | If a hotel takes 6 h |
|---|---|---|
| 10 | 12 weeks | 24 weeks |
| 20 | 6 weeks | 12 weeks |
| 40 | 3 weeks | 6 weeks |

Waiting for hotels or the Ministry to reply is extra.

## 2. Milestones

Size is relative build effort: S, M or L. Each milestone ends with a review before the next begins.

| Milestone | Size | Build | Content | Done when |
|---|---|---|---|---|
| **M0 Feasibility** | M | API register; free-tier terms; backup approach | Check the Ministry directory; list about 30 candidates; verify 3 hotels end to end; 5–8 user interviews; start legal advice | The 3 hotels pass every rule; time per hotel is known; API register supports P-01 and P-02, and the owner signs off the data strategy |
| **M1 Foundation** | M | Hosting spikes; wireframes; design tokens; project setup, checks and deployment | Ask shortlisted hotels for photos and corrections | A test page publishes and suspends correctly on a free host; wireframes approved |
| **M2 Admin and trust** | L | Data structure; admin sign-in and roles; hotels, facilities, sources, photos; checklist; audit log | Enter the 3 verified hotels | A hotel goes from draft to published to suspended, with full history; permission tests pass |
| **M3 Public catalogue** | L | Home, destinations, listing, hotel pages, verification page | 8 hotels verified | Arabic pages work on real phones, with and without photos; unverified hotels never appear |
| **M4 Decision tools** | M | Search, filters, sorting, comparison, favourites | 12 hotels verified | Main journey passes end to end; unknown is never shown as "no" |
| **M5 Video, links, SEO** | M | Video library by link; official links; analytics; metadata; report form (off until approved) | 16 hotels; first owned videos; legal pages drafted | Players load on click; failures degrade cleanly; events recorded |
| **M6 Activities** | M | Activity records, distance, hotel linking, hotel-page section | Verify a first set of activities in each city | No activity outside the rules can appear |
| **M7 Video file upload** | M | Upload flow behind a provider adapter, tested with a stand-in, switched off | – | The switch cannot be turned on without a provider, limits and approved cost |
| **M8 Beta and launch** | M | Security, accessibility and speed fixes; restore test; runbook and rollback | 20 hotels; freshness recheck; 5–10 beta users | Launch gates below pass |

### M1 progress (1 January 2027)

- [x] Design approved (P-16, P-17); tokens and first shared components built
- [x] Project set up in `app/`, with types, lint, unit tests and a scan of the built site
- [x] Publishing rules (P-14) in one place, covered by tests
- [x] Home, hotel list and hotel pages with invented demo hotels
- [x] Publish and suspend tested locally: a suspended hotel leaves every built file; a full build takes about 10 seconds
- [x] Code on GitHub: marianaziz4444-creator/asafar-fein (public)
- [x] Publish and suspend tested on Cloudflare: https://asafar-fein.marianaziz4444.workers.dev
  - One run each, timed from the push. Suspended: gone everywhere after about 2 minutes (114 s), with old and new pages mixed between 89 and 114 s. Published: visible everywhere after 92 s.
  - Pages are sent with `max-age=0, must-revalidate`, so browsers check for a new version on each visit.
  - Netlify is not needed for now. The 10 ms limit on admin endpoints can only be tested when they exist, in M2.
- [x] Database export and restore test: 30 demo records, an access rule and constraints were exported from Supabase (Postgres 17.12, London) and restored identically into a separate database. Replaced in M2 by `scripts/backup.sh` and `scripts/restore.sh`.
- [x] YouTube and Facebook click-to-load on a real phone: the owner confirmed both play. Before the press, no request goes to either site. The temporary page `/video-test/` goes away in M5.

**The M1 build is complete.** Still open from its content track, for the owner: contacting shortlisted hotels for photos and corrections.

### M2 progress

- [x] Part 1 built: hotel tables, roles, evidence and publishing rules, change log, two-step sign-in, a read-only hotel list. Tested against a real Supabase on GitHub.
- [x] Part 1 switched on: migrations applied, sign-up closed, visitors refused on the real database, and the owner signed in
- [x] Part 2 built: add and edit a hotel with its facts and sources; checklist; verification; preview. Six facts were added (pool, snorkeling, diving, gym, spa, parking) so that eight sourced facts are reachable
- [x] Part 2 switched on: second migration applied
- [ ] First hotel entered by the owner
- [x] Part 3 built: send for review, publish, suspend and archive from the admin; the site is built from the database; history of changes. The example hotels are gone from the public site
- [ ] Part 3 switched on: migrations applied and Cloudflare deploy hook added (done); one publish and one suspend timed on the live site
- [x] Part 4 built: photos with recorded permission and owner approval; backup and restore scripts, proven on every change by emptying a throwaway database and restoring it
- [x] Part 4 database and backups switched on: fifth migration applied; first weekly copy taken on 2 January 2027 and its contents checked (private repository `asafar-fein-backups`)
- [x] Part 4 live on the site on 2 January 2027. Builds had stopped because "Disable builds" was on in Cloudflare (Settings > Builds); check it first if a push is not followed by a build
- [ ] The 3 verified hotels entered

The home search bar arrives with filters in M4. Until then the home page offers a choice of city.

### M3 progress

- [x] Part 1 built: a page for each city, "how we check", about, links in the header and footer. Hotel page completed: address and map link, which source covers which fact, other hotels in the same city, and a note when there is no official link
- [x] Part 2 built: city introductions with sources, and pros and cons (P-12), both edited in the admin (two new tables)
- [x] Part 2 switched on: sixth migration applied on 2 January 2027
- [ ] Both city introductions published by the owner (2 January 2027); their sources need correcting
- [ ] Checked on real phones, with and without photos
- [ ] 8 hotels verified (content)

### M4 progress

- [x] Search in Arabic and English that forgives common spellings; filters for city, stars, meals and facilities; choices kept in the address
- [x] Only confirmed answers match a filter. Hotels whose answer is not known are listed apart, never counted as "no"
- [x] Comparison of up to 3 hotels with a link to share; favourites kept in the browser only
- [x] A browser test walks the whole visitor journey on every change to `main` (`app/scripts/visitor-e2e.mjs`)
- [x] Seventh migration applied on 2 January 2027: search also finds other Arabic and English names
- [ ] 12 hotels verified (content)

Sorting is by closeness to the search, or by name. There is no sorting by rating or price, because neither is recorded.

### M5 progress

- [x] Part 1 built: video library, videos on the home, city and hotel pages, and a video screen in the admin (one new table). `/video-test/` removed
- [x] Part 1 switched on: eighth migration applied and first video published by the owner on 2 January 2027. It was on the live site about two minutes after the press
- [x] Part 2 built: titles, descriptions, canonical links, sharing pictures, sitemap, structured data and a tab icon; the build fails if a page misses one. Daily counters and a numbers screen in the admin (one new table)
- [x] Part 2 switched on: ninth migration applied on 2 January 2027; a visit to the live site was accepted by the counter, and visitors cannot read the totals. Search engines stay out until `LAUNCHED` in `app/src/lib/site.ts` is turned on at launch
- [x] Part 3 built: report form, closed in the site and in the database; the owner's reports screen; drafts of the privacy and terms pages with questions for the adviser in [legal/DRAFTS_AR.md](legal/DRAFTS_AR.md)
- [x] Tenth migration applied on 2 January 2027; the live database refuses reports and shows none to visitors
- [ ] Report form opened. This needs the adviser's answer, a contact e-mail, the reviewed privacy page on the site, `REPORTS_OPEN` in `app/src/lib/site.ts`, and a migration that makes `private.reports_open()` return true
- [ ] 16 hotels verified (content)

There is no page for each video: every video plays in the library and on the page of the hotel or city it shows.

### M6 progress

- [x] Built: places and trips with one rights-recorded picture each, distance worked out from the map, links to hotels from either side, the section on hotel pages, and a warning when a hotel's place on the map is outside its city
- [ ] Switched on: eleventh migration applied
- [ ] Hotel positions corrected, because every distance starts from them
- [ ] A first set of places verified in each city (content)

M6 and M7 come after the core on purpose. Scope is unchanged, but if time runs out they can move without rework. That would be your decision.

## 3. Launch gates

- [ ] 20 hotels published, 10 in each city, all with evidence that meets P-14
- [ ] All P0 requirements pass; no open critical defects
- [ ] No photo or video without recorded rights
- [ ] Unverified and suspended records absent from pages, lists, sitemap and endpoints
- [ ] Backup exported off-platform and restored successfully
- [ ] Free-tier terms, commercial use and pausing risk accepted in writing by the owner
- [ ] Data protection advice received and acted on; legal pages reviewed
- [ ] Domain paid and controlled by the owner
- [ ] Rollback rehearsed
- [ ] Owner sign-off

## 4. Main risks

| Risk | Likelihood | Response |
|---|---|---|
| The Ministry directory is outdated (June 2022) | Certain | Ask the Ministry to confirm the full list in one letter; otherwise get confirmation or licences from hotels |
| Content takes longer than code | High | Start in M0; measure three hotels; ask for photos early |
| One person becomes the bottleneck | High | One milestone at a time; no new scope before launch |
| Zero budget meets production needs | High | Static pages, own backups, quota alerts. Supabase Pro, at $25 a month, is the likely first upgrade |
| A mostly text-only launch feels weak | Medium | Design the text-only card first; film or obtain photos for featured hotels |
| Data protection duties are missed | Medium | Collect almost nothing; get legal advice before launch |
| No income at launch | Certain | Accepted in D-04. Affiliate applications may need a live site, a legal entity or traffic |

## 5. What to do next

1. ~~Check the Ministry directory.~~ Done: see m0/3.
2. Edit the 30 draft candidates in m0/3, then send the Ministry letter in m0/4.
3. Take one hotel through the full publishing checklist on paper, and time it.
4. Answer Q-01 to Q-04 in DECISIONS.md.

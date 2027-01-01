# Recommended frontend architecture

The prebuilt-page approach, hosting test order, in-browser filtering, accessible colours and separate statuses are approved (P-03, P-04, P-05, P-07, P-08, P-09, P-15). Other details here are recommendations to confirm in M1.

## 1. Approach

One Next.js and TypeScript application holds the public site, the admin area and the server logic, as the PRD recommends. Supabase provides the database, admin sign-in and approved-image storage.

**Public pages are static files**, and the public site is rebuilt when content is published or suspended (P-15). Group several edits into one publish to save build allowance. At 20–50 hotels this gives three benefits:
- fast pages on mobile;
- a fit with free hosting limits;
- a public site that stays up if the free database pauses.

```text
Visitor ──> Prebuilt pages (free host) ──> Official hotel site
                   ▲
                   │ rebuild on publish or suspend
Admin ───> Server logic: permissions, validation, publishing rules
                   │
                   ├──> Supabase: database, sign-in, approved images
                   └──> Adapters: video, maps, links (each can be switched off)
```

## 2. How each page is delivered

| Page | Method |
|---|---|
| Home, destinations, hotels, videos, legal | Static file, rebuilt on publish |
| Hotel listing | Static file with its full first list; filtering runs in the browser on a server-generated public list |
| Comparison | Same public list, selection read from the page address |
| Favourites | Browser storage, checked against the public list |
| Report form and booking-click events | Small server endpoints with rate limits |
| Admin | Runs in the browser and calls the database directly; the database checks the two-step sign-in, the role and the publishing rules on every request (T-01). Never indexed |

The public list contains only verified, published Egyptian hotels and is filtered on the server, so the PRD's server-side rule (FR-025) still holds. Move search to PostgreSQL when the list slows mobile pages, or at about 200 hotels, whichever comes first.

## 3. Layers

| Layer | Holds | Rule |
|---|---|---|
| Pages | Routes, layout, metadata | No business rules |
| Features | Catalogue, comparison, video, activities, favourites, publishing | Features do not reach into each other's internals |
| Design system | Tokens and shared components | No hotel knowledge, no one-off colours |
| Domain | Publishing rules, fact states, distance, photo eligibility | No framework or provider code; fully unit-tested |
| Data and adapters | Database access and external providers | The only place that talks to Supabase or a provider |

**One gate for public data.** Every public page, list, sitemap and endpoint reads through a single "public catalogue" service that applies all visibility rules. This prevents one forgotten filter from exposing an unverified hotel. Database access rules are a second line of defence.

## 4. State

| State | Where it lives |
|---|---|
| Filters, sort, comparison | Page address |
| Favourites | Browser storage |
| Form input | Local to the form |
| Published content | Server, delivered with the page |

No global state library is needed.

## 5. Design system

- Tokens are named by purpose (action, surface, text, border, status), not by colour.
- White button text uses the darker fuchsia in P-07; yellow and orange backgrounds use dark text.
- IBM Plex Sans Arabic for everything (see 05-DESIGN.md), self-hosted, in four weights. Its licence is the SIL Open Font License.
- Accessible, unstyled component primitives with our styling; Lucide icons.
- Layout uses start/end rather than left/right.
- A hotel without a photo shows the float from the logo with a "الصور جاية قريب" label (P-16). Stock photos are never used for a hotel.

Core components: hotel card (text-only and photo), fact value, source note, verification label, filter panel, comparison table, video card, activity card, publishing checklist.

## 6. Data model clarifications

- **Two statuses** on hotels, activities, photos and videos: *verification* (pending, verified, rejected) and *publication* (draft, in review, published, needs update, suspended, archived).
- **Facts** store value, state, source and checked date together.
- **Hotels** also need alternative names, meal plan, beach access and mapped external IDs.
- **Additions to the PRD:** visitor reports and site settings.
- Use one migration tool. Supabase's own migrations are the default, because access rules live beside the schema.

## 7. Quality

| Level | Focus |
|---|---|
| Unit | Visibility rules, fact states, Arabic search, distance, filters |
| Integration | Permissions, database access rules, publish and suspend, provider failure |
| End to end | Search → hotel → compare → official link; admin draft → publish → suspend |
| Visual | 360, 768 and 1280 px, RTL, with and without photos |
| Automated checks | Accessibility, links, page weight, secrets |

## 8. Spikes before committing

1. Publish and suspend a test hotel on Cloudflare's free tier: confirm the rebuild, its duration, the free build allowance, and that admin endpoints stay under the 10 ms processor limit. Repeat on Netlify if it fails.
2. Suspend a hotel and measure how long it stays visible anywhere, including cached image addresses.
3. Export and restore the free database.
4. Play one YouTube and one Facebook video on a real phone with click-to-load.

If neither free host passes, the choice is a paid host or a different framework. That goes back to the product owner.

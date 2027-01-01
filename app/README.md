# أسافر فين؟ (app)

Arabic-first hotel discovery site for Hurghada and Sharm El Sheikh. Product, design and decisions are in [`../docs`](../docs/README.md).

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs everything (Node 22) |
| `npm run dev` | Runs the site at http://localhost:3000 |
| `npm run check` | Types, lint, unit tests, build, then a scan of the built site |
| `npm run build` | Writes the static site to `out/` |

## How it fits together

- `src/domain` holds the rules with no framework code. `visibility.ts` decides who may appear publicly (P-14).
- `src/lib/catalogue.ts` is the only place that reads hotel records. Pages must go through it.
- `src/data/hotels.json` holds invented demo hotels until the database arrives in M2.
- `scripts/check-output.mjs` fails if a hidden hotel, a broken link or a secret reaches `out/`.

## Admin and database

- `/admin/` is `src/admin`. It needs a password and an authenticator app.
- `../supabase/migrations` holds the tables and every permission. `../supabase/tests` proves them.
- On GitHub, the "Database" workflow tests changes on a throwaway Supabase. Started by hand from `main`, it also applies new migrations to the real one.
- Only the publishable key may appear in this repository. Never a secret key.

## Hosting

Cloudflare Workers serves `out/` as static files (`wrangler.jsonc`). Each push to `main` builds and deploys. Dashboard settings: root directory `app`, build command `npm run check`, deploy command `npx wrangler deploy`. A failed check stops the deploy and leaves the last good version online.

## Publish and suspend

Set `publication` in the record, then rebuild. Suspended hotels disappear from every page and file. The 12-month confirmation rule is checked at build time, so the live site must also be rebuilt on a schedule.

## Before launch

- Remove the demo records and `DemoNotice`.
- Replace the stock photos `home-hero*`, `city-*` (Unsplash) with photos of the real places.
- Search engines are blocked in `src/app/layout.tsx` until the launch gates pass.

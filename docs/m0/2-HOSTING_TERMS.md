# M0: free hosting and database terms

Checked 1 January 2027 on the providers' own pages unless marked. This is a product reading of the terms, not legal advice.

## Result

**Cloudflare stays the first choice and Netlify the backup.** Neither agreement I read bans commercial sites, but neither expressly permits them on the free tier. A short written question to support settles it.

| | Cloudflare Workers Free | Netlify Free | Supabase Free |
|---|---|---|---|
| Commercial use | No ban found; free sites may not collect payment-card data (we do not) | No ban found in the Self-Serve Agreement (December 2026). Acceptable Use Policy not read | No ban found |
| Main limits | 100,000 server requests a day; 10 ms processor time each. Static files: free and unlimited (search) | 300 credits a month (search): 15 per deploy, 20 per GB, 2 per 10,000 requests | 500 MB database, 1 GB files, 5 GB traffic plus 5 GB cached, two active projects |
| At the limit | Server requests fail; static files continue | Site may be paused | Service restricted |
| Other risk | Free service may end at Cloudflare's discretion | May remove a free site "at any time, with or without notice" | Pauses after one week of inactivity; no automatic backups |

## What this means

1. **Serve public pages as static files.** Cloudflare's documentation says server rendering typically uses 10–20 ms, which is above the free 10 ms limit. Static files avoid that limit.
2. **Refreshing single pages is heavier than expected.** The Next.js adapter needs several extra Cloudflare services for it, and page regeneration still uses processor time. Rebuilding the public site on publish is simpler.
3. **That changes the one-minute suspension target.** A rebuild may take a few minutes. M1 must measure it, and the owner must accept the result.
4. **Netlify's allowance is tight.** Ten deploys use 150 credits. The remaining 150 cover at most 7.5 GB of traffic, before requests and server time.
5. **Backups are ours to run.** Schedule an export, and test a restore before launch. Do not assume a scheduled export also prevents pausing.
6. **Video files do not fit any free tier here.** Keeping upload switched off is the right call.

## To do

- [ ] Ask Cloudflare: "May the Workers Free plan host a public hotel-information site that may later earn affiliate commission?" Keep the reply.
- [ ] Ask whether R2 storage needs a payment card, in case it is used later.
- [ ] Run the hosting tests in 03-ARCHITECTURE.md during M1.

**Sources:** [Cloudflare terms](https://www.cloudflare.com/terms/) · [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [static file billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Next.js adapter](https://opennext.js.org/cloudflare) · [adapter caching](https://opennext.js.org/cloudflare/caching) · [Netlify agreement](https://www.netlify.com/legal/self-serve-subscription-agreement/) · [Netlify pricing](https://www.netlify.com/pricing/) · [Supabase pricing](https://supabase.com/pricing) · [Supabase terms](https://supabase.com/terms)

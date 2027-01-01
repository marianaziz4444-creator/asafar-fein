# M0: hotel API register

Checked 1 January 2027. **Read** = I read the provider's own page. **Search** = search summary only, not confirmed at the source. No accounts were created and no API was called, so there are no sample Egypt results; coverage of Hurghada and Sharm El Sheikh is untested for every provider.

## Result

**No candidate can supply a stored, free hotel catalogue for release 1.** This supports the approved decisions P-01 (curate by hand) and P-02 (no AI enrichment).

| Provider | Access | Can we store and mix the content? | Cost | Evidence | Decision |
|---|---|---|---|---|---|
| Amadeus Self-Service | Closed July 2026; enterprise contracts only | – | – | Search | **Rejected** |
| Travelpayouts (Hotellook) | Hotel programme and API closed 20 October 2025 | – | – | Search | **Rejected** |
| Tripadvisor (Terra) | Self-service reported | No. Only the location ID may be cached, and similar content may not be collected or displayed during the agreement | Free allowance unclear: sources say 1,000 or 5,000 calls | Read: terms, caching. Search: cost | **Rejected** for the catalogue |
| Agoda affiliate | Registration and agreement | No. Static copies are banned, and Agoda data may not be combined with our own content | Commission model | Read: 2023 agreement | **Rejected** for content; review again for links only |
| Booking.com Demand | Managed Affiliate Partner, signed contract, account manager | Not public | Not public | Read: prerequisites | **Pending provider approval** |
| Expedia Rapid | Partner approval and a site review before going live; built for booking sites | Not confirmed | Not public | Read: setup page | **Pending provider approval**; poor fit without bookings |
| KAYAK | Application; one third party reports a 100,000 monthly visitor minimum | Not confirmed | Not public | Search | **Pending provider approval**; revisit with traffic |
| Hotelbeds | Free test access of 50 calls a day; live use needs a commercial agreement | Not confirmed | Contract | Search | **Rejected** for release 1 |
| LiteAPI (Nuitée) | Free test access; live use needs a payment card | Not confirmed; its documentation site was blocked | Not confirmed | Search | **Conditional**: the best one to re-examine if manual work proves too slow |
| Google Places | Cloud billing account | No, apart from place IDs; photos need author credit | Free allowance not confirmed | Search | **Rejected** for the catalogue |
| OpenStreetMap | Open data | Yes, with credit; share-alike may apply to a combined database | Free | Search | **Conditional**: cross-check coordinates by hand |

LiteAPI, Hotelbeds, Google Places and OpenStreetMap are additions to the PRD's list.

## The clauses that decided it

- **Agoda 4.1.6:** "The Affiliate shall not make any static copy of the Content or any part of the Agoda Website."
- **Agoda 4.3.2:** the affiliate shall not "combine" Agoda Data "with its own content and/or the content of any Agoda Competitor".
- **Tripadvisor caching policy:** caching or storing "is not permitted for any content, except that the Location ID attribute can be cached".
- **Tripadvisor 3.4.5:** "Customer will not license, collect or display content similar to the Licensed Content".

The Agoda clause matters later too. Get legal advice before placing Agoda affiliate links beside our own hotel data.

## Recommended data sources

| Data | Source for release 1 |
|---|---|
| Identity and star class | Ministry directory plus a recent confirmation (see file 3) |
| Facilities, meal plan, beach | The hotel's own website or written reply, recorded with source and date |
| Coordinates | Checked by hand |
| Photos | Written permission from the hotel, or our own photos |
| Ratings, reviews, prices | None |

**Sources:** [Agoda agreement](https://partners.agoda.com/Content/pdf/Agoda_OnlineAffiliateAgreement.pdf) · [Tripadvisor terms](https://docs.terra.tripadvisor.com/docs/api-master-terms) · [Tripadvisor caching](https://docs.terra.tripadvisor.com/docs/caching-policy) · [Tripadvisor legacy FAQ](https://tripadvisor-content-api.readme.io/reference/faq) · [Terra free calls, third party](https://www.socialcrawl.dev/blog/best-tripadvisor-data-apis-2026) · [Booking.com](https://developers.booking.com/demand/docs/getting-started/prerequisites) · [Expedia Rapid](https://developers.expediagroup.com/rapid/setup) · [Amadeus closure](https://www.phocuswire.com/amadeus-shut-down-self-service-apis-portal-developers) · [Hotellook closure](https://support.travelpayouts.com/hc/en-us/articles/29534131568530-FAQ-on-the-closure-of-Hotellook) · [KAYAK, third party](https://www.altexsoft.com/techtalks/how-to-add-kayak-api-to-my-website/) · [Hotelbeds](https://developer.hotelbeds.com/documentation) · [LiteAPI](https://docs.liteapi.travel/docs/faq) · [Google Places](https://developers.google.com/maps/documentation/places/web-service/policies) · [OpenStreetMap](https://osmfoundation.org/wiki/Licence/Licence_and_Legal_FAQ)

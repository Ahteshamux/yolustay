# Internal linking review — 3 November 2026

> Internal linking implementation completed in code and published DB rows on 3 November 2026. All 22 affected local routes verified. Template deployment and production cache refresh remain pending; live article caches showed old content at verification. See [implementation verification](internal-linking/IMPLEMENTATION.md).

**Verdict: sound navigational structure, partially implemented strategic contextual linking.** This is a link architecture review, not evidence that a particular page is losing rankings.

Scope: parsed all 84 pages from today's live crawl; refreshed all seven article pages plus the monthly-rental, DHA, Gold Crest building and one apartment page directly from production. Refresh status: 11/11 HTTP 200. Evidence: internal-linking/refresh.json, refreshed HTML and internal-linking/link-graph.json. Main content, breadcrumb, article body, article CTA and related-guide links are distinguished; global header/footer links are excluded from main-content incoming counts. There are 680 unique main-region source/destination pairs. Per-page counts below are unique referring pages, not raw repeated anchors.

## What works

- Public pages are navigable through listing/building hubs; the full crawl found no orphan sitemap pages and no broken internal page destinations.
- Building pages list actual units; apartment pages link back to their building and to similar units. Gold Crest has 23 incoming main-region source pages in the graph.
- All seven articles have actual internal body links and an apartments CTA. The comparison guide links to Gold Crest and Penta Square. The monthly guide links to specific units and bedroom-type pages.
- Body links already connect the hotel comparison to the booking checklist and the checklist to the couples/ID guide. These follow a plausible reader journey.

## Gaps, with evidence

| Finding | Actual evidence | Recommended action |
|---|---|---|
| Important commercial landing pages depend on shared navigation | Monthly, daily and all three area landing pages have zero incoming main-region links in the crawl, while header/footer navigation still makes them reachable | Add relevant in-sentence links from guides and building introductions; retain navigation |
| Monthly intent not connected to monthly inventory hub | `/blog/furnished-apartment-lahore-one-month` has seven internal body destinations but none is `/monthly-rental-apartments-lahore` | Link a sentence about monthly availability/rates to that hub; add a guide link from the monthly hub |
| Related articles selected by list position | `src/app/(site)/blog/[slug]/page.tsx` uses `all.filter(...).slice(0, 3)` | Choose related posts by explicit related slugs or topics, with a fallback; do not require identical reciprocal links everywhere |
| Two guides underlinked beyond blog index | Women-safety and Gold Crest/Penta comparison each have one incoming main-region source, `/blog`, and zero incoming article-body source pages | Add relevant links from actual related guides and building pages |
| Sparse editorial cross-links | Five of seven articles have no incoming links from another article's body | Link useful related explanations in context rather than forcing a numeric quota |
| Building-to-guide direction missing | Gold Crest and Penta Square hubs do not link to the comparison guide | Add a concise comparison/help section to each where it assists the reader |
| Some anchor destinations misleading | Comparison article's `Packages Mall` anchor points to `/apartments`; couples guide's `one-bedroom apartment` anchor points to `/apartments` | For Packages Mall, remove or replace with the intended accurate reference; link one-bedroom text to `/1-bedroom-apartments-lahore` |
| One linked unit label is stale | Monthly guide labels `/apartments/gold-crest-duplex-2-bed` as `1-bedroom, Gold Crest`; current listing identifies Gold Crest Studio | Correct the article label or select a verified one-bedroom unit. Slug alone does not determine actual bedroom count |

Zero contextual links does **not** mean orphaned, blocked or unindexable. It means the link exists mainly in the repeated site navigation instead of the reader's topic-specific journey. No measured keyword cannibalization or ranking effect is claimed.

## First changes to prioritize

| Source | Destination | Suggested natural anchor/context |
|---|---|---|
| One-month guide | `/monthly-rental-apartments-lahore` | monthly apartment stays in Lahore |
| Monthly-rental page | `/blog/furnished-apartment-lahore-one-month` | what to check before renting for a month |
| Gold Crest and Penta Square pages | `/blog/gold-crest-or-penta-square-where-to-stay` | compare Gold Crest and Penta Square |
| Couples/ID guide | `/blog/is-it-safe-for-a-woman-to-stay-alone-in-lahore` | privacy and safety for solo stays, only where context supports it |
| Couples/ID guide | `/1-bedroom-apartments-lahore` | one-bedroom apartments |
| Hotel-cost guide | `/daily-rental-apartments-lahore` | daily apartment rentals in Lahore |
| Building introductions | Correct area page | apartments in DHA / Gulberg / Johar Town, matching the actual building |

Use precise descriptive anchors, reliable destinations, and links that answer the reader's next question. Google explicitly says there is no magical ideal number of links per page: https://developers.google.com/search/docs/crawling-indexing/links-crawlable. Treat the installed skill's suggested per-post counts as planning heuristics, not ranking requirements. No need to buy links for these changes.

## Implementation caveat

The article template renders database-backed HTML (`post.body`). Fixing source seed content alone may not update published articles. Update the actual published post bodies and verify production output after deployment. This review has not modified the website, database, or deployment.

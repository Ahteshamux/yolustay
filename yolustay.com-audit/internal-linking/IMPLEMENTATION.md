# Internal linking implementation — 3 November 2026

## Completed

- Seven published article bodies updated transactionally, including link metadata. Original rows backed up outside the repository before writing.
- Corrected one-bedroom destination, removed misleading Packages Mall anchor, and used the exact Gold Crest Studio listing name instead of asserting an inconsistent bedroom category.
- Added contextual daily/monthly/DHA/Gulberg and guide-to-guide links.
- Replaced position-based related-guide selection with explicit editorial relationships, filtered against published posts. Unmapped new posts get no unrelated default recommendations.
- Added a reusable published-guide section to eight rental/area/bedroom landing pages and seven building pages.
- Added explicit building-to-area links for six correctly mapped buildings; DVA is not misclassified as DHA.

## Verification

- ESLint on changed code, TypeScript, and git diff whitespace checks passed.
- All 22 affected routes rendered locally with HTTP 200; parsed HTML confirms expected body, guide, area and comparison links, and targets are in the verified 84-page crawl.
- The first rendering pass caught the standalone daily-rental template; it was fixed and rechecked.
- All seven guides now receive at least three distinct main-content incoming links among the affected local routes (range 3–18). This is measured coverage, not a Google ranking quota.
- Selector checks passed: no self-links, no duplicates, unavailable/unpublished posts excluded, unknown posts have no unrelated fallback, landing mappings valid, DVA geography correct.
- Second database dry run found zero changes: updates are idempotent.
- All six individual apartment destinations named in article bodies were checked against published inventory. Gold Crest Studio has a conflicting stored bedroom count of one; physical layout was not changed or guessed.

## Deployment state

Code/template changes are ready for deployment. Database content is saved, but all seven production article checks still showed older content at verification time; production caches need refresh/redeployment. Do not describe the template improvements or new paragraphs as live yet.

Evidence: render-verification.json, live-article-verification.json, incoming-guide-counts.json and article-edit-preview.json. Published body update script: scripts/improve-internal-linking.ts (dry run by default).

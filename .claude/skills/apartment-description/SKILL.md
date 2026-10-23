---
name: apartment-description
description: Write the card summary, page description, meta description and focus keyword for a Yolu Stay apartment listing. Use when a new apartment is added, when a listing's copy is empty or generic, or when the user says "write the description for", "apartment copy", "listing description", or "SEO for this apartment".
---

# Writing a Yolu Stay apartment description

Each listing has four copy fields on the `apartments` table. They show up in different places and have different jobs:

| Field | Where it shows | Length |
|---|---|---|
| `summary` | The grid card under the name, clamped to two lines (≈100 chars visible) | ≤ 125 chars |
| `description` | "About this apartment" on the page. A blank line starts a new paragraph | 2 paragraphs, 100–180 words |
| `seoDescription` | `<meta name="description">`, i.e. the Google snippet | 140–160 chars |
| `seoFocusKeyword` | Admin guidance only, never rendered | One phrase, unique across all listings |

The reference implementation is `scripts/rewrite-apartment-copy.ts` (15 Oct 2026). Every listing there follows this skill, and the script's `check()` enforces the mechanical rules below. Read two or three entries before writing a new one.

## The one rule: describe *this* flat

Guests scroll a grid of 30+ cards. When every card says "Modern 1BHK apartment offering a comfortable stay", the site looks fake. The fix is never a better adjective. It is a detail no other listing can claim.

**Before writing, look at the photos.** Download the listing's `images` and look at them (a contact sheet of six works well). Write down the 3–5 things a guest would remember: the colour of the sofa, the headboard, the feature wall, the ceiling, the view, the art, the kitchen layout. Then lead with the most distinctive one.

Good openers, all from live listings:
- "Almost everything in this one-bedroom is curved."
- "Turn the lights off and the ceiling fills with stars."
- "From the window, DHA Phase 4 spreads out in rooftops and trees…"
- "This is the apartment for when the whole family is coming."

Contrast within a building is gold: "the darker of our Gold Crest one-bedrooms", "the plainest of our three Park House studios". It helps guests choose, and it shows we know the units. When you add a unit, check the siblings in the same building still read correctly (e.g. "our two studios" becomes three).

## Never write

- **Banned words** (the script rejects them): modern, contemporary, stylish, elegant, thoughtfully, welcoming, ideal, perfect, nestled, boasts, premium, state-of-the-art.
- **Template sentences**: "offering a comfortable stay", "designed for comfort and convenience", "creates a warm atmosphere", "an ideal choice for families, couples and business travellers", "Book your apartment with YoluStay."
- **The same opening two words** as any other listing's summary or description. The script checks this.
- **Long or spaced dashes** (—, –, " - "). They read as AI-generated text, and the owner had them removed site-wide on 23 Oct 2026. Use a comma, colon, full stop or brackets instead, "|" in titles, and "to" in ranges ("2 to 3 guests"). Hyphens inside words ("three-bedroom", "Wi-Fi") are fine.
- **Claims nothing confirms.** No "most guests book…", no washing machine because a seeded amenity list says so, no "duplex" unless a photo shows stairs, no distances that aren't already in a building's copy. If the photos contradict the record (bed count, size), write what's certain and flag the mismatch to the user. Don't silently pick one.
- **Exact prices** in `description`. They change. A price band is OK in `seoDescription` only if it's true today ("under PKR 10,000 a night").

## Structure

**Summary.** One line, concrete nouns first. Usually 2–3 physical details, then a colon or a short "who/what it is" clause.
> "Walnut, green velvet and a live-edge timber table: Opal Vista is the earthy one, and one of our best-value one-beds."

**Description, paragraph 1: the room.** What you see, in order of how you'd walk through it: lounge, kitchen, bedroom, bathroom. Include sq ft and bedroom/bathroom count once. Say who it suits *because of* a detail ("two bathrooms, so four guests aren't queueing").

**Description, paragraph 2: the building and the stay.** Building name + area, 2–3 true local anchors, one keyword phrase used naturally (see below), then 2–4 service facts. Vary which facts and how you phrase them; don't paste the same closing sentence on every listing.

**Meta description.** Focus keyword near the start → 2–3 distinguishing details → one practical close (sleeps four / daily or monthly / booked on WhatsApp). 140–160 characters.

## Keywords: one job per listing

Each listing owns **one** focus keyword (unique site-wide, so listings don't compete with each other) and carries **one** secondary phrase in paragraph 2. Don't stack the whole list into one listing. That's the keyword stuffing that reads as fake and that Google discounts.

Spread the secondary phrases across the catalogue, a few listings each:

| Cluster | Phrases | Fits |
|---|---|---|
| Area | apartment in Gulberg · apartment in Johar Town · apartment in DHA · Gold Crest apartment · Penta Square apartment · Zameen Opal apartment | every listing, by its building |
| Stay length | short-term rental apartment in Lahore · short-stay apartment · daily rental apartment · monthly rental | match to what the unit is good for |
| Positioning | luxury apartment in Lahore / in DHA · Airbnb-style apartment in Lahore · an Airbnb in Lahore vs a serviced apartment | statement units only; 3–5 listings at most |
| Unit type | studio apartment in Gulberg · 1-bedroom apartment in Gulberg · 2-bedroom apartment in Johar Town · 3-bedroom apartment in DHA for monthly rent | by bedroom count |

"Airbnb" only ever as a comparison or a style ("Airbnb-style", "if you're comparing an Airbnb in Lahore with…"). Never imply we're listed there.

The building is **Gold Crest** (DHA Phase 4) and **Penta Square** (DHA Phase 5). Spell them that way everywhere, even if people search "Goldcrest" or "Gold Coast".

## Facts you may use

Confirmed by the owner (14 Oct 2026, see `scripts/update-serviced-post.ts`). True for every unit:
- daily housekeeping; reception and security staffed 24/7
- basement generator in every building; takes over in about 30 seconds and runs everything, AC included
- we reply on WhatsApp within five minutes, any hour
- the only spare key is held by the host
- one ID check (CNIC/passport, Hotel Eye); no deposit on standard bookings; free cancellation to 48h

Per building: use the `buildings.about` text plus what existing listings in that building already say (e.g. Gold Crest: mall downstairs, DHA Phase 4 commercial ≈3 min, Packages Mall ≈20, airport ≈35; Zameen Opal: Expo Centre, Khayaban-e-Firdousi, Emporium Mall, Raiwind Road). Don't invent new distances.

Per unit: the record's sq ft, bedrooms, bathrooms, guests, and what the photos show.

## Process

1. Pull the unit's row and its building's row; download and look at the photos.
2. List 3–5 distinctive details, plus any record-vs-photo mismatch to flag.
3. Pick a focus keyword not used by any other listing (query `seo_focus_keyword` across `apartments`).
4. Write the four fields to the rules above. Re-read siblings in the same building and fix any comparison that's now wrong.
5. Add the entry to `COPY` in `scripts/rewrite-apartment-copy.ts` (or a new one-off script with the same `check()`), dry-run, then `--apply`. A backup of the old values is written automatically.
6. Tell the user what you flagged and couldn't verify.

/**
 * The editorial pipeline.
 *
 * Full briefs (angle, key points, what to verify) live in content/blog-plan.md.
 * This file is the publishing queue: it controls what the site actually shows.
 *
 * status "planned"   → invisible to visitors, invisible to Google
 * status "published" → appears on /blog and gets its own page
 *
 * To publish: write the post body into `body`, set status to "published",
 * set `date`, and it goes live on the next build. Nothing else to touch.
 */

export type PostStatus = "planned" | "published";

export type Post = {
  slug: string;
  title: string;
  /** Shown on the blog index card and used as the meta description. */
  excerpt: string;
  /** The one head term this post is aiming at. */
  headKeyword: string;
  /** The specific phrases that should realistically bring traffic first. */
  longTailKeywords: string[];
  /** Which reader this is for — keeps the writing pointed at one person. */
  audience: string;
  /** Roughly how long the finished post should run. */
  targetWords: number;
  /** Where this post should link internally, to pass authority to money pages. */
  internalLinks: string[];
  status: PostStatus;
  /** ISO date. Set when publishing. */
  date?: string;
  /** Cover image shown on the post and shared link previews. */
  coverImage?: string;
  /** Alt text for the cover image, aligned with the database field shape. */
  imageAlts?: string[];
  /** Markdown-ish body, added when the post is written. */
  body?: string;
};

export const posts: Post[] = [
  // ── Wave 1: commercial intent — these earn money soonest ──────────
  {
    slug: "serviced-apartment-vs-hotel-lahore-cost",
    title: "Hotel vs Apartment in Lahore: What Ten Nights Actually Costs",
    excerpt:
      "A practical hotel-versus-apartment answer for Lahore: cost, privacy, kitchens, security, family space, and the checks to make before paying.",
    headKeyword: "serviced apartments Lahore",
    longTailKeywords: [
      "serviced apartment vs hotel Lahore",
      "cheaper than hotel Lahore long stay",
      "10 night stay Lahore cost",
      "apartment hotel DHA Lahore price comparison",
      "hotel vs apartment Lahore",
      "short term rental apartment vs hotel in Lahore",
    ],
    audience: "Someone with a 1–3 week trip already booked, comparing options",
    targetWords: 1400,
    internalLinks: [
      "/apartments",
      "/buildings/gold-crest",
      "/blog/booking-lahore-apartment-whatsapp-checklist",
      "/blog/what-serviced-actually-means-lahore",
      "/contact",
    ],
    status: "published",
    date: "2026-10-14",
    coverImage: "/images/blog/hotel-vs-apartment-lahore-og.png",
    imageAlts: [
      "Hotel room and serviced apartment living room in Lahore shown side by side for a short stay comparison.",
    ],
    body: `<p>If you are staying in Lahore for one or two nights, a good hotel is usually the easier choice. If you are staying a week or more, travelling with family, working from the room, or trying to avoid eating every meal outside, a managed apartment often makes more sense.</p>

<blockquote><p><strong>Quick answer:</strong> choose a hotel for short trips, room service, daily front-desk help, and predictable brand standards. Choose a serviced apartment for more space, a kitchen, family privacy, laundry, and a lower cost per person over longer stays. For Lahore, the right answer depends less on the word "hotel" or "apartment" and more on whether the place can prove the exact unit, the total price, check-in documents, visitor rules, and support before you pay.</p></blockquote>

<p>That is the real question people ask on Reddit too. Recent Lahore threads are not just asking "which is cheaper?" They ask whether the place is safe, clean, private, family friendly, close to Gulberg or DHA, and whether an apartment listing is legit before money changes hands. We used those questions as demand language, not as proof that one option is always safer than the other.</p>

<h2>The short verdict</h2>
<table>
<thead><tr><th>Situation</th><th>Better pick</th><th>Why</th></tr></thead>
<tbody>
<tr><td>1-2 nights, solo or couple</td><td>Hotel</td><td>Fast check-in, front desk, breakfast, fewer moving parts.</td></tr>
<tr><td>5-10 nights</td><td>Apartment</td><td>The kitchen, living room, washing machine, and per-person space start to matter.</td></tr>
<tr><td>Family of 4-6</td><td>Apartment</td><td>One two-bed apartment can replace two hotel rooms.</td></tr>
<tr><td>First-time visitor with no local contact</td><td>Good hotel or verified operator</td><td>Accountability matters more than the category.</td></tr>
<tr><td>Business trip with meetings in Gulberg/DHA</td><td>Depends on location</td><td>Stay near the work, not near a cheaper headline rate.</td></tr>
</tbody>
</table>

<h2>What ten nights can cost in Lahore</h2>
<p>Here is the arithmetic a guest should actually do. Public hotel rates change by date and occupancy, so treat this as a dated comparison, not a permanent price list. On public booking pages checked around October 2026, Arena by Pearl Continental showed a Standard King from PKR 20,880 for one night, while Nishat Gulberg listed a Deluxe King at $84 on its room page. Nishat's booking flow also notes a refundable deposit per room per night and mandatory CNIC/passport for guests. Recheck the exact dates before booking because hotel pricing moves.</p>

<table>
<thead><tr><th>Option</th><th>Nightly example</th><th>10-night room/apartment cost</th><th>What changes the real bill</th></tr></thead>
<tbody>
<tr><td>Hotel, one room</td><td>PKR 20,880</td><td>PKR 208,800</td><td>Breakfast, laundry, extra bed, taxes, deposit policy, transport.</td></tr>
<tr><td>Hotel, two rooms for a family</td><td>PKR 20,880 x 2</td><td>PKR 417,600</td><td>Families often need two rooms, or one suite if available.</td></tr>
<tr><td>Yolu Gold Crest 2-bed</td><td>PKR 19,999</td><td>PKR 199,990</td><td>One apartment for up to 5 guests, kitchen, living room, housekeeping.</td></tr>
<tr><td>Yolu Gold Crest duplex 2-bed</td><td>PKR 27,999</td><td>PKR 279,990</td><td>More space, two floors, two bathrooms, family layout.</td></tr>
<tr><td>Yolu Penta Square 3-bed</td><td>PKR 34,999</td><td>PKR 349,990</td><td>Works for larger families where hotel rooms multiply quickly.</td></tr>
</tbody>
</table>

<p>The apartment does not win every time. A hotel breakfast buffet, daily room service, and a trained front desk have real value. But for ten nights, the hotel bill often grows sideways: laundry, eating out, extra beds, second rooms, and rides back and forth because the room is too small to spend the day in.</p>

<h2>What real Lahore guests worry about</h2>
<p>Reddit threads about Lahore stays repeat the same short list of worries. One visitor asked whether they should use a hotel or Airbnb while trying to stay near Old Lahore and the railway station. A family looking around Gulberg asked whether Park House-style apartment listings were "legit." Another traveller said they were avoiding Airbnb because of scam and safety concerns, while a couple looking around Gulberg/DHA cared about comfort, cleanliness, and a peaceful environment.</p>

<p>Those are good questions. They are also the reason a generic "apartments are cheaper" answer is too thin. A cheap apartment with vague photos, unclear check-in, and no accountable operator is not a bargain. A known hotel with clean rooms and a front desk may be the better buy even if the room is smaller.</p>

<h2>Where hotels win</h2>
<p>Hotels win on service certainty. If you want a reception desk, breakfast downstairs, room service, luggage storage, a known brand, and less back-and-forth before check-in, book a hotel. This is especially true for first-time visitors, older parents, solo travellers arriving late, and anyone staying only one or two nights.</p>

<p>Hotels also make sense when location beats space. If your work is in Gulberg for two days, a decent Gulberg hotel can beat a better apartment in DHA simply because Lahore traffic will tax you twice a day. A Reddit answer to a hotel query made the same practical point: for a short stay, stay closer to the places you need to visit.</p>

<h2>Where apartments win</h2>
<p>Apartments win when the stay becomes daily life. Ten nights is not just sleeping. It is breakfast, laundry, ironing clothes, food delivery, calls, children needing a separate room, and someone wanting tea at midnight without getting dressed for a lobby.</p>

<p>A serviced apartment gives you a living room, kitchen, fridge, washing machine where the unit has one, and more privacy after the one-time check-in. For families, the saving is not only nightly rate. It is avoiding the second hotel room and the constant restaurant bill.</p>

<p>Yolu apartments also carry the same core service layer across the site: high-speed Wi-Fi, smart TV with Netflix, air conditioning, 24/7 backup power, daily housekeeping, and 24/7 reception and security. That matters because "apartment" on its own does not promise service. A managed apartment does.</p>

<h2>Safety and ID: what is actually being checked?</h2>
<p>In Lahore, a serious stay should not be anonymous. PITB says Hotel Eye is used to log hotel check-ins and that Punjab made it mandatory for hotels to use the system in October 2016. The Punjab Information of Temporary Residents Act 2015 is the broader legal framework around collecting information about tenants and temporary residents. In simple terms: an ID check is not automatically a red flag. A vague or excessive document demand is.</p>

<p>For a normal Yolu apartment booking, check-in is ID-only: CNIC or passport. No nikah nama. No marriage certificate. No private cameras inside the apartment. The stay is registered, and after that the apartment is yours privately. That is different from promising "100% safe," which no honest operator can promise. The safer question is: who controls the keys, who is at the building entrance, what is registered, and who answers at night?</p>

<h2>Apartment, Airbnb, or direct operator?</h2>
<p>Do not mix these up. "Apartment" is the physical space. "Airbnb" is a platform. "Direct operator" is the person or company responsible for the unit. The risk changes depending on which one you are dealing with.</p>

<p>Airbnb itself warns guests not to take bookings or pre-booking communication off-platform because doing so can remove platform protections and increase fraud risk. Airbnb also bans indoor security cameras in listings, while allowing limited disclosed outdoor devices under its policy. Those rules are useful if you book through Airbnb. They are not proof that every Lahore apartment outside Airbnb is unsafe, and they are not Yolu's rules. They are platform rules.</p>

<p>For a direct booking in Lahore, replace platform trust with operator proof. Ask for the exact apartment, building, floor if shareable, total payable amount, cancellation policy, deposit policy, ID requirement, visitor rules, and what happens if the unit is unavailable. If those answers stay vague, stop.</p>

<h2>A simple decision rule</h2>
<p><strong>Choose a hotel if</strong> the trip is short, you need a desk downstairs, you want breakfast and room service, you are arriving at an odd hour with no patience for coordination, or the hotel puts you closer to your work.</p>

<p><strong>Choose a serviced apartment if</strong> the stay is five nights or longer, you are travelling with family, you need a kitchen, you want a separate living room, you dislike eating out every meal, or you would otherwise need two hotel rooms.</p>

<p><strong>Choose neither yet if</strong> the host or hotel cannot answer the basics in writing. Price is not useful until you know the exact unit or room, the total cost, the ID requirement, deposit, check-in time, cancellation terms, and support number.</p>

<h2>Questions to ask before you pay</h2>
<ol>
<li>Can you send the exact room or apartment photos, not only building photos?</li>
<li>What is the total price for my dates, including taxes, cleaning, extra bed, and any deposit?</li>
<li>What ID is required at check-in: CNIC, passport, or anything else?</li>
<li>Is the stay registered through the building/hotel process?</li>
<li>Who answers if AC, Wi-Fi, water, or power fails at night?</li>
<li>Are visitors allowed, and what is the rule before they arrive?</li>
<li>For apartments: is there any camera inside the unit? The answer should be no.</li>
<li>For families: how many bathrooms, beds, and mattresses are actually included?</li>
</ol>

<h2>Best answer for Lahore</h2>
<p>For two nights, book a good hotel near your work or the places you want to visit. For ten nights, compare a hotel against a real serviced apartment, not against the word "Airbnb." Use the total bill, not just the nightly rate.</p>

<p>If you want the apartment side of that comparison, start with <a href="/apartments">Yolu's available Lahore apartments</a>, the <a href="/buildings/gold-crest">Gold Crest building page</a>, and the <a href="/blog/booking-lahore-apartment-whatsapp-checklist">WhatsApp booking checklist</a>. Send your dates and ask for one exact unit, one exact total, and the check-in rules in writing. That answer will tell you more than the category ever will.</p>

<h2>Sources and reader-question research</h2>
<ul>
<li><a href="https://www.reddit.com/r/pakistan/comments/1q9d33o/hotels_and_airbnb_in_lahore/">Reddit: Hotels and Airbnb in Lahore</a> - used for reader questions around hotel versus Airbnb and areas to stay.</li>
<li><a href="https://www.reddit.com/r/airbnbpakistan/comments/1sytqll/lf_apartment_in_lahore_3_nights_in_or_around/">Reddit: apartment around Gulberg for family</a> - used for questions about legitimacy, family suitability, and building choice.</li>
<li><a href="https://www.reddit.com/r/airbnbpakistan/comments/1vliusd/hotel_stay_in_lahore/">Reddit: hotel/stay in Lahore</a> - used for safety, cleanliness, location, and scam-concern language.</li>
<li><a href="https://www.reddit.com/r/Lahore/comments/1sq5g4t/best_and_budget_under_15k_hotels_in_lahore_for/">Reddit: budget couple hotel in Lahore</a> - used for comfort, cleanliness, peaceful environment, and DHA/Gulberg decision language.</li>
<li><a href="https://pitb.gov.pk/hotel_eye">PITB Hotel Eye</a> - official background on hotel check-in logging in Punjab.</li>
<li><a href="https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=102085">Punjab Information of Temporary Residents Act 2015</a> - legal background for temporary resident information.</li>
<li><a href="https://www.airbnb.com/help/article/209">Airbnb off-platform policy</a> and <a href="https://www.airbnb.com/help/article/3061">Airbnb camera policy</a> - platform-specific booking and privacy rules, not Lahore law.</li>
<li><a href="https://bookings.pchotels.com/?chain=SEP&amp;hotel=PCNPK&amp;locale=en-US">Arena by Pearl Continental booking page</a> and <a href="https://nishathotels.com/room-listing/gulberg/">Nishat Gulberg room page</a> - public hotel-rate references checked for the cost example.</li>
</ul>`,
  },
  {
    slug: "furnished-apartment-dha-lahore-monthly-cost",
    title: "What a furnished apartment in DHA Lahore really costs per month",
    excerpt:
      "Honest price bands by phase and size, what's genuinely included, and the charges that get added after you say yes.",
    headKeyword: "furnished apartment DHA Lahore",
    longTailKeywords: [
      "monthly furnished apartment DHA Lahore price",
      "1 bed furnished apartment DHA Phase 5 rent",
      "monthly rent Gold Crest apartment Lahore",
      "furnished apartment Lahore per month rate",
    ],
    audience: "Long-stay renter deciding between agents and operators",
    targetWords: 1600,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "dha-phase-4-vs-5-vs-6-where-to-stay",
    title: "DHA Phase 4, 5 or 6: which one you actually want to stay in",
    excerpt:
      "Noise, traffic at 9am, what's open after midnight, and how far you really are from the airport. Written by people who manage units in all three.",
    headKeyword: "where to stay in DHA Lahore",
    longTailKeywords: [
      "DHA Phase 5 vs Phase 6 Lahore living",
      "best DHA phase to stay Lahore",
      "DHA Phase 4 Lahore area guide",
      "quietest area DHA Lahore",
    ],
    audience: "First-time visitor who knows they want DHA but not where",
    targetWords: 1800,
    internalLinks: ["/buildings", "/apartments"],
    status: "planned",
  },
  {
    slug: "what-serviced-actually-means-lahore",
    title: "What \"serviced\" is supposed to mean, and what it means in Lahore",
    excerpt:
      "How often the linen really changes, who has a key, what happens when the power cuts at 2am, and the questions to ask before you pay anyone.",
    headKeyword: "serviced apartment meaning",
    longTailKeywords: [
      "what is a serviced apartment Pakistan",
      "questions to ask before renting apartment Lahore",
      "housekeeping serviced apartment Lahore",
      "is serviced apartment safe Lahore",
    ],
    audience: "Sceptical buyer who has been burned by an agent before",
    targetWords: 1300,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },

  // ── Wave 2: supply and high-value segments ────────────────────────
  {
    slug: "renting-out-your-empty-dha-apartment",
    title: "Your DHA apartment is empty eleven months a year. Here's the maths.",
    excerpt:
      "For overseas owners: what nightly management actually returns versus a yearly tenant, minus the parts nobody mentions — wear, voids, and the 3am phone call.",
    headKeyword: "rent out apartment DHA Lahore",
    longTailKeywords: [
      "property management DHA Lahore overseas owner",
      "short term rental income Lahore apartment",
      "rental yield DHA Phase 5 apartment",
      "who manages my apartment Lahore while abroad",
    ],
    audience: "Overseas Pakistani who owns a unit in one of our buildings",
    targetWords: 1700,
    internalLinks: ["/contact", "/buildings"],
    status: "planned",
  },
  {
    slug: "wedding-season-renting-apartments-not-hotel-rooms",
    title: "Wedding season: why families book three apartments instead of a hotel floor",
    excerpt:
      "Where the clothes get steamed, where the aunties sit, and why the bride's side always needs the unit with two bathrooms.",
    headKeyword: "wedding accommodation Lahore",
    longTailKeywords: [
      "apartments for wedding guests Lahore",
      "family accommodation Lahore wedding December",
      "where to put baraat guests Lahore",
      "book multiple apartments Lahore wedding",
    ],
    audience: "The family member organising accommodation for a shaadi",
    targetWords: 1500,
    internalLinks: ["/apartments", "/rent-a-car", "/security"],
    status: "planned",
  },
  {
    slug: "staying-near-shaukat-khanum-doctors-hospital",
    title: "Staying in Lahore for treatment: what to look for near the hospitals",
    excerpt:
      "Distance is the least of it. Kitchens for restricted diets, quiet floors, lifts that work, and month-long stays that don't need renegotiating weekly.",
    headKeyword: "accommodation near Shaukat Khanum Lahore",
    longTailKeywords: [
      "where to stay near Doctors Hospital Lahore",
      "long stay apartment for medical treatment Lahore",
      "family accommodation hospital Lahore monthly",
      "apartment near Shaukat Khanum for attendants",
    ],
    audience: "Family accompanying a patient, often for weeks",
    targetWords: 1400,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "corporate-housing-lahore-vs-per-diem-hotels",
    title: "Moving a team to Lahore: corporate housing versus per-diem hotels",
    excerpt:
      "What finance departments actually care about — one invoice, filed receipts, predictable monthly cost — and where hotel per-diems quietly lose the argument.",
    headKeyword: "corporate housing Lahore",
    longTailKeywords: [
      "corporate apartments Lahore monthly invoice",
      "employee accommodation Lahore company",
      "long term staff housing DHA Lahore",
      "business travel apartment Lahore per diem",
    ],
    audience: "HR or admin manager housing 3–10 people",
    targetWords: 1500,
    internalLinks: ["/contact", "/apartments"],
    status: "planned",
  },

  // ── Wave 3: logistics people genuinely search for ─────────────────
  {
    slug: "landing-at-lahore-airport-getting-to-dha",
    title: "Landing at Lahore airport at 3am and getting to DHA in one piece",
    excerpt:
      "Which exit, what the ride should cost, why the meter conversation happens before you get in, and when a pre-booked car is worth it.",
    headKeyword: "Lahore airport to DHA",
    longTailKeywords: [
      "Lahore airport to DHA Phase 5 taxi fare",
      "airport pickup Lahore night arrival",
      "Careem from Lahore airport at night",
      "how far is DHA from Lahore airport",
    ],
    audience: "Anyone arriving on the Gulf red-eyes",
    targetWords: 1200,
    internalLinks: ["/rent-a-car", "/contact"],
    status: "planned",
  },
  {
    slug: "load-shedding-lahore-what-stays-on",
    title: "Load-shedding in Lahore: what stays on, and for how long",
    excerpt:
      "Generator, UPS and solar do very different things. What each one actually powers at 2pm in June, and the question that separates a real backup from a claimed one.",
    headKeyword: "load shedding Lahore",
    longTailKeywords: [
      "does DHA Lahore have load shedding",
      "apartment with generator backup Lahore",
      "will AC work during load shedding Lahore",
      "power backup DHA Phase 5 apartments",
    ],
    audience: "Anyone booking a Lahore summer stay",
    targetWords: 1200,
    internalLinks: ["/apartments", "/buildings"],
    status: "planned",
  },
  {
    slug: "lahore-smog-season-honest-guide",
    title: "Lahore's smog season, honestly",
    excerpt:
      "November to January is bad and pretending otherwise helps nobody. What the AQI numbers mean day to day, which floors help, and whether to move the trip.",
    headKeyword: "Lahore smog season",
    longTailKeywords: [
      "when is smog season in Lahore",
      "should I visit Lahore in December air quality",
      "air purifier apartment Lahore smog",
      "best months to visit Lahore weather",
    ],
    audience: "Someone choosing dates, especially with kids or asthma",
    targetWords: 1300,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "local-sim-card-lahore-foreigner",
    title: "Getting a working SIM in Lahore when you're not on a CNIC",
    excerpt:
      "Passport rules, which franchise to walk into, what biometric verification involves, and how long before the data actually starts working.",
    headKeyword: "SIM card Pakistan tourist",
    longTailKeywords: [
      "SIM card for foreigners Lahore passport",
      "Jazz Zong SIM tourist Pakistan",
      "PTA SIM registration foreigner",
      "best mobile data package Lahore visitor",
    ],
    audience: "Foreign national or overseas Pakistani on a foreign passport",
    targetWords: 1100,
    internalLinks: ["/contact"],
    status: "planned",
  },
  {
    slug: "paying-for-things-in-lahore",
    title: "Cash, card or Raast: paying for things in Lahore without getting stuck",
    excerpt:
      "Where cards genuinely work, what to keep in small notes, ATM withdrawal limits on a foreign card, and the two places you'll wish you had cash.",
    headKeyword: "using cards in Pakistan",
    longTailKeywords: [
      "do restaurants take card in Lahore",
      "ATM withdrawal limit foreign card Pakistan",
      "how much cash to carry Lahore",
      "Raast payment Pakistan visitor",
    ],
    audience: "Visitor from abroad, first trip",
    targetWords: 1000,
    internalLinks: ["/contact"],
    status: "planned",
  },

  // ── Wave 4: neighbourhood authority — top of funnel ───────────────
  {
    slug: "food-radius-around-gold-crest",
    title: "Everything worth eating within five minutes of Gold Crest",
    excerpt:
      "Named places, not categories. What's good at 1am, what to skip, and the one thing to order at each.",
    headKeyword: "restaurants DHA Phase 4 Lahore",
    longTailKeywords: [
      "food near Gold Crest Mall Lahore",
      "late night food DHA Lahore",
      "best restaurants DHA Phase 4",
      "where to eat near Penta Square Lahore",
    ],
    audience: "A guest who just checked in and is hungry",
    targetWords: 1400,
    internalLinks: ["/buildings/gold-crest", "/apartments"],
    status: "planned",
  },
  {
    slug: "dha-commercial-blocks-explained",
    title: "Y-Block, Z-Block, Broadway: DHA's commercial areas in plain English",
    excerpt:
      "Which block has the pharmacies, which has the good tailors, which one everyone means when they say \"the market\", and how to give a driver directions that work.",
    headKeyword: "DHA Lahore blocks",
    longTailKeywords: [
      "what is Y Block DHA Lahore",
      "DHA Lahore commercial market guide",
      "Z Block DHA Lahore shops",
      "Broadway DHA Lahore what is there",
    ],
    audience: "Anyone staying more than a few days",
    targetWords: 1500,
    internalLinks: ["/buildings", "/apartments"],
    status: "planned",
  },
  {
    slug: "working-remotely-from-lahore",
    title: "Working a European shift from Lahore: wifi, power and where to take calls",
    excerpt:
      "Real upload speeds, what happens to a Zoom call when the generator kicks in, and the cafés that survive a 4pm–midnight working day.",
    headKeyword: "remote work Lahore",
    longTailKeywords: [
      "internet speed DHA Lahore apartment",
      "cafes with wifi DHA Lahore work",
      "digital nomad Lahore Pakistan",
      "work from apartment Lahore video calls",
    ],
    audience: "Remote worker or freelancer on a month-long stay",
    targetWords: 1400,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "ramadan-in-lahore-with-a-kitchen",
    title: "Ramadan in Lahore: sehri at 3:40, and why the kitchen matters",
    excerpt:
      "Restaurant hours shift, deliveries jam at iftar, and the supermarket at 11pm is a scene. How a month of fasting actually runs from an apartment.",
    headKeyword: "Ramadan in Lahore",
    longTailKeywords: [
      "sehri places Lahore DHA",
      "visiting Lahore during Ramadan what to expect",
      "iftar delivery Lahore timing",
      "apartment with kitchen Ramadan Lahore",
    ],
    audience: "Overseas family visiting for Ramadan or Eid",
    targetWords: 1300,
    internalLinks: ["/apartments", "/buildings"],
    status: "planned",
  },
  {
    slug: "day-trips-from-lahore-with-a-driver",
    title: "Three day trips from Lahore that are worth the early start",
    excerpt:
      "Khewra, Katas Raj and Nankana Sahib — honest drive times, what it costs with a driver, and when to leave so you're not coming back in the dark.",
    headKeyword: "day trips from Lahore",
    longTailKeywords: [
      "Lahore to Khewra salt mine day trip",
      "Katas Raj from Lahore drive time",
      "hire car with driver Lahore day trip cost",
      "Nankana Sahib from Lahore visit",
    ],
    audience: "Guest with a free Saturday",
    targetWords: 1600,
    internalLinks: ["/rent-a-car", "/apartments"],
    status: "planned",
  },
  {
    slug: "hiring-guards-for-a-lahore-wedding",
    title: "How many guards a Lahore wedding actually needs",
    excerpt:
      "Numbers by guest count and venue type, what a licensed guard costs per shift, who handles the gate list, and the mistake that causes every scene at the entrance.",
    headKeyword: "security guards for wedding Lahore",
    longTailKeywords: [
      "wedding security cost Lahore",
      "how many bouncers for 500 guests",
      "farmhouse wedding security Lahore",
      "hire armed guard Lahore event",
    ],
    audience: "Wedding planner or the family handling logistics",
    targetWords: 1300,
    internalLinks: ["/security", "/contact"],
    status: "planned",
  },
  {
    slug: "bringing-kids-to-lahore",
    title: "Bringing small children to Lahore: the practical version",
    excerpt:
      "Cots, boiled water, which pharmacies stock what, the paediatrician everyone uses, and why the ground-floor unit is worth asking for.",
    headKeyword: "Lahore with kids",
    longTailKeywords: [
      "family friendly apartment Lahore with cot",
      "travelling to Pakistan with toddler tips",
      "paediatrician DHA Lahore",
      "baby supplies Lahore where to buy",
    ],
    audience: "Overseas parents bringing kids to meet family",
    targetWords: 1400,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
];

export const publishedPosts = posts
  .filter((p) => p.status === "published")
  .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

export function getPost(slug: string) {
  return publishedPosts.find((p) => p.slug === slug);
}

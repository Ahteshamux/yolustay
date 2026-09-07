/**
 * One draft: accommodation for couples in Lahore.
 *
 * High-intent search, and almost everything ranking for it is a guesthouse
 * winking about asking no questions. The honest, ownable version is that the
 * Punjab Information of Temporary Residents Act 2015 requires identity checks
 * and police reporting, while PITB says Hotel Eye became mandatory for hotels
 * in October 2016. The buildings are managed towers, not a flat someone is
 * subletting.
 *
 * Policy confirmed directly, 5 Sep 2026: ID card only (original or a clear
 * copy), no nikah nama, no other questions. Verification happens once at
 * reception; from then on the unit is used privately. No cameras inside any
 * unit, as a standing rule.
 *
 * Deliberately does not claim police "can't enter" a compliant building —
 * that is false and, if a guest ever tested it, would cost more trust than
 * it buys. The honest claim is narrower and just as strong: a registered
 * guest in a compliant building gives nobody a pretext.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/seed-couple-post.ts
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts } from "../src/db/schema";

const draft = {
  slug: "room-for-a-couple-in-lahore",
  title: "Booking a room for a couple in Lahore: what you'll be asked for",
  excerpt:
    "For a Yolu room for a couple in Lahore, bring CNIC or passport, not a nikah nama. See how Hotel Eye check-in works and what protects your privacy.",
  headKeyword: "room for couple in Lahore",
  seoTitle: "Room for a Couple in Lahore: Check-In Guide",
  longTailKeywords: [
    "flat for couple in Lahore",
    "couple friendly apartment Lahore",
    "hotel for couple in Lahore nikah nama",
    "honeymoon apartment DHA Lahore",
    "private apartment for couples Lahore monthly",
    "is Hotel Eye registration required Lahore",
  ],
  audience:
    "A married couple booking a stay in Lahore, anxious about documentation and privacy at check-in",
  keyPoints: [
    "Policy confirmed 5 Sep 2026: ID card only, original or a clear copy. No nikah nama, no marriage certificate, no other question.",
    "Verification is once, at reception, then the unit is used privately — not a daily check-in.",
    "No cameras inside any unit. Standing rule, stated as policy, not a one-off promise.",
    "The Act requires CNIC or passport verification and police reporting. PITB separately states that Hotel Eye became mandatory for hotels in October 2016.",
    "Buildings are managed towers under known developers — Zameen.com projects, the Gold Crest complex — not a flat someone is subletting.",
    "Every building used by Yolu has staffed access and professional building security. Describe those controls clearly without claiming that any property can guarantee zero risk.",
    "Does not claim police cannot enter a compliant building. That is false, and the honest claim — nothing irregular to find — is the stronger one anyway.",
  ],
  internalLinks: [
    "/apartments",
    "/apartments/gold-crest-1bhk-cozy",
    "/apartments/zameen-opal-1bhk-cozy",
    "/blog/gold-crest-or-penta-square-where-to-stay",
    "/contact",
  ],
  body: `<p>If you are looking for a room for a couple in Lahore, the real question is usually not the mattress or the view. It is whether reception will ask for a nikah nama, turn the booking into an interrogation, or treat your identity documents carelessly.</p>

<p>Here is the direct answer for a Yolu stay: each guest provides a CNIC or passport, either the original or a clear readable copy. We do not ask for a nikah nama, marriage certificate, or explanation of your relationship. The identity check is completed once at reception, then you use the apartment privately.</p>

<blockquote><p><strong>What to expect at check-in</strong></p><ul><li>CNIC for Pakistani guests or passport for foreign guests.</li><li>Original identification or a clear, readable copy.</li><li>No nikah nama or marriage certificate.</li><li>One verification at reception, not repeated questioning.</li><li>No cameras inside the apartment.</li></ul></blockquote>

<h2>What documents does a couple need for a room in Lahore?</h2>
<p>Both guests need identification. For Pakistani nationals, that means a CNIC. For a foreign national, it means a passport. An original document or a clear copy is accepted under our current check-in policy.</p>

<p>That is the complete list we ask for. We do not ask whether you are married, and we do not ask for a nikah nama or marriage certificate. If one guest is Pakistani and the other is visiting from abroad, bring the Pakistani guest's CNIC and the foreign guest's passport.</p>

<p>Send a message before paying if your circumstances are unusual, such as a late-night arrival or a passport being held for a visa process. The answer should be settled in writing before you travel, not debated while you are standing at reception.</p>

<h2>Why is ID checked at all?</h2>
<p>The ID check is part of guest registration, not a question about your marriage. Section 5 of the <a href="https://natlex.ilo.org/dyn/natlex2/natlex2/files/download/102085/PAK102085.pdf" rel="nofollow noopener" target="_blank">Punjab Information of Temporary Residents Act 2015</a> says a hotel or accommodation manager must be satisfied about a guest's identity using a CNIC or passport and must obtain a copy. Section 3 requires the owner or manager to provide guest information to police within 24 hours of arrival or check-in.</p>

<p>For our short-stay units, that registration is completed through <a href="https://pitb.gov.pk/hotel_eye" rel="nofollow noopener" target="_blank">Hotel Eye</a>. Punjab Information Technology Board describes Hotel Eye as the Punjab Police web application used to log hotel check-ins and check-outs, including CNIC and guest details. PITB also states that the Punjab government made its use mandatory for hotels in October 2016.</p>

<p>A responsible operator should be able to explain this without making you feel suspected. Your ID is being checked because the stay is registered. A request for identity is normal; a request for proof of marriage is not part of our policy.</p>

<h2>What does check-in feel like in practice?</h2>
<p>Check-in is one short verification at reception. You show the two identity documents, the booking is matched to your names, and the unit is handed over. After that, the apartment is your private space for the stay.</p>

<p>This is not an unattended flat where a stranger sends a lockbox code and disappears. It is also not a hotel corridor where you must explain yourself every time you pass a desk. Building security remains at the building entrance and in shared areas, while your normal movement in and out of the apartment does not require another relationship check.</p>

<h2>How is privacy protected inside the apartment?</h2>
<p>There are no cameras inside any Yolu unit. This is a standing policy, not an exception made for a particular booking. Security equipment belongs at controlled entrances and shared building areas, not in bedrooms, living rooms, kitchens, or bathrooms.</p>

<p>Staff or contractors should not enter an occupied unit without a practical reason and your knowledge, except in a genuine emergency. If maintenance or housekeeping is needed, agree on a time rather than leaving access vague.</p>

<h2>Why does the building matter?</h2>
<p>A managed tower leaves a clearer accountability trail than a private flat quietly sublet by someone you have never met. Yolu units are in named residential developments and mixed-use complexes, including Zameen Opal in Johar Town, Zameen Aurum in Gulberg, and Gold Crest in DHA Phase 4. These are buildings with management, reception or controlled access, covered parking, and staffed security.</p>

<p>Every building in which we operate uses professional building-security staff. That means there is a controlled entrance and a team responsible for the shared premises. It is a meaningful safeguard for couples and solo guests, but no honest accommodation provider can promise that risk is literally zero. What we can promise is the part within our control: registered check-in, accountable management, staffed building access, and privacy inside the unit.</p>

<p>You can compare <a href="/buildings">the buildings where our apartments are located</a> before choosing. A developer's name alone is not enough, so also look at the actual arrival process, floor, parking, access control, and who answers if there is a problem after midnight.</p>

<h2>What should you ask before paying?</h2>
<ul>
<li><strong>Which documents are required?</strong> Get the answer in writing for both guests.</li>
<li><strong>Who completes check-in?</strong> Ask for the name or number of the person meeting you, especially after normal hours.</li>
<li><strong>Is the stay registered?</strong> The operator should be able to explain the process plainly.</li>
<li><strong>Who manages the unit?</strong> Know whether you are speaking to the day-to-day operator, an owner, or an agent.</li>
<li><strong>Is the quoted price final?</strong> Ask about cleaning, parking, security deposits, and taxes before sending money.</li>
<li><strong>Which exact unit and floor are you booking?</strong> "Upper floor" is not an apartment number.</li>
</ul>

<h2>Is an apartment always better than a hotel for a couple?</h2>
<p>No. A good hotel is better if you want daily housekeeping, room service, and a full front desk at any hour. A serviced apartment is often calmer when you want a separate living area, a real kitchen, covered parking, and a front door that belongs only to your unit.</p>

<p>For more than two or three nights, a <a href="/apartments">one-bedroom apartment</a> usually feels less confined than a single hotel room. For a honeymoon or wedding-season stay, ask for a quieter side of the building and confirm the floor before paying. Do not rely on a romantic label to tell you anything useful about the actual unit.</p>

<h2>Common questions from couples</h2>
<h3>Do you require a nikah nama in Lahore?</h3>
<p>No. Yolu does not require a nikah nama or marriage certificate. Each guest provides a CNIC or passport for identity verification and Hotel Eye registration.</p>

<h3>Can a foreign spouse or partner check in with a passport?</h3>
<p>Yes. A foreign guest uses a passport, while a Pakistani guest uses a CNIC. Share the expected arrival time in advance if immigration or travel delays may make check-in late.</p>

<h3>Are there cameras inside the apartment?</h3>
<p>No. Cameras are not installed inside Yolu units. Building security is limited to the managed premises and shared access areas.</p>

<h3>Will reception question us again after check-in?</h3>
<p>No relationship check is repeated. Reception or building security may still carry out ordinary access control, just as they would for any resident or guest entering a managed tower.</p>

<p>If you want the document requirement confirmed against your exact booking, <a href="/contact">send both guests' nationality and arrival time before paying</a>. You will get a plain answer before you travel.</p>`,
};

async function main() {
  const [existing] = await db
    .select({ id: posts.id, status: posts.status })
    .from(posts)
    .where(eq(posts.slug, draft.slug))
    .limit(1);

  if (existing?.status === "published") {
    console.log("already published, left alone:", draft.slug);
    process.exit(0);
  }

  const values = {
    ...draft,
    status: "planned" as const,
    publishedAt: null,
    seoDescription: draft.excerpt,
    seoFocusKeyword: draft.headKeyword,
  };

  if (existing) {
    await db.update(posts).set({ ...values, updatedAt: new Date() }).where(eq(posts.id, existing.id));
    console.log("updated:", draft.slug);
  } else {
    await db.insert(posts).values(values);
    console.log("created:", draft.slug);
  }
  console.log("status=planned — review, then publish from the admin panel.");
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});

/**
 * One draft: accommodation for couples in Lahore.
 *
 * High-intent search, and almost everything ranking for it is a guesthouse
 * winking about asking no questions. The honest, ownable version is that
 * check-in is a government requirement, not house policy — Hotel Eye, the
 * Punjab Police / PITB system that ID checks feed, mandatory under the
 * Punjab Information of Temporary Residence Act 2015 — and the buildings are
 * managed towers, not a flat someone is subletting.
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
    "Most couples searching this are worried about one thing: being turned away at the desk, or asked for a marriage certificate. Here is exactly what we ask for, why, and why an apartment in a managed building is usually the calmer option.",
  headKeyword: "room for couple in Lahore",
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
    "Registration is on Hotel Eye, the Punjab Police / PITB system, mandatory under the Punjab Information of Temporary Residence Act 2015 for hotels and guest houses in Punjab.",
    "Buildings are managed towers under known developers — Zameen.com projects, the Gold Crest complex — not a flat someone is subletting.",
    "Does not claim police cannot enter a compliant building. That is false, and the honest claim — nothing irregular to find — is the stronger one anyway.",
  ],
  internalLinks: [
    "/apartments",
    "/apartments/gold-crest-1bhk-cozy",
    "/apartments/zameen-opal-1bhk-cozy",
    "/blog/gold-crest-or-penta-square-where-to-stay",
    "/contact",
  ],
  body: `<p>If you have searched this, you are probably not curious about thread counts. You want to know whether you will get to the desk after a long drive and be asked for a marriage certificate you do not have, or told no outright.</p>

<p>So here is exactly what happens, with nothing softened and nothing left out.</p>

<h2>What we actually ask for</h2>
<p>An ID card. Yours and the person you are travelling with — original or a clear copy is fine. CNIC for Pakistani nationals, passport for anyone visiting from abroad. That is the whole list.</p>
<p>We do not ask for a nikah nama. We do not ask if you are married. We do not ask anything beyond the two ID cards, and we are not going to start.</p>

<h2>Why we ask for ID at all</h2>
<p>Not house policy — government requirement. Every legal hotel and guest house in Punjab has to register guests through <a href="https://hoteleye.punjab.gov.pk" rel="nofollow noopener" target="_blank">Hotel Eye</a>, a Punjab Police system built by the Punjab IT Board, made mandatory under the Punjab Information of Temporary Residence Act 2015. A place that skips this is not being relaxed about paperwork. It is unregistered, which is a different thing entirely, and it is the kind of place that ends up in the stories about a shakedown at the door.</p>
<p>Registering is what makes a property legitimate rather than an operator's problem to hide from. It is also, in a very direct sense, for your safety: a guest who is on record is not a target for anyone looking for someone with no paper trail to lean on.</p>

<h2>What checking in actually looks like</h2>
<p>You come to reception once, show your ID, and that is the interaction. From there the unit is yours to use privately — nobody is monitoring when you come and go afterward. It is not full contactless entry with a code sent by text, and it is not a hotel corridor with a desk you pass every time either. One short verification, then you are left alone.</p>

<h2>The buildings themselves</h2>
<p>These are not flats someone is subletting out of a spare room. Zameen Opal is a Zameen.com development in Johar Town. Gold Crest sits inside a managed retail and residential complex in DHA Phase 4, with its own security and covered parking. A guesthouse run out of a private house has none of that structure around it, which is exactly why it is the kind of listing that ends up flagged on forums.</p>
<p>Cameras inside a unit are not something we would ever install — not weighed against convenience, not as an exception, not anywhere. If that is the worry that brought you here, it should not be one by the time you have read this.</p>

<h2>What actually makes a good stay for two</h2>
<ul>
<li><strong>A high floor.</strong> Quieter, and the reason to have a window at all. In a tower with a mall underneath it, height is what separates you from the noise.</li>
<li><strong>A one-bedroom rather than a studio.</strong> Fine for sleeping either way. For more than a couple of nights, a door between the bedroom and everything else is worth the difference in price.</li>
<li><strong>A real kitchen.</strong> Not a kettle and a fridge. If one of you cooks, that changes the trip.</li>
<li><strong>Covered parking.</strong> Unglamorous, and you will think about it every day in July.</li>
</ul>

<h2>The honest downside</h2>
<p>An apartment has no room service and no front desk at three in the morning. If what you want from a trip is somebody else handling everything, a good hotel does that better, and you should book one.</p>
<p>What an apartment gives you instead is a door that is only yours, in a building with its own security, without a stranger deciding whether your paperwork is good enough. For most couples staying more than two nights, that is the trade worth making.</p>

<h2>For a honeymoon</h2>
<p>Book earlier than you think, especially through wedding season, when the good units in DHA go weeks ahead. Say it is a honeymoon when you book — not for a package with rose petals, but because it changes which unit we put you in: the quieter side of the building, higher up, away from the family of six next door.</p>

<h2>What to ask before you pay</h2>
<ul>
<li>Whether ID is all that is needed — for both of you, and for a foreign passport if that applies.</li>
<li>Which floor the unit is on. A number, not "upper floors".</li>
<li>Whether the price you were quoted is final, or a cleaning fee arrives later.</li>
<li>Who answers at two in the morning, and whether it is a person or a form.</li>
</ul>

<p>We manage <a href="/apartments">our own apartments</a> across DHA, Gulberg and Johar Town, so the person answering your message is the person who sorts out a problem at midnight. Tell us your dates and whether it is a first trip to Lahore, and we will tell you which building suits before you book. If you are choosing between towers, <a href="/blog/gold-crest-or-penta-square-where-to-stay">the difference between Gold Crest and Penta Square</a> mostly comes down to your airport run.</p>`,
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

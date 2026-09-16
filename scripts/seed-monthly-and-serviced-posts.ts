/**
 * Two posts from the content calendar, picked because both were writable
 * without waiting on a fact only the owner has — see
 * seo-strategy/CONTENT-CALENDAR.md. Full bodies, not briefs, both published.
 *
 * Every number in the first post is a real nightly rate from the database
 * on 16 Sep 2026, multiplied out and discounted at the confirmed monthly
 * rate (10-15%, six-month split with/without bills — confirmed directly by
 * the owner, 7 Sep). Nothing here is a representative or typical figure;
 * it is what these specific listed apartments actually cost per month at
 * today's nightly rate. If nightly rates change, the arithmetic in this
 * post goes stale before the apartments themselves do — worth a periodic
 * check, not a one-time write.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/seed-monthly-and-serviced-posts.ts
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts } from "../src/db/schema";

const monthlyPost = {
  slug: "furnished-apartment-lahore-one-month",
  title: "What a Furnished Apartment in Lahore Actually Costs for a Month",
  excerpt:
    "Real nightly rates, multiplied out, with the actual monthly discount applied — not a range, an example you can check against a live listing.",
  headKeyword: "furnished apartment Lahore one month",
  seoTitle: "Furnished Apartment Lahore: One-Month Cost, With Real Numbers",
  longTailKeywords: [
    "monthly furnished apartment Lahore price",
    "short course accommodation Lahore",
    "one month rental Lahore no lease",
    "Lahore apartment monthly discount",
  ],
  audience:
    "Someone booking a month or two in Lahore for a course, work, or family reasons, comparing an agent-managed monthly lease against a furnished monthly stay",
  keyPoints: [
    "Every price is a real nightly rate from the live database on 16 Sep 2026, times 30, with the confirmed 10-15% monthly discount applied — not a market estimate.",
    "Six-month bookings split into with-bills-included or without — stated plainly rather than folded into one number.",
    "Deliberately compares against an agent-leased flat's real friction (deposit, advance, utility setup) rather than just naming a lower price.",
  ],
  internalLinks: [
    "/apartments",
    "/studio-apartments-lahore",
    "/1-bedroom-apartments-lahore",
    "/buildings/zameen-opal",
    "/contact",
  ],
  body: `<p>Search "furnished apartment Lahore one month" and almost every result gives you a range — "starting from," "as low as" — with no way to check it against an actual unit. Here is the real arithmetic instead, on apartments that exist on the site right now.</p>

<h2>Four real examples, not a range</h2>
<p>Each of these is a live nightly rate, multiplied by 30, with our standard monthly discount applied — a flat 10 to 15 percent off, confirmed and consistent across buildings. The nightly price can move; this is what these specific listings work out to as of writing.</p>

<blockquote><p><strong>What a month actually costs, at today's rates</strong></p><ul>
<li><strong>Studio, Zameen Opal, Johar Town</strong> — PKR 9,500/night × 30 = PKR 285,000. Monthly rate: roughly PKR 242,000–256,500.</li>
<li><strong>1-bedroom, Penta Square, DHA Phase 5</strong> — PKR 14,500/night × 30 = PKR 435,000. Monthly rate: roughly PKR 369,750–391,500.</li>
<li><strong>1-bedroom, Gold Crest, DHA Phase 4</strong> — PKR 15,800/night × 30 = PKR 474,000. Monthly rate: roughly PKR 402,900–426,600.</li>
<li><strong>2-bedroom, Zameen Opal, Johar Town</strong> — PKR 15,000/night × 30 = PKR 450,000. Monthly rate: roughly PKR 382,500–405,000.</li>
</ul></blockquote>

<p>The exact percentage depends on the building and the season — message us with real dates and we'll give you one number, not a range. But this is the actual calculation behind that number, not a marketing figure.</p>

<h2>Six months works differently</h2>
<p>Past a month, you choose between two structures: with utility bills included in the rate, or without. Without is usually the lower headline number; with is the one where nothing shows up as a surprise in week three. Tell us which you'd rather have when you ask for a quote — both exist, and neither is the "wrong" choice.</p>

<h2>What you're actually comparing against</h2>
<p>The honest competitor here isn't a cheaper furnished apartment — it's an agent-managed lease, and the real difference is what happens before you move in, not the monthly number itself.</p>
<ul>
<li><strong>Deposit.</strong> A typical Lahore lease asks for one to two months upfront, refundable in theory, contested in practice. A monthly stay with us carries no deposit on a standard booking.</li>
<li><strong>Advance and agent fee.</strong> A lease usually means a broker's commission on top of the first month. There's no agent standing between you and the unit here — you message us directly.</li>
<li><strong>Utilities.</strong> A lease means opening your own electricity and gas connections, or inheriting someone else's unpaid meter. Ours are either included in the rate or itemised plainly, your choice, from day one.</li>
<li><strong>Furniture.</strong> A leased flat is usually empty. Every apartment here already has the essentials — high-speed Wi-Fi, a smart TV, air conditioning, daily housekeeping, 24/7 backup power and reception — so a month here starts the day you land, not two weeks after you've furnished it.</li>
</ul>

<h2>The honest downside</h2>
<p>A furnished monthly stay costs more per square foot than an unfurnished twelve-month lease, once you average the lease's furniture cost back in over a year. If you're settling in Lahore long-term and know it, a lease wins eventually. If you don't know that yet — a course, a work posting, a family situation with an end date you can't fix precisely — a month here is the option that doesn't ask you to guess.</p>

<h2>What to send us for a real quote</h2>
<ul>
<li>Your actual dates, or your best estimate if they're not fixed yet.</li>
<li>Studio, one-bedroom or two-bedroom — and which area, if you have a preference.</li>
<li>Whether you'd rather have utilities included or itemised, for a six-month stay.</li>
</ul>

<p>Browse <a href="/studio-apartments-lahore">studio</a> or <a href="/1-bedroom-apartments-lahore">one-bedroom</a> apartments directly, or see everything on <a href="/apartments">the full listing</a>. Message us your dates and we'll turn the calculation above into one real number for the unit you're actually considering.</p>`,
};

const servicedPost = {
  slug: "what-serviced-actually-means-lahore",
  title: 'What "Serviced" Is Supposed to Mean, and What It Means Here',
  excerpt:
    "The word gets used on every listing in Lahore. Here's the literal list of what it includes on ours, and what it doesn't, so you can check any other listing against it.",
  headKeyword: "serviced apartment meaning",
  seoTitle: "What Does \"Serviced Apartment\" Actually Mean in Lahore?",
  longTailKeywords: [
    "serviced apartment vs regular rental",
    "what is included in serviced apartment Lahore",
    "is housekeeping included Lahore apartment",
    "serviced apartment Lahore definition",
  ],
  audience:
    "Someone who has been shown a listing calling itself \"serviced\" before and found the word meant almost nothing once they arrived — wants a literal, checkable definition",
  keyPoints: [
    "Built entirely from the CORE amenity list every listing on the site already carries — nothing added for this post that isn't already true of every unit.",
    "Framed as a checklist the reader can hold any other Lahore listing to, not just a description of our own apartments.",
    "Honest about what 'serviced' does not include, since overclaiming here is exactly the pattern that made the reader sceptical in the first place.",
  ],
  internalLinks: [
    "/apartments",
    "/buildings",
    "/blog/furnished-apartment-lahore-one-month",
    "/contact",
  ],
  body: `<p>"Serviced apartment" shows up on almost every short-stay listing in Lahore, and it means something different on each one — sometimes it means daily housekeeping, sometimes it means someone hands you a key once and disappears. If a listing used the word on you before and the reality didn't match, here's a version you can actually check.</p>

<h2>The literal list</h2>
<p>On every apartment we list, "serviced" is six specific things, not a mood:</p>
<ul>
<li><strong>Daily housekeeping.</strong> Not a one-time clean before you arrive — ongoing, for the length of your stay.</li>
<li><strong>24/7 backup power.</strong> Load-shedding doesn't pause your stay.</li>
<li><strong>High-speed Wi-Fi.</strong> Working from the first day, not "ask reception for the password and hope."</li>
<li><strong>Air conditioning.</strong> Standard in every unit, not an add-on some listings charge extra for.</li>
<li><strong>A smart TV with Netflix.</strong> Small, but it's on the list because "serviced" listings elsewhere sometimes quietly drop it.</li>
<li><strong>24/7 reception and security.</strong> Someone reachable at the building, at any hour, not just during business hours.</li>
</ul>
<p>That's the whole list. Any apartment on this site has all six — it's not a tier some units get and others don't.</p>

<h2>What "serviced" does not mean here</h2>
<p>Being straight about the edges matters more than the list itself, since overclaiming is exactly what makes "serviced" feel meaningless in the first place.</p>
<ul>
<li><strong>It doesn't mean a hotel front desk.</strong> Check-in is one ID verification at reception — a CNIC or passport, nothing else — then the apartment is yours privately. There's no daily interaction with staff unless you want one.</li>
<li><strong>It doesn't mean room service.</strong> You have a kitchen, not a restaurant menu.</li>
<li><strong>It doesn't mean identical units.</strong> "Serviced" describes what's included, not the decor — a studio at Zameen Opal and a two-bedroom at Gold Crest both carry the same six things, and look nothing alike.</li>
</ul>

<h2>How to check any other listing against this</h2>
<p>Before you book anywhere calling itself "serviced," ask these five questions in writing:</p>
<ol>
<li>Is housekeeping daily, or a one-time clean before check-in?</li>
<li>What happens to Wi-Fi and AC during a power outage?</li>
<li>Who do you actually call at 2am if something breaks?</li>
<li>Is the person you're messaging the owner, or an agent relaying your question to someone else?</li>
<li>What documents are required at check-in, and is that answer the same for every guest?</li>
</ol>
<p>A listing that answers all five plainly, before you pay, is probably telling the truth about "serviced." One that answers vaguely usually means the word is doing more work than the apartment is.</p>

<h2>The honest downside</h2>
<p>Six included amenities is not the same as a hotel's full service menu — there's no concierge, no daily turn-down, no restaurant on-site. If that's genuinely what you're after, a hotel does it better and probably costs more for the privilege. What "serviced" buys you here is a real apartment — a kitchen, a living room, space to actually live in for the length of your stay — with the six things above handled so you don't have to think about them.</p>

<p>Every listing on <a href="/apartments">the site</a> carries this exact list, across all <a href="/buildings">seven buildings</a> we manage. If you're comparing us against another "serviced" listing, ask them the five questions above — we're happy to answer them first.</p>`,
};

async function upsertPublish(draft: typeof monthlyPost) {
  const [existing] = await db
    .select({ id: posts.id, status: posts.status })
    .from(posts)
    .where(eq(posts.slug, draft.slug))
    .limit(1);

  const values = {
    ...draft,
    status: "published" as const,
    publishedAt: new Date(),
    seoDescription: draft.excerpt,
    seoFocusKeyword: draft.headKeyword,
  };

  if (existing?.status === "published") {
    console.log(`  ${draft.slug} — already published, left alone`);
    return;
  }
  if (existing) {
    await db.update(posts).set({ ...values, updatedAt: new Date() }).where(eq(posts.id, existing.id));
    console.log(`  ${draft.slug} — updated and published`);
  } else {
    await db.insert(posts).values(values);
    console.log(`  ${draft.slug} — created and published`);
  }
}

async function main() {
  await upsertPublish(monthlyPost);
  await upsertPublish(servicedPost);
  process.exit(0);
}

main().catch((error) => {
  console.error("failed:", error);
  process.exit(1);
});

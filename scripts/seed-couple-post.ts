/**
 * One draft: accommodation for couples in Lahore.
 *
 * High-intent search, and almost everything ranking for it is a guesthouse
 * winking about asking no questions. The honest version — what you will
 * actually be asked for at a desk, and how not to be turned away after a long
 * drive — is more useful and is the only version worth our name on it.
 *
 * Goes in as planned. The check-in policy in it is OURS to confirm: nothing
 * about what we ask for should go live until someone who runs the front desk
 * has read it. See keyPoints.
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
    "Most couples searching this are worried about one thing: being turned away at the desk. Here is what places in Lahore actually ask for, and why an apartment tends to be the easier answer.",
  headKeyword: "room for couple in Lahore",
  longTailKeywords: [
    "flat for couple in Lahore",
    "couple friendly apartment Lahore",
    "hotel for couple in Lahore nikah nama",
    "honeymoon apartment DHA Lahore",
    "private apartment for couples Lahore monthly",
  ],
  audience:
    "A married couple booking a stay in Lahore, anxious about documentation and privacy at check-in",
  keyPoints: [
    "CHECK BEFORE PUBLISHING — this post describes OUR check-in policy and I do not know it:",
    "What do we actually ask a couple for at check-in? CNIC, passport, nikah nama, nothing?",
    "Is the policy the same for Pakistani nationals and foreign passport holders?",
    "Do we tell guests the requirement before they pay, or at arrival? The post promises the former.",
    "Whoever runs the front desk must read this before it goes live. Publishing a policy we do not follow is worse than not writing the post.",
    "Optional but strong: one real anecdote about a couple turned away elsewhere who called us.",
    "Do not soften this into 'no questions asked'. That is what every guesthouse blog says, it invites the wrong bookings, and it is not what we do.",
  ],
  internalLinks: [
    "/apartments",
    "/apartments/gold-crest-1bhk-cozy",
    "/blog/gold-crest-or-penta-square-where-to-stay",
    "/contact",
  ],
  body: `<p>If you have searched this, you probably are not curious about thread counts. You want to know whether you will get to the desk after a four-hour drive and be told no.</p>

<p>It is a fair worry and nobody writes about it straight. So here is the honest version.</p>

<h2>What you will be asked for</h2>
<p>Most hotels and guesthouses in Lahore ask a couple for CNIC, and many ask for a nikah nama as well. Some ask for neither. The trouble is that you cannot tell which from a listing, and the ones that make the most noise about being relaxed are usually the ones you would least want to walk into.</p>
<p>Assume you will be asked. Bring CNIC for both of you, or passports if you are visiting from abroad, and a copy of the nikah nama on your phone. It takes a minute at the desk and it removes the entire problem.</p>
<p>The mistake worth avoiding is finding out at eleven at night. Ask before you pay, in writing, whatever you are booking. Any place worth staying in will answer plainly.</p>

<h2>Why an apartment is usually the easier answer</h2>
<p>Not because the rules are different. Because the building is.</p>
<p>A hotel corridor is a public space with staff on it. You walk past a front desk to get breakfast, past a restaurant to get to the lift, and past whoever is in the lobby every time you leave. In a residential tower you go from the lift to your own front door, and that is the whole of it. Nobody is watching you arrive and nobody is watching you leave.</p>
<p>The practical stuff follows from that. Your own kitchen, so breakfast is not a room with other people in it. A living room, so a rainy afternoon is not the two of you on a bed watching television. Laundry, which matters more than it sounds on a stay longer than a few days.</p>

<h2>What actually makes a good stay for two</h2>
<ul>
<li><strong>A high floor.</strong> Quieter, and the reason to have a window at all. In a tower with a mall below it, height is what separates you from the noise.</li>
<li><strong>A one-bedroom rather than a studio.</strong> A studio is fine for sleeping. For a week, having a door between the bedroom and everything else is worth the difference in price.</li>
<li><strong>A real kitchen.</strong> Not a kettle and a fridge. If one of you cooks, that changes the trip.</li>
<li><strong>Covered parking.</strong> Unglamorous, and you will think about it every day in July.</li>
</ul>

<h2>The honest downside</h2>
<p>An apartment has no room service and no front desk at three in the morning. If what you want from a trip is somebody else handling everything, a good hotel does that better and you should book one.</p>
<p>What an apartment gives you instead is space and privacy, and for most couples staying more than two nights that is the trade worth making.</p>

<h2>For a honeymoon</h2>
<p>Book earlier than you think, especially through wedding season, when the good units in DHA go weeks ahead. Say it is a honeymoon when you book. Not for a package with rose petals, but because it changes which unit we put you in: the quieter side of the building, higher up, away from the family of six next door.</p>

<h2>What to ask before you pay</h2>
<ul>
<li>What documents will be needed at check-in, for both of you.</li>
<li>Which floor the unit is on. A number, not "upper floors".</li>
<li>Whether the price is the final price, or whether a cleaning fee arrives later.</li>
<li>Who answers at two in the morning, and whether it is a person or a form.</li>
</ul>

<p>We manage <a href="/apartments">our own apartments</a> across DHA, so the person answering your message is the person who sorts out a problem at midnight. Tell us your dates and whether it is a first trip to Lahore, and we will tell you which building suits before you book. If you are choosing between towers, <a href="/blog/gold-crest-or-penta-square-where-to-stay">the difference between Gold Crest and Penta Square</a> mostly comes down to your airport run.</p>`,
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
  console.log("status=planned — invisible until you check the policy points and publish it.");
  process.exit(0);
}

main().catch((e) => { console.error("failed:", e); process.exit(1); });

/**
 * The ten-article editorial shortlist delivered 7 Sep 2026. Two of its ten
 * topics are updates to posts that already exist — room-for-a-couple-in-lahore
 * and is-it-safe-for-a-woman-to-stay-alone-in-lahore — so those are not
 * reseeded here; they're left as a follow-up. The other eight are new.
 *
 * Seven go in as briefs only (planned, no body) — title, keyword, audience
 * and the evidence/what-to-add notes from the shortlist, condensed. The
 * eighth, the WhatsApp booking checklist, is written in full and published:
 * it was the shortlist's own top pick for the first batch, and every check
 * in it is grounded in a fact already confirmed earlier in this project
 * (the no-deposit/refundable-amount policy, the 48-hour cancellation
 * window, ID-only check-in, Hotel Eye). Where the shortlist wanted a real
 * example booking confirmation, none exists to publish, so that's left out
 * rather than faked.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/seed-editorial-shortlist.ts
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts } from "../src/db/schema";

const briefs = [
  {
    slug: "visitors-rental-apartment-lahore",
    title: "Can Friends Visit Your Rental Apartment in Lahore?",
    excerpt:
      "Booking an apartment doesn't automatically include permission to bring visitors. What to ask before someone shows up at the door.",
    headKeyword: "visitors allowed Airbnb Lahore",
    longTailKeywords: [
      "friends visiting rental apartment Lahore",
      "can guests come over Lahore apartment",
      "overnight guest rules Lahore short stay",
    ],
    audience:
      "Someone who has booked a Lahore apartment and wants to know whether friends can visit — daytime or overnight — before it becomes an awkward conversation at reception",
    keyPoints: [
      "CONFIRM BEFORE WRITING — there is no established YOLU visitor policy in this project yet. Needs an answer from whoever runs check-in: are daytime visitors allowed, is there a cap on people present, do overnight guests beyond the booking need approval.",
      "Once confirmed, build a dated table per building — visitors allowed, hours, max occupancy, who approves exceptions — rather than one blanket answer for all five buildings.",
      "Don't label every gathering a 'party' — a friend visiting for the afternoon is a different question from an open-invite gathering, and the post should treat them separately.",
    ],
    internalLinks: ["/apartments", "/blog/room-for-a-couple-in-lahore", "/contact"],
  },
  {
    slug: "birthday-apartment-lahore-rules",
    title: "Birthday in a Lahore Apartment? Check These Rules Before Booking",
    excerpt:
      "A quiet dinner and an open-invite party are different requests. What to ask before you book an apartment for a birthday.",
    headKeyword: "birthday apartment Lahore",
    longTailKeywords: ["are parties allowed Airbnb Lahore", "event apartment Lahore rules"],
    audience:
      "Someone planning a birthday gathering and trying to work out whether a serviced apartment is the right venue, or whether they need an event space instead",
    keyPoints: [
      "PERMISSION-DEPENDENT — don't write this until it's confirmed which, if any, units allow small gatherings, and under what terms (guest cap, hours, deposit).",
      "If no unit currently permits events, the honest post says so plainly and points toward when an event venue is the better fit, rather than forcing a workaround.",
      "Never publish a list of 'party-friendly' apartments without direct confirmation from that building's management, not just the reservation system.",
    ],
    internalLinks: ["/apartments", "/security", "/contact"],
  },
  {
    slug: "lahore-apartment-nightly-rate-inclusions",
    title: "Lahore Apartment Prices: What Is Included in the Nightly Rate?",
    excerpt:
      "Compare the total for your dates and group, not just the nightly number. What's usually included, and what to ask about before you pay.",
    headKeyword: "Lahore short stay apartment hidden charges",
    longTailKeywords: ["apartment nightly rate per person Lahore", "what's included Lahore apartment booking"],
    audience:
      "Someone comparing a quoted nightly rate against the actual total they'll pay, wanting to know what's bundled in and what counts as extra",
    keyPoints: [
      "Already have real material for this: the confirmed no-deposit policy, the monthly/six-month discount structure (10-15%, with-bills or without), and every listing's confirmed CORE amenities.",
      "Shortlist wants two real, anonymised quote examples in one consistent format — accommodation subtotal, included services, optional extras, payable now, refundable deposit. None exist yet to publish; would need to be built from an actual booking.",
      "Keep the boundary with the WhatsApp checklist article clear — that one covers whether and how to verify a booking; this one explains the price breakdown. Cross-link rather than repeat the same list.",
    ],
    internalLinks: ["/apartments", "/blog/booking-lahore-apartment-whatsapp-checklist"],
  },
  {
    slug: "furnished-apartment-lahore-one-month",
    title: "Need a Furnished Apartment in Lahore for One Month? Ask This First",
    excerpt:
      "Request a quote for the exact month rather than assuming nightly times thirty is the best rate available. What to confirm before you commit.",
    headKeyword: "furnished apartment Lahore one month",
    longTailKeywords: ["short course accommodation Lahore", "monthly furnished flat Lahore students"],
    audience:
      "Someone booking a month or two in Lahore for a course, work, or family reasons, wanting a real monthly quote rather than a nightly-rate estimate",
    keyPoints: [
      "The monthly/six-month discount is already confirmed — flat 10-15%, six months split into with-bills or without-bills. That's the spine of this article.",
      "Ties directly to the 'local audience — students & long-stay' FAQ section already written (content/faq-content.md) — reuse rather than re-derive.",
      "Shortlist wants actual monthly quotes with dates and inclusions shown, not a promised fixed rate — needs real numbers per building when written.",
    ],
    internalLinks: ["/apartments", "/contact"],
  },
  {
    slug: "entire-apartment-vs-private-room-lahore",
    title: "Entire Apartment or Private Room in Lahore: What Are You Booking?",
    excerpt:
      "A bedroom with a private bathroom may still share its entrance, kitchen, or lounge. What 'entire apartment' actually guarantees.",
    headKeyword: "entire apartment vs private room Lahore",
    longTailKeywords: ["apartment with kitchen Lahore short stay", "whole apartment booking Lahore meaning"],
    audience:
      "A first-time booker confused by listing categories, wanting to know exactly what's private to them versus shared before they book",
    keyPoints: [
      "Every YOLU listing is an entire apartment — no shared-room product exists on the site today, which is itself worth stating plainly rather than assumed.",
      "Shortlist wants labelled photos or a simple floor plan per unit type (studio, one-bed, two-bed) from real inventory — doable once specific units are picked for the article.",
      "Bedroom count isn't the same as guest limit — each listing already states its real guest cap; the article should use that field directly, not estimate.",
    ],
    internalLinks: ["/apartments"],
  },
  {
    slug: "hotel-vs-apartment-lahore-week",
    title: "Hotel or Apartment for a Week in Lahore? Compare the Whole Stay",
    excerpt:
      "Compare the same dates, travellers, and services — not just the headline price. When an apartment suits a week-long stay, and when a hotel does.",
    headKeyword: "hotel vs serviced apartment Lahore weekly stay",
    longTailKeywords: ["Lahore business trip apartment", "week long stay Lahore apartment or hotel"],
    audience:
      "Someone on a week-plus work trip weighing a serviced apartment against a hotel, wanting an honest comparison rather than a sales pitch for either",
    keyPoints: [
      "Needs a real like-for-like comparison — a genuine hotel rate at similar quality, checked at time of writing, not invented.",
      "Backup power is a confirmed fact across every YOLU building; worth being specific about what it actually covers during an outage rather than the generic '24/7 backup power' line.",
      "Don't promise uninterrupted Wi-Fi or AC without a real, current test — the shortlist is right to flag this as a common overclaim in this space.",
    ],
    internalLinks: ["/apartments", "/rent-a-car"],
  },
  {
    slug: "lahore-wedding-guest-apartments",
    title: "Booking Lahore Apartments for Wedding Guests: A Family Checklist",
    excerpt:
      "Start with the rooming list and the venue. What to check before booking several apartments for a wedding party.",
    headKeyword: "Lahore wedding guest accommodation apartments",
    longTailKeywords: ["apartments for family group Lahore", "multi-apartment booking wedding Lahore"],
    audience:
      "Whoever is organising accommodation for a wedding party, needing several apartments booked together for a specific date range",
    keyPoints: [
      "Smaller, less-tested topic than the others on this list — one observed request, not a strong volume signal. Worth writing once the higher-priority pieces are done, not before.",
      "Needs a real multi-unit combination worked out in advance — which buildings can actually hold several bookings on the same dates, and whether lift access and parking hold up for a group.",
      "Same rule as the birthday article: sleeping accommodation doesn't include permission to hold functions. Say that plainly rather than let a reader assume it.",
    ],
    internalLinks: ["/apartments", "/security"],
  },
];

/** The one article written in full and published this run. */
const checklist = {
  slug: "booking-lahore-apartment-whatsapp-checklist",
  title: "Booking a Lahore Apartment on WhatsApp? 9 Things to Check Before You Pay",
  excerpt:
    "The photos look good. Before you send the advance, get these nine answers in writing — from us or from anyone you're booking with.",
  headKeyword: "booking apartment Lahore WhatsApp",
  longTailKeywords: [
    "Lahore apartment advance payment",
    "is it safe to book apartment on WhatsApp Lahore",
    "Lahore apartment booking scam check",
    "how to verify Lahore apartment booking",
    "Lahore short stay apartment checklist",
  ],
  audience:
    "Someone about to send an advance for a Lahore apartment over WhatsApp, unsure how to tell a genuine booking from a risky one",
  keyPoints: [
    "Every check in this article ties to a policy already confirmed for YOLU — no deposit on standard bookings, 48-hour free cancellation, ID-only check-in via Hotel Eye.",
    "Written as general advice for booking any Lahore apartment on WhatsApp, with YOLU's own answers shown as a worked example rather than the whole point of the post.",
    "Deliberately doesn't include a fabricated 'example booking confirmation' screenshot — none exists to publish honestly, so the checklist stands on its own instead.",
  ],
  internalLinks: [
    "/apartments",
    "/blog/room-for-a-couple-in-lahore",
    "/contact",
  ],
  body: `<p>The photos look good, the price seems fair, and the reply came fast. That's usually the exact moment someone sends an advance and finds out later that the apartment, or the person they were messaging, wasn't what it looked like.</p>

<p>This isn't a YOLU sales pitch — it's the same nine questions worth asking any operator in Lahore before you pay anything. We've built our own answers into each one, since a checklist means more with a real example behind it.</p>

<h2>1. See the exact apartment, not a listing photo</h2>
<p>Ask for a short video of the actual unit — not stock photos, not "similar to this." A video call helps you check the space is real and matches what's advertised. It doesn't prove ownership on its own, so treat it as one check among several, not the whole answer.</p>

<h2>2. Know who you're actually talking to</h2>
<p>Are you messaging the person who manages the unit, or an agent forwarding your question to someone else? We manage our apartments directly, so whoever answers your message is whoever you'd call if something needed sorting during your stay — not a middleman relaying it onward.</p>

<h2>3. Confirm dates and guest count in writing</h2>
<p>Get your check-in date, check-out date, and the number of guests confirmed back to you in the same chat, before any money moves. It sounds obvious until a mismatch shows up at the door.</p>

<h2>4. Ask for the full price, not just the nightly number</h2>
<p>A nightly rate multiplied by your stay isn't always the total. Ask what's included and what isn't before you agree to anything.</p>

<h2>5. Understand advance versus deposit — they're not the same thing</h2>
<p>An advance is part-payment toward your actual stay. A security deposit is a separate, refundable amount held against damage, and it's a different conversation. Our policy: no deposit at all on a standard booking. For events or larger groups we may ask for a refundable amount, and we'll tell you that before you confirm — not after you've already paid.</p>

<h2>6. Get the cancellation terms before you pay, not after</h2>
<p>Ask what happens if your plans change. Ours: free cancellation up to 48 hours before check-in on standard bookings. Whatever operator you're booking with, get this in writing in the same thread as your booking.</p>

<h2>7. Know what check-in actually requires</h2>
<p>Ask exactly what documents are needed, and get the answer before you travel. Ours: a CNIC or passport, original or a clear copy — nothing else, no nikah nama, no marriage certificate. Verification happens once at reception, as required under Hotel Eye, the Punjab Police guest-registration system, and after that the apartment is yours privately for the stay.</p>

<h2>8. Ask about visitors and any rules you might not expect</h2>
<p>Document requirements, visitor policy, and anything about who else can be present are worth asking explicitly rather than assuming. Don't wait to find out at the door what wasn't said in the chat.</p>

<h2>9. Ask what happens if something goes wrong</h2>
<p>Before you pay, ask what the process looks like if the unit turns out not to match what was promised, or becomes unavailable. Keep the agreed terms and your payment receipt together in the same conversation — it's the only record you'll have if you need one.</p>

<h2>One distinction worth knowing</h2>
<p>This checklist is for booking directly with an operator over WhatsApp — the way our own bookings work. If you're booking through Airbnb instead, payment should stay on Airbnb's own platform. Being asked to move an Airbnb booking's payment to WhatsApp is itself a warning sign, not a shortcut — Airbnb generally handles reservation payments through its own system for a reason.</p>

<p>We manage <a href="/apartments">our own apartments</a> directly across DHA, Gulberg, and Johar Town, so every one of these nine answers is something we can actually confirm in the same WhatsApp thread you book through. If you're comparing buildings first, <a href="/blog/room-for-a-couple-in-lahore">what you'll be asked for at check-in</a> covers the documents question in more depth. Otherwise, send us your dates and ask us these nine questions directly — a real operator answers all of them without hesitating.</p>`,
};

async function upsertBrief(b: typeof briefs[number]) {
  const [existing] = await db.select({ id: posts.id, status: posts.status }).from(posts).where(eq(posts.slug, b.slug)).limit(1);
  if (existing?.status === "published") {
    console.log(`  ${b.slug} — already published, left alone`);
    return;
  }
  const values = {
    slug: b.slug,
    title: b.title,
    excerpt: b.excerpt,
    headKeyword: b.headKeyword,
    longTailKeywords: b.longTailKeywords,
    audience: b.audience,
    keyPoints: b.keyPoints,
    internalLinks: b.internalLinks,
    status: "planned" as const,
    publishedAt: null,
    seoDescription: b.excerpt,
    seoFocusKeyword: b.headKeyword,
  };
  if (existing) {
    await db.update(posts).set({ ...values, updatedAt: new Date() }).where(eq(posts.id, existing.id));
    console.log(`  ${b.slug} — updated`);
  } else {
    await db.insert(posts).values(values);
    console.log(`  ${b.slug} — created (planned)`);
  }
}

async function main() {
  console.log("Briefs (planned, no body):");
  for (const b of briefs) await upsertBrief(b);

  console.log("\nFull article (published):");
  const [existing] = await db.select({ id: posts.id, status: posts.status }).from(posts).where(eq(posts.slug, checklist.slug)).limit(1);
  const values = {
    ...checklist,
    status: "published" as const,
    publishedAt: new Date(),
    seoDescription: checklist.excerpt,
    seoFocusKeyword: checklist.headKeyword,
  };
  if (existing?.status === "published") {
    console.log(`  ${checklist.slug} — already published, left alone`);
  } else if (existing) {
    await db.update(posts).set({ ...values, updatedAt: new Date() }).where(eq(posts.id, existing.id));
    console.log(`  ${checklist.slug} — updated and published`);
  } else {
    await db.insert(posts).values(values);
    console.log(`  ${checklist.slug} — created and published`);
  }

  process.exit(0);
}

main().catch((error) => {
  console.error("failed:", error);
  process.exit(1);
});

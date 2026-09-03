/**
 * Five Gold Crest drafts.
 *
 * Written from the Gold Crest topic bank supplied by the client, in the house
 * voice set out in content/blog-plan.md. Every one goes in as "planned", so
 * nothing is visible to visitors or to Google until someone opens it in the
 * admin, checks the facts flagged in Key points, and switches it to published.
 *
 * Safe to run twice: matched on slug, and a post that has already been
 * published is left alone.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/seed-goldcrest-posts.ts
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts } from "../src/db/schema";

type Draft = {
  slug: string;
  title: string;
  excerpt: string;
  headKeyword: string;
  longTailKeywords: string[];
  audience: string;
  keyPoints: string[];
  internalLinks: string[];
  body: string;
};

const drafts: Draft[] = [
  {
    slug: "staying-at-gold-crest-what-its-actually-like",
    title: "Staying at Gold Crest: what it's actually like",
    excerpt:
      "The mall downstairs is the whole appeal, and also the whole catch. What guests tell us after a week in the building, including the three things they complain about.",
    headKeyword: "Gold Crest Mall apartments stay",
    longTailKeywords: [
      "Gold Crest Mall Lahore Airbnb review",
      "is Gold Crest Residency safe",
      "staying at Gold Crest Mall DHA Phase 4",
      "Gold Crest apartments Lahore review",
    ],
    audience: "Someone with the booking half-made, googling reviews before they commit",
    keyPoints: [
      "CHECK BEFORE PUBLISHING — every fact below came from the topic brief, not from us:",
      "Basement parking levels (brief says 4). Confirm the number.",
      "Padel operator name: our published Penta post says Space Padel, the brief says Club Padel. Pick one.",
      "Mall opening and closing hours, so the 7am line is accurate.",
      "That guests really are signed in at the desk, and how that works for self check-in.",
      "Add one real guest story in the lifts section. It is the only part of this post nobody else can copy.",
    ],
    internalLinks: [
      "/buildings/gold-crest",
      "/apartments/goldcrest-heritage-2-bed-balcony",
      "/blog/gold-crest-or-penta-square-where-to-stay",
      "/apartments",
    ],
    body: `<p>People book Gold Crest for one reason. The mall is downstairs, and after a long flight the idea of not getting back into a car is worth a lot.</p>

<p>That part is true. This is the rest of it, written from running apartments in the building rather than from a listing page.</p>

<h2>The mall downstairs does what you hope it does</h2>
<p>Shops, a phone repair counter, somewhere to eat: a lift ride instead of a drive. If you land at 11pm with an empty fridge, that is worth more than anything on an amenities list.</p>
<p>There is a gym in the building, <strong>Oxygym</strong>, so you are not searching for one in a city you do not know. <strong>Funation</strong> is in the same mall if you have children with you, indoor rides and arcade games, which on a smoggy January afternoon buys you two hours of quiet. There are padel courts on the terrace if you play.</p>
<p>Phase 4's commercial area is about three minutes out for anything the mall does not stock. Packages Mall is around twenty if you want the bigger shops.</p>

<h2>Parking is the part nobody mentions until they need it</h2>
<p>Covered basement parking, included, several levels of it. In DHA that is not a small thing. Most short-let apartments in Lahore leave you to find a spot on the street and hope, and in July the difference between a covered bay and an hour in the sun is a car you can actually sit in.</p>
<p>If you are hiring a car with a driver for the week, he parks downstairs too, and you are not coordinating pickups by phone from a kerb.</p>

<h2>Security, in practice</h2>
<p>There are guards at the entrance around the clock, and visitors get signed in at the desk. Some guests find that a formality. Others, particularly women travelling alone and families sending elderly parents ahead, tell us it is the reason they picked the building over a house share in the same price range.</p>
<p>What it means day to day is that nobody reaches your front door without passing someone first. That is the whole of it. It is not a hotel with a concierge who knows your name, and it does not pretend to be.</p>

<h2>Three things guests do complain about</h2>
<p>Worth knowing before you book rather than after.</p>
<ul>
<li><strong>Lifts on a Saturday evening.</strong> The mall fills up, the lifts get busy, and you wait. Weekday mornings you will not notice. Saturday at eight, you will.</li>
<li><strong>Noise on the lower floors.</strong> Sitting close to mall level means you hear the mall. Our units are on the upper residential floors for exactly this reason, but if you are booking anywhere in this building through anyone, ask which floor before you pay.</li>
<li><strong>The mall keeps its own hours.</strong> The building is yours around the clock. The mall is not. At seven in the morning there is no coffee downstairs, and the first time that catches you out it is genuinely annoying.</li>
</ul>
<p>The fix for the last one is boring and it works: bring milk, bread and whatever you drink in the morning on your first evening. Anyone who has stayed a week does this by day three.</p>

<h2>Who it actually suits</h2>
<p>Families with children, because Funation is downstairs and the parking is covered. People here for a week or more who would rather cook some nights than eat out every night. Anyone whose plans centre on DHA and Gulberg rather than the old city.</p>
<p>It suits you less if you want silence and a garden, or if you are here for two nights and a hotel's front desk would save you more than a kitchen would.</p>
<p>If you are still deciding between buildings, we have written up <a href="/blog/gold-crest-or-penta-square-where-to-stay">how Gold Crest and Penta Square actually differ</a>, which comes down mostly to your airport run.</p>

<h2>What to ask before you pay anyone</h2>
<p>Not just us. Anyone letting an apartment in this building.</p>
<ul>
<li>Which floor, specifically. Not "upper floors".</li>
<li>Whether the parking bay is included or extra.</li>
<li>What happens at two in the morning when the air conditioning trips, and whose number you call.</li>
<li>Whether the rate is the rate, or whether there is a cleaning fee arriving later.</li>
</ul>
<p>We manage <a href="/buildings/gold-crest">our own units at Gold Crest</a>, so the person who answers your message is the person who sorts out the problem. That is the only real difference between an operator and an agent, and it only shows up on the night something goes wrong.</p>`,
  },

  {
    slug: "which-floor-to-ask-for-at-gold-crest",
    title: "Which floor to ask for at Gold Crest",
    excerpt:
      "The single choice that changes your stay most, and the one most people never think to ask about. Low floors are quick to the mall. High floors are quiet. Here is the trade in full.",
    headKeyword: "Gold Crest Residency floors",
    longTailKeywords: [
      "best floor Gold Crest Mall apartment",
      "Gold Crest Residency high floor or low floor",
      "which floor to book DHA Lahore apartment",
      "Gold Crest Mall apartment noise",
    ],
    audience: "Someone who has chosen the building and is now choosing the unit",
    keyPoints: [
      "CHECK BEFORE PUBLISHING:",
      "Total floors in the residency (brief says 19) and how many units (brief says 254).",
      "How many lifts serve the residential floors. The whole lift section rests on this.",
      "Which floors our own units are on, so the closing recommendation is honest.",
      "Whether there is a floor above which water pressure noticeably changes. Guests ask.",
    ],
    internalLinks: [
      "/buildings/gold-crest",
      "/apartments/goldcrest-corner-3-bed",
      "/apartments/goldcrest-heritage-studio",
      "/contact",
    ],
    body: `<p>Almost nobody asks which floor. They ask the price, the number of bedrooms, and whether the wifi is any good. Then they arrive, and the floor turns out to be the thing that decided how the week went.</p>

<p>It is a real trade-off in this building, not a detail. Here is how it splits.</p>

<h2>Low floors buy you speed</h2>
<p>You are two or three minutes from the mall doors, lift or no lift. With a pushchair, a wheelchair, or an elderly parent who does not want to stand waiting on a Saturday evening, that is worth more than a view.</p>
<p>It also means you can go down for one thing. Forgotten milk stops being an expedition. People staying two or three nights, in and out all day, tend to be happier low.</p>
<p>What you pay for it: you are nearer the noise. Mall level has a hum to it, and on a busy evening it travels. Not unbearable, but present, and it is the single most common thing guests mention when they have been put on a low floor without being asked.</p>

<h2>High floors buy you quiet</h2>
<p>Get far enough up and the mall stops being something you hear. You get the light, you get DHA laid out below you, and on a clear morning after rain washes the air you get the reason people pay for height anywhere.</p>
<p>The cost is the lift. On a weekday it is nothing. On Saturday evening when the mall is full, waiting for a lift with shopping in both hands is a genuinely irritating way to end a day out.</p>

<h2>The middle is where most people should be</h2>
<p>Far enough up that the mall is a view rather than a soundtrack, low enough that a busy lift is an inconvenience and not an ordeal. If you are staying a week or more and have no strong feeling either way, ask for the middle and you will almost never regret it.</p>

<h2>Match the floor to the trip, not to the price</h2>
<ul>
<li><strong>Two or three nights, here to see the city.</strong> Go low. You will be out most of the day and you want the door to be close.</li>
<li><strong>A week or more, cooking some nights.</strong> Middle or high. Evenings are spent in the flat, and quiet is what you are actually buying.</li>
<li><strong>Small children.</strong> Low or middle. Naps and lift queues do not mix, and neither do pushchairs and long waits.</li>
<li><strong>Working European or UK hours.</strong> High. Calls run into the evening, and the building gets quieter the further up you are.</li>
<li><strong>Elderly parents in the party.</strong> Low, and ask how far the lift lobby is from the front door.</li>
</ul>

<h2>Ask it as a question with a number in the answer</h2>
<p>"Upper floors" means nothing. Plenty of listings say it and mean the fifth. Ask which floor the unit is on and get a number back before you pay.</p>
<p>Then ask the follow-up almost nobody asks: how many lifts serve the residential floors, and whether residents share them with mall traffic. The answer tells you exactly how a Saturday will feel.</p>

<p>Our own units at Gold Crest sit on the upper residential floors, above the mall traffic rather than beside it. When you message us, tell us how long you are staying and who is coming, and we will put you on the floor that suits the trip rather than the one that happens to be free. If it is the wrong floor for what you have described, we would rather say so and <a href="/buildings/gold-crest">show you a different unit in the building</a>.</p>`,
  },

  {
    slug: "getting-into-gold-crest-parking-lifts-security",
    title: "Getting into Gold Crest: parking, lifts and the front desk",
    excerpt:
      "What actually happens between pulling up outside and putting your bags down. Where to park, what security will ask, and why the mall being shut changes your arrival.",
    headKeyword: "Gold Crest Mall parking",
    longTailKeywords: [
      "Gold Crest Mall Lahore parking basement",
      "Gold Crest Residency check in",
      "how to enter Gold Crest Mall apartments",
      "Gold Crest DHA Phase 4 entrance",
    ],
    audience: "A guest arriving in the next day or two who has never been to the building",
    keyPoints: [
      "CHECK BEFORE PUBLISHING — arrival details go stale fastest:",
      "Which entrance guests should actually use, and whether it differs after mall hours.",
      "Basement level our bays are on, and whether guests need a pass or token.",
      "Exactly what the desk asks for. CNIC, passport, booking name?",
      "Whether the residential lift is separate from the mall lifts, and where it is.",
      "Add the late-arrival instruction we already give people on WhatsApp. Paste it in as-is.",
    ],
    internalLinks: ["/buildings/gold-crest", "/rent-a-car", "/contact", "/apartments"],
    body: `<p>Arriving somewhere new is mostly a sequence of small unknowns. Which door. Where the car goes. Whether the man at the desk is expecting you. None of it is difficult and all of it is easier if you have read it once beforehand.</p>

<p>This is the Gold Crest version, in the order it happens.</p>

<h2>The car goes underground</h2>
<p>Parking is in the basement, covered, across several levels, and it is included rather than charged by the hour. Come down the ramp and keep going until you find a bay; the lower levels are usually emptier because everyone stops at the first one.</p>
<p>Note the level and the colour of the pillar nearest your bay before you walk off. It is a large basement and every corner of it looks like every other corner, particularly at midnight when you have been travelling for fourteen hours.</p>
<p>If you have booked a car with a driver through us, he knows the building and will drop you at the residential entrance rather than the mall doors. That is a small thing that matters at 3am with children asleep in the back.</p>

<h2>The desk will want to know who you are</h2>
<p>There are guards on the entrance around the clock, and anyone going up gets checked. Have the booking name ready and, if you are a foreign national, your passport. It takes a minute.</p>
<p>The point of it is the thing you are actually buying with this building: nobody gets to your floor by wandering in. If you are arriving separately from the rest of your party, tell whoever booked so the desk is expecting a second arrival, and nobody stands downstairs explaining themselves.</p>

<h2>The building is open all night. The mall is not.</h2>
<p>This catches almost everyone once. Your apartment and the lifts are available around the clock. The shops, the food and the coffee downstairs keep mall hours.</p>
<p>So an eleven o'clock arrival means the building lets you in and the mall does not feed you. Two ways round it, both dull and both effective: eat before you get here, or ask us to leave milk, bread and water in the flat before you land. We would rather do that than have you arrive to an empty fridge.</p>

<h2>Lifts, and the one time they are annoying</h2>
<p>Weekday and weekday evening, you will not think about the lifts once. Saturday evening with the mall full, you will wait, and if you are on a high floor you will wait a little longer.</p>
<p>Nothing to be done about it beyond knowing it is coming. If you are heading out on a Saturday night, leave five minutes earlier than the maths says you need to.</p>

<h2>What to have on your phone before you land</h2>
<ul>
<li>The building name and the block, written in a message you can show a driver rather than pronounce at him.</li>
<li>The booking name the desk will be checking against.</li>
<li>The floor and unit number, so you are not scrolling through an email thread in a lift lobby.</li>
<li>A local number that answers. If we are hosting you, that is us, and it is a person rather than a call centre.</li>
</ul>

<p>Send us your flight number when you book and we will have the timing right on our side, including a car at the airport if you want one. <a href="/rent-a-car">Airport pickup with a driver</a> costs less than the story you will tell afterwards about the taxi that quoted you four times the fare at two in the morning.</p>`,
  },

  {
    slug: "whats-inside-gold-crest-mall",
    title: "What's actually inside Gold Crest Mall",
    excerpt:
      "A gym, an indoor play floor for children, padel courts on the terrace and a shopping run you can do in slippers. What the building holds, and how much of it you will really use.",
    headKeyword: "things to do at Gold Crest Mall",
    longTailKeywords: [
      "Funation Gold Crest Mall Lahore",
      "Oxygym Gold Crest DHA",
      "padel court DHA Phase 4 Lahore",
      "Gold Crest Mall shops Lahore",
    ],
    audience: "A guest already staying, or one deciding whether the mall is a real perk",
    keyPoints: [
      "CHECK BEFORE PUBLISHING:",
      "Funation's floor (brief says Level 2) and current opening hours.",
      "Oxygym: whether guests can buy a day or week pass, and roughly what it costs.",
      "Padel operator name and whether courts are bookable by non-members.",
      "Which shops are actually still trading. Retail turns over; a dead name dates the post.",
      "Seasonal events (Basant, Ramadan bazaar, winter bazaar) — confirm these still run before publishing.",
      "Keep restaurants out of this one. The food post covers them, and two posts on the same shops will compete.",
    ],
    internalLinks: [
      "/buildings/gold-crest",
      "/apartments/goldcrest-heritage-1-bed-balcony",
      "/apartments",
    ],
    body: `<p>"There is a mall downstairs" is the sort of line that appears in every listing and tells you nothing. Malls vary. Some are four phone shops and a food court.</p>

<p>Here is what is actually in this one, and an honest guess at how much of it you will use.</p>

<h2>Funation, if you have children</h2>
<p>An indoor entertainment floor with rides and arcade games. On a normal holiday it is a nice-to-have. In January, when the smog sits over Lahore and taking small children outdoors for the afternoon is a bad idea, it stops being a nice-to-have and becomes the reason the day was survivable.</p>
<p>Parents staying a week tend to use it two or three times. Nobody plans that in advance. It happens the first afternoon the weather makes the decision for them.</p>

<h2>Oxygym, if you were going to skip the gym anyway</h2>
<p>There is a gym in the building, which mostly matters because of what it removes: no researching gyms in a city you do not know, no day-pass negotiation in a language you may not speak, no fifteen-minute drive that turns into the reason you did not go.</p>
<p>Ask us before you arrive if you want to use it, because access terms for short-stay guests are worth confirming rather than assuming.</p>

<h2>Padel on the terrace</h2>
<p>There are courts up on the terrace. Padel has taken off in Lahore over the last few years and this is one of the easier places in DHA to get on a court, because you are already in the building.</p>
<p>If you play, bring shoes. If you have teenagers who are bored by day four, this is the answer, and it is two lifts away rather than across town.</p>

<h2>The shopping is a genuine convenience, not a destination</h2>
<p>Clothes, jewellery, the usual mall mix. You are not coming to Lahore for it, and it will not replace a trip to Liberty or Packages if shopping is the point of your visit.</p>
<p>What it does replace is every small errand. A charger that died. A shirt that needs replacing before a dinner. Something to take home because you have run out of time. Those trips take ten minutes here instead of an hour, and over a week that adds up to a real amount of your holiday given back to you.</p>

<h2>Seasonal things worth timing a trip around</h2>
<p>The mall runs events through the year, including bazaars around Ramadan and in winter. If you are coming anyway and the dates line up, they are worth an hour. They are not worth planning a trip around, and anyone telling you otherwise is selling something.</p>

<h2>The honest summary of the mall as an amenity</h2>
<p>You will use the shops constantly and barely notice you are doing it. You will use the gym if you already go to a gym at home, and not otherwise. Funation is worth the whole building to you if you have children under twelve, and irrelevant if you do not. The padel is a bonus for the small number of people who play.</p>
<p>What you are really buying is the removal of small friction. Nothing here is remarkable on its own. The combination means a week in Lahore involves noticeably less driving than it otherwise would, and in this city that is the amenity.</p>

<p>Our apartments sit on the upper residential floors above all of it, close enough to use and far enough not to hear. If a mall downstairs is what you are after, <a href="/buildings/gold-crest">the Gold Crest units are here</a>.</p>`,
  },

  {
    slug: "three-days-in-lahore-based-at-gold-crest",
    title: "Three days in Lahore, based at Gold Crest",
    excerpt:
      "A route that works from DHA Phase 4, with honest drive times and the mistake most first-time visitors make with the old city. Written for people who have three days and no interest in wasting one.",
    headKeyword: "Lahore 3 day itinerary",
    longTailKeywords: [
      "three days in Lahore itinerary",
      "what to see in Lahore in 3 days",
      "Lahore itinerary from DHA",
      "Badshahi Mosque Lahore Fort one day",
    ],
    audience: "A first-time visitor with a long weekend, staying in DHA",
    keyPoints: [
      "CHECK BEFORE PUBLISHING — do not publish drive times you have not checked:",
      "DHA to Walled City, at 9am and at 4pm. They are very different numbers.",
      "Current opening days and hours for Lahore Fort and Badshahi Mosque.",
      "Whether Food Street rooftop tables still need booking at weekends.",
      "Our day rate for a car with driver, so the closing paragraph is accurate.",
      "Add one thing you personally send guests to that is not on any list. That is what makes this post worth reading.",
    ],
    internalLinks: ["/rent-a-car", "/buildings/gold-crest", "/apartments", "/contact"],
    body: `<p>Three days is enough for Lahore if you accept early on that you are not going to see all of it. People who try end up spending the trip in traffic.</p>

<p>This is the route we give guests staying in DHA. It assumes you have a car with a driver, because doing this by ride-hailing app works right up until the moment you are standing outside the Fort at four o'clock with no signal and forty minutes of pin-dropping ahead of you.</p>

<h2>Day one: do very little</h2>
<p>If you have come off a Gulf flight you landed at an unreasonable hour and you are not going to enjoy a fort. Sleep. Eat downstairs. Walk around DHA in the evening, which is quiet, green, and about as gentle an introduction to Pakistan as the country offers.</p>
<p>Use the afternoon to sort the boring things: a local SIM, some cash in small notes, and groceries for breakfast so day two starts properly rather than with a search for coffee.</p>

<h2>Day two: the old city, and leave early</h2>
<p>This is the day the trip is for. Badshahi Mosque, Lahore Fort, and the Walled City around them.</p>
<p>Leave DHA early. The run across the city is long, and it lengthens sharply through the morning. Getting there before the day heats up is the difference between wandering the Fort and enduring it.</p>
<p>Do the Fort first while you have the energy, then the mosque, then walk. The Walled City rewards walking more than it rewards a list. Eat on Food Street with the mosque lit up behind you, and go back to DHA tired rather than trying to add one more thing.</p>
<p>One warning worth taking seriously: this is a long day on your feet on uneven ground, in heat for much of the year. With small children or anyone who tires easily, split it across two mornings instead of trying to hold it all in one.</p>

<h2>Day three: the city people actually live in</h2>
<p>Most itineraries send you to another monument. We would not. You have seen the monuments.</p>
<p>Spend the morning in Gulberg or around DHA's markets, where Lahore is a working city rather than a heritage site. Get clothes made if you have time for a fitting. Buy the things you meant to buy on day one.</p>
<p>Then come back, and use the building. Padel on the terrace, an hour in the gym, or Funation if the children have been dragged round a fort against their will and are owed something. Fly home in the evening or eat one more meal downstairs and go early the next morning.</p>

<h2>What changes this itinerary</h2>
<ul>
<li><strong>November to January.</strong> Smog. Move the outdoor day to whichever morning has the clearest air rather than fixing it in advance.</li>
<li><strong>Ramadan.</strong> Daytime hours shift and the evenings are the event. Plan around iftar rather than through it.</li>
<li><strong>Summer.</strong> Everything outdoors happens before eleven or after five. The middle of the day belongs indoors, and this is when a mall downstairs earns its keep.</li>
<li><strong>Friday.</strong> Prayer times affect access at the mosque and traffic around it. Ask before you set out.</li>
</ul>

<h2>The bit that makes or breaks it</h2>
<p>A driver who knows the city. Not for luxury, for time. He drops you at the gate rather than in the nearest car park, he waits while you are inside, and he knows which route out of the Walled City is moving at six in the evening. Over three days that is a couple of hours back, which on a three-day trip is significant.</p>
<p>We run <a href="/rent-a-car">cars with drivers by the day</a>, and we can put one with an apartment so it is one booking and one price. Send us your dates and roughly what you want to see, and we will tell you honestly whether three days is enough for it.</p>`,
  },
];

async function main() {
  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const draft of drafts) {
    const [existing] = await db
      .select({ id: posts.id, status: posts.status })
      .from(posts)
      .where(eq(posts.slug, draft.slug))
      .limit(1);

    // Never overwrite something already live.
    if (existing?.status === "published") {
      console.log(`skipped (published): ${draft.slug}`);
      skipped++;
      continue;
    }

    const values = {
      ...draft,
      status: "planned" as const,
      publishedAt: null,
      seoDescription: draft.excerpt,
      seoFocusKeyword: draft.headKeyword,
    };

    if (existing) {
      await db
        .update(posts)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(posts.id, existing.id));
      console.log(`updated: ${draft.slug}`);
      updated++;
    } else {
      await db.insert(posts).values(values);
      console.log(`created: ${draft.slug}`);
      created++;
    }
  }

  console.log(`\ncreated ${created}, updated ${updated}, skipped ${skipped}`);
  console.log("All five are status=planned — invisible to visitors and to Google.");
  process.exit(0);
}

main().catch((error) => {
  console.error("seed failed:", error);
  process.exit(1);
});

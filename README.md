# Yolu

Luxury serviced apartments in Lahore — booked entirely over WhatsApp.
Secondary services: chauffeured car rental and private security.

Built with Next.js 16 (App Router), TypeScript and Tailwind CSS v4.
All 33 pages are statically generated, so it can be hosted free on Vercel.

---

## Running it

```bash
npm install     # once
npm run dev     # http://localhost:3000
npm run build   # production build
npm run start   # serve the production build
```

---

## The three things you'll change most

### 1. Your WhatsApp number

Open [`src/data/site.ts`](src/data/site.ts) and edit two fields:

```ts
whatsapp: "923000000000",        // digits only, country code, no + or spaces
whatsappDisplay: "+92 300 000 0000",
```

**This is currently a placeholder — the site won't take a real booking until you change it.**
Every button on every page reads from here, so one edit updates the whole site.

### 2. Adding or editing an apartment

All listings live in [`src/data/apartments.ts`](src/data/apartments.ts). Copy an
existing block, change the values, and it appears automatically in:

- the home page (if you set `featured: true`)
- the `/apartments` grid and its filters
- its building's page
- the sitemap, and its own page at `/apartments/<slug>`

`slug` must be unique and URL-safe — it becomes the web address.
`bedrooms: 0` renders as "Studio" everywhere.
`badge` (optional) shows a yellow ribbon on the card, e.g. `"Most booked"`.

Buildings work the same way in [`src/data/buildings.ts`](src/data/buildings.ts),
cars in [`src/data/cars.ts`](src/data/cars.ts), security in
[`src/data/security.ts`](src/data/security.ts).

### 3. Adding photos

Every listing names its photo paths in the data file, e.g.
`/images/apartments/penta-duplex-1.jpg`. Until that file exists, a branded
placeholder renders in its place — which is why the site looks complete right now.

To add real photos:

1. Save the file into `public/images/apartments/` using **exactly** the name in the data file.
2. Restart the dev server (or run `npm run images`).

The placeholder swaps itself out. No code change needed.

Folders: `public/images/{apartments,buildings,cars,security}/` plus `public/images/hero.jpg`
for the home page hero.

> Photos are matched at build time via `src/data/imageManifest.ts`, which is
> generated automatically before `dev` and `build`. Don't edit it by hand.

**Sizing:** landscape, 4:3 or 16:10, around 1600px wide, JPG. Next.js resizes
and serves modern formats automatically.

---

## Structure

```
content/
  blog-plan.md                ← the 20-post editorial plan, briefs and house voice
src/
  app/
    page.tsx                  Home
    apartments/               Grid + filters, and /apartments/[slug]
    buildings/                Index, and /buildings/[slug]
    blog/                     Index, and /blog/[slug]
    rent-a-car/  security/  contact/
    sitemap.ts  robots.ts     SEO, generated from the data files
  components/                 Header, Footer, cards, WhatsApp CTAs, gallery
  data/                       ← everything you edit lives here
```

## The blog

Twenty posts are planned but none are published. The full briefs — angle, key
points, keywords, and the house rules for not sounding AI-generated — are in
[`content/blog-plan.md`](content/blog-plan.md).

The publishing queue itself is [`src/data/blog.ts`](src/data/blog.ts). Every post
is `status: "planned"`, which means invisible to visitors and to Google. To
publish one: write the body, set the `date`, change status to `"published"`.
It then appears on `/blog`, gets its own page, and is added to the sitemap.

## Design notes

- Brand colour is `#FDFE01`, defined once as `--color-brand` in
  [`src/app/globals.css`](src/app/globals.css).
- Yellow is only ever used as a **background** with black text — as pure text on
  white it fails contrast badly and becomes unreadable. Stick to `btn-brand`,
  or the badge/pill patterns already in the components.
- Designed mobile-first. The sticky bottom WhatsApp bar appears on phones only;
  on desktop the booking card sticks to the side of the apartment page instead.

## Before you go live

- [ ] Replace the WhatsApp number in `src/data/site.ts`
- [ ] Confirm the five building names are correct
- [ ] Check every price against what you actually charge
- [ ] Add real photos
- [ ] Set `url` in `src/data/site.ts` to your real domain (used for the sitemap and link previews)
- [ ] Replace `src/app/favicon.ico`

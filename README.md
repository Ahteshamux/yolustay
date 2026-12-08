# Yolu

Luxury serviced apartments in Lahore — booked entirely over WhatsApp.
Secondary services: chauffeured car rental and private security.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4 and Postgres.
Apartments and blog posts are managed through a built-in admin panel at `/admin`.

---

## Running it

```bash
npm install     # once
npm run dev     # http://localhost:3000
npm run build   # production build
npm run start   # serve the production build
```

The site needs a database before it will start. Setup is below.

---

## First-time setup

You need two free accounts: one for the database, one for photo storage.
[Supabase](https://supabase.com) provides both, so one account covers it.

### 1. Create the database

1. Make a Supabase project (or a [Neon](https://neon.tech) one, if you only
   want the database).
2. Copy the Postgres connection string.
3. `cp .env.example .env.local` and paste it in as `DATABASE_URL`.

Then create the tables and load the starter content:

```bash
npm run db:migrate   # creates the tables
npm run db:seed      # loads 17 apartments and the 20 planned blog briefs
```

`db:seed` is safe to run again later — it matches on the web address and
updates rather than duplicating, and it never touches a post you have
already published.

### 2. Create your admin login

```bash
npm run admin:hash
```

Type a password when prompted. It prints three lines — paste all of them
into `.env.local`. Your password is never stored, only a hash of it.

Then sign in at **`/admin`**.

### 3. Turn on photo uploads

Photos are stored on **Cloudflare R2**, which never charges for downloads.
(They used to be on Supabase Storage, whose free plan meters downloads at
5 GB a month — a busy month went over it.)

In Cloudflare: **R2 → Create bucket** (`yolu-photos`), then in the bucket's
**Settings → Public access** connect a custom domain (best: it's cached on
Cloudflare's CDN) or enable the r2.dev subdomain. Then **R2 → Manage API
tokens → Create API token** with **Object Read & Write** on that bucket.

Copy into `.env.local` and the host's environment:

- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET` and `R2_PUBLIC_URL` (the public address from above)

Keep the keys in environment variables only — never commit them, never put
`NEXT_PUBLIC_` in front of them.

Without the R2 variables, uploads fall back to the Supabase bucket `yolu`
(`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`). Photos uploaded there
before the move are copied across, and every saved address in the database
rewritten, by `npm run photos:to-r2` (dry run) then
`npm run photos:to-r2 -- --apply`.

### 4. Set your WhatsApp number

Open [`src/data/site.ts`](src/data/site.ts):

```ts
whatsapp: "923000000000",        // digits only, country code, no + or spaces
whatsappDisplay: "+92 300 000 0000",
```

**This is a placeholder — the site cannot take a booking until you change it.**
Every button on every page reads from here.

---

## Using the admin panel

Sign in at `/admin`.

**Apartments** — add, edit, reorder, and upload photos. Two switches control
where a listing appears:

- **Published** — off hides it from the site without deleting it. Use this
  when a unit is unavailable rather than removing it.
- **Show on home page** — puts it in the featured grid on the front page.

Saving updates the live site straight away. The first photo is the cover.

### Adding apartments from Slack

Post the photos in Slack with the title and price as the caption, and the
apartment is saved as a draft:

> Gold Crest Blue 1 bed, 15000

Send all the photos in one message (Slack allows ten). `18k` means 18,000. If
the title names a building, a bedroom count (`studio`, `2 bed`, `3BHK`) or a
size (`1100 sqft`), those are filled in too. The bot replies in the thread
with a link to the draft. Open it in the admin, write the description (or ask
Claude Code to, with the `apartment-description` skill), and switch on
**Published**.

Nothing goes live on its own: every Slack apartment is unpublished until you
publish it.

**One-time setup**

1. Go to <https://api.slack.com/apps> → **Create New App** → **From a
   manifest**, pick your workspace, and paste:

   ```yaml
   display_information:
     name: Yolu Apartments
   features:
     bot_user:
       display_name: Yolu Apartments
       always_online: true
     app_home:
       messages_tab_enabled: true
       messages_tab_read_only_enabled: false
   oauth_config:
     scopes:
       bot: [channels:history, groups:history, im:history, chat:write, files:read, commands, files:write, im:write]
   settings:
     event_subscriptions:
       request_url: https://yolustay.com/api/slack
       bot_events: [message.channels, message.groups, message.im]
   ```

2. **Install to Workspace**. Copy the **Bot User OAuth Token** (`xoxb-…`)
   from *OAuth & Permissions* and the **Signing Secret** from *Basic
   Information*.
3. In Hostinger, add these environment variables and redeploy:

   | Variable | Value |
   |---|---|
   | `SLACK_BOT_TOKEN` | the `xoxb-…` token |
   | `SLACK_SIGNING_SECRET` | the signing secret |
   | `SLACK_ALLOWED_USERS` | Slack member IDs allowed to add apartments, comma-separated |
   | `SLACK_CHANNEL_ID` | optional: only listen in this channel (DMs always work) |

   If you don't know your member ID, leave `SLACK_ALLOWED_USERS` empty, send
   the bot a photo, and it will reply with your ID.
4. Slack only checks the Request URL once the site is live with the new
   variables. If the manifest step said the URL wasn't verified, go to *Event
   Subscriptions* and press **Retry**.
5. Create a channel such as `#new-apartments` and type `/invite @Yolu Apartments`.
   Or just DM the bot.

### Invoices from Slack

Type `/invoice` anywhere in the Slack workspace. A form opens for the guest,
CNIC, guest email, building, apartment, dates, nightly rate and amount
received. Press **Make PDF** and the bot sends the invoice to your DM with
**Yolu Apartments**, on the same template as the earlier invoices.

- Both dates filled: a stay invoice (nights x rate, received, balance due).
- Both dates empty: a refundable token receipt, with dates "to be confirmed".
- The terms box takes the advance and cancellation policy from
  `src/data/policies.ts`, so invoices always match the website.

**Guest email.** Fill it in and the invoice is emailed to the guest as a PDF
from `info@yolustay.com`, and the guest is added to the customer list. Leave it
empty and the invoice is still recorded, it just goes nowhere but your DM. The
DM always arrives and always says what happened, including when the email
failed, so a bounced send is never silent.

The same `SLACK_ALLOWED_USERS` list decides who can use it. To check the PDF
design without Slack run `npm run invoice:preview`, and for the email the guest
receives run `npm run email:preview`, which writes the HTML to a file and
prints the plain text version. Neither needs a mailbox password.

**Customers.** Every invoice is recorded and listed in the admin panel under
**Customers**, with each guest's invoice history, what they have paid and what
is outstanding. Invoices made without an email address are listed separately on
the same page, because they belong to no customer. Deleting a customer removes
the contact and keeps their invoices.

**Email setup.** Sending needs one environment variable in Hostinger:

| Variable | Value |
| --- | --- |
| `SMTP_PASSWORD` | the password for the `info@yolustay.com` mailbox |

`SMTP_HOST`, `SMTP_PORT` and `SMTP_USER` default to `smtp.hostinger.com`, `465`
and the address in `src/data/site.ts`, so they only need setting if the mailbox
moves. Until `SMTP_PASSWORD` is set the form still works and still saves the
address; it just says in your DM that sending is not configured.

Mail goes through the Hostinger mailbox rather than a sending service because
the domain's SPF and DKIM records already authorise Hostinger, so invoices pass
both checks without anything new to verify. Worth knowing: DMARC is currently
`p=none` with no reporting address, which means no enforcement and no reports.
That is the one gap worth closing, since forged invoices are a known scam.

**One-time setup** at <https://api.slack.com/apps/A0C9HKRBYCF>:

1. *Slash Commands* → **Create New Command**: command `/invoice`, Request URL
   `https://yolustay.com/api/slack/invoice`, short description "Make a guest
   invoice PDF". Save.
2. *Interactivity & Shortcuts* → switch **On**, Request URL
   `https://yolustay.com/api/slack/invoice`. Save.
3. *OAuth & Permissions* → *Bot Token Scopes* → add `files:write` and
   `im:write` (`commands` is already added by step 1). Then **Reinstall to
   Workspace** at the top of the page. If the Bot User OAuth Token changes,
   paste the new one into `SLACK_BOT_TOKEN` in Hostinger and redeploy.

**Blog** — the twenty planned posts are already loaded with their briefs
(audience, keywords, key points) visible beside the editor. Write the body as
simple HTML, switch **Status** to Published, and save.

A post cannot be published with an empty body — that would put a blank page in
front of Google.

Full briefs and the house voice rules are in
[`content/blog-plan.md`](content/blog-plan.md).

---

## What lives where

| Content | Managed in | Why |
|---|---|---|
| Apartments | Admin panel (database) | Changes often |
| Blog posts | Admin panel (database) | Changes often |
| Buildings | [`src/data/buildings.ts`](src/data/buildings.ts) | Changes once or twice a year |
| Cars | [`src/data/cars.ts`](src/data/cars.ts) | Rarely |
| Security services | [`src/data/security.ts`](src/data/security.ts) | Rarely |
| Contact details | [`src/data/site.ts`](src/data/site.ts) | Rarely |

Moving buildings or cars into the admin later is straightforward — the same
pattern as apartments.

---

## Deploying

Push to GitHub, import the repo on [Vercel](https://vercel.com), and add every
variable from `.env.example` in the project's Environment Variables settings.

Run `npm run db:migrate` against the production database once before the first
deploy.

---

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run db:generate` | Creates a migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Applies migrations to the database |
| `npm run db:studio` | Opens a database browser |
| `npm run db:seed` | Loads the starter apartments and blog briefs |
| `npm run admin:hash` | Generates admin login credentials |
| `npm run images` | Re-scans `public/images` for local photo files |

---

## Structure

```
content/
  blog-plan.md                The 20-post editorial plan, briefs and house voice
drizzle/                      Generated SQL migrations — do not edit by hand
src/
  app/
    (site)/                   The public website
      page.tsx                Home
      apartments/             Grid + filters, and /apartments/[slug]
      buildings/  blog/
      rent-a-car/  security/  contact/
    admin/                    Login, and the signed-in panel
      actions.ts              Every database write goes through here
    api/upload/               Receives photo uploads
    sitemap.ts  robots.ts     Generated from the database
  components/                 Site components, plus components/admin/
  data/                       Buildings, cars, security, contact details
  db/                         Schema, queries, seed
  lib/                        Auth and small helpers
  middleware.ts               Redirects signed-out visitors away from /admin
```

## The blog

Twenty posts are planned; none are published. The full briefs — angle, key
points, keywords, and the house rules for not sounding AI-generated — are in
[`content/blog-plan.md`](content/blog-plan.md).

`npm run db:seed` loads all twenty into the admin as **planned**, which means
invisible to visitors and to Google. Open one, write the body, switch Status to
Published, and save. It then appears on `/blog`, gets its own page, and is added
to the sitemap.

## Design notes

- Brand colour is `#FDFE01`, defined once as `--color-brand` in
  [`src/app/globals.css`](src/app/globals.css).
- Yellow is only ever used as a **background** with black text — as pure text on
  white it fails contrast badly and becomes unreadable. Stick to `btn-brand`,
  or the badge/pill patterns already in the components.
- Designed mobile-first. The sticky bottom WhatsApp bar appears on phones only;
  on desktop the booking card sticks to the side of the apartment page instead.

## Security notes

- The admin is protected in two places: middleware redirects signed-out
  visitors, and the admin layout re-checks the session on the server before
  rendering. Every write action checks again — a server action is a public
  endpoint, so the login screen alone is not protection.
- `/admin` is marked `noindex` and excluded from the sitemap.
- Sessions last 12 hours, in a signed HttpOnly cookie.
- Rotating the admin password: run `npm run admin:hash` again and replace the
  values. Changing `SESSION_SECRET` signs everyone out immediately.

## Before you go live

- [ ] Replace the WhatsApp number in `src/data/site.ts`
- [ ] Confirm the five building names are correct
- [ ] Check every price against what you actually charge
- [ ] Add real photos through the admin panel
- [ ] Set `url` in `src/data/site.ts` to your real domain
- [ ] Replace `src/app/favicon.ico`
- [ ] Set a strong admin password, and add every env var to your host

"use client";

import { useState } from "react";
import { slugify } from "@/lib/format";
import {
  SEO_LIMITS,
  breadcrumbUrl,
  counterTone,
  resolveH1,
  resolveImageAlt,
  resolveSeoDescription,
  resolveTitleText,
  truncateForPreview,
  type CounterTone,
  withLiveFigures,
  type LiveFigures,
} from "@/lib/seo";
import { Card, Field } from "./Fields";

/**
 * The SEO panel, shared by apartments, buildings and blog posts.
 *
 * Everything search-related lives in this one card — including the web
 * address, which used to sit up in "The basics". A slug is the URL, and the
 * URL is the third thing anyone edits after the title and the description;
 * splitting it from them meant editing a page's search appearance in two
 * places and seeing the result in neither.
 *
 * There is no save button here. The card is inside the listing's own form, so
 * the fields post with everything else when the page is saved.
 *
 * Empty is a valid state for every field: the preview shows what the page will
 * fall back to, greyed, and the same fallback is what the server renders.
 */

type Props = {
  /** "/apartments", "/buildings" or "/blog" — the URL prefix for the preview. */
  basePath: string;
  /** The listing's name as it currently reads in the form, for auto-slugging. */
  name: string;
  /** Live in search right now? Drives the "this changes the live URL" warning. */
  isLive: boolean;
  /** The slug as saved. Empty for a listing that has never been saved. */
  savedSlug: string;
  /** What each field falls back to when left empty. */
  fallbacks: { title: string; description: string; h1: string; alt: (index: number) => string };
  defaults: {
    seoFocusKeyword: string;
    seoTitle: string;
    seoDescription: string;
    seoH1: string;
    imageAlts: string[];
  };
  /** The listing's photos, live from the uploader above. */
  images: string[];
  /**
   * Buildings only: the live unit count and lowest price, so the preview fills
   * {count} and {from} exactly as the page will. Absent elsewhere, where the
   * placeholders have no meaning.
   */
  liveFigures?: LiveFigures;
};

export default function SeoCard({
  basePath,
  name,
  isLive,
  savedSlug,
  fallbacks,
  defaults,
  images,
  liveFigures,
}: Props) {
  const [title, setTitle] = useState(defaults.seoTitle);
  const [description, setDescription] = useState(defaults.seoDescription);
  const [h1, setH1] = useState(defaults.seoH1);
  const [slug, setSlug] = useState(savedSlug);
  const [alts, setAlts] = useState<string[]>(defaults.imageAlts);

  // What the server will store if the field is left blank, mirroring the
  // `rawSlug ? slugify(rawSlug) : slugify(name)` branch in the save action.
  const autoSlug = slugify(name);
  const effectiveSlug = slug.trim() ? slugify(slug) : autoSlug;

  // A brand-new listing has no live URL to break yet.
  const slugChanged = Boolean(savedSlug) && effectiveSlug !== savedSlug;

  // With {count}/{from} filled, as the building page will render them. The
  // counters below measure the same filled text, since that is what Google
  // truncates.
  const filledTitle = liveFigures ? withLiveFigures(title, liveFigures) : title;
  const filledDescription = liveFigures ? withLiveFigures(description, liveFigures) : description;
  const previewTitle = resolveTitleText({ seoTitle: filledTitle }, fallbacks.title);
  const previewDescription = resolveSeoDescription(
    { seoDescription: filledDescription },
    fallbacks.description,
  );

  return (
    <Card
      title="SEO"
      description="How this page looks in Google, and what it says to a screen reader."
    >
      <GooglePreview
        title={previewTitle}
        url={`${basePath}/${effectiveSlug || "…"}`}
        description={previewDescription}
        usingDefaults={{ title: !title.trim(), description: !description.trim() }}
      />

      <Field
        label="Focus keyword"
        hint="The phrase this page should rank for. A note to yourself — it is never shown on the site."
      >
        <input
          name="seoFocusKeyword"
          type="text"
          defaultValue={defaults.seoFocusKeyword}
          placeholder="serviced apartments dha phase 5"
          className={seoInputClass}
        />
      </Field>

      <Field label="SEO title" hint="The blue link in Google. Aim for under 60 characters.">
        <input
          name="seoTitle"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={truncateForPreview(fallbacks.title, 60)}
          className={seoInputClass}
        />
        <Counter value={filledTitle} limit={SEO_LIMITS.title} fallbackNote="Using the default title" />
      </Field>

      <Field
        label="Web address"
        hint={
          savedSlug
            ? "The last part of the page's URL."
            : "Leave empty and it is made from the name."
        }
      >
        <div className="flex min-w-0 items-center gap-1 rounded-xl border border-line/25 bg-white pl-3">
          <span className="shrink-0 text-sm text-ink/40">{basePath}/</span>
          <input
            name="slug"
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder={autoSlug || "penta-studio-suite"}
            className="h-11 min-w-0 flex-1 bg-transparent pr-3 text-sm focus:outline-none"
          />
        </div>
        {slugChanged && (
          <p
            role="status"
            className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-2 text-xs text-amber-900"
          >
            <span aria-hidden>⚠</span>
            <span>
              {isLive
                ? "Changing this will change the live URL. Anyone who has the old link, and any ranking it has earned, will land on a 404."
                : "Changing this will change the URL this page gets when it goes live."}
            </span>
          </p>
        )}
      </Field>

      <Field
        label="Meta description"
        hint={
          liveFigures
            ? "The grey text under the link. Aim for 150–160 characters. Write {count} and {from} instead of typing a unit count or price: the page fills them from the live apartments, so the snippet always matches the page and the ads."
            : "The grey text under the link. Aim for 150–160 characters."
        }
      >
        <textarea
          name="seoDescription"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={truncateForPreview(fallbacks.description, 160)}
          className="w-full rounded-xl border border-line/25 bg-white p-3 text-sm leading-relaxed
                     focus:border-ink focus:outline-none"
        />
        <Counter
          value={filledDescription}
          limit={SEO_LIMITS.description}
          fallbackNote="Using the default description"
        />
      </Field>

      <Field
        label="H1 heading"
        hint="The heading at the top of the page. Only fill this in if it should read differently from the name."
      >
        <input
          name="seoH1"
          type="text"
          value={h1}
          onChange={(e) => setH1(e.target.value)}
          placeholder={fallbacks.h1}
          className={seoInputClass}
        />
        {!h1.trim() && (
          <span className="mt-1.5 block text-xs text-ink/40">
            Using “{resolveH1({ seoH1: "" }, fallbacks.h1)}”
          </span>
        )}
      </Field>

      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
          Image alt text
        </span>
        <p className="mb-3 text-xs text-ink/50">
          Describe what is in each photo, for search engines and for anyone using a screen
          reader. One per photo — not one for all of them.
        </p>

        {images.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line/30 bg-paper-2 px-3 py-4 text-center text-xs text-ink/40">
            Add photos above and they will appear here, each with its own box.
          </p>
        ) : (
          <ul className="grid gap-2">
            {images.map((url, i) => (
              <li
                key={`${url}-${i}`}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-line/20 bg-white p-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt=""
                  className="h-12 w-16 shrink-0 rounded-lg bg-paper-2 object-cover"
                />
                <input
                  name={`imageAlt-${i}`}
                  type="text"
                  value={alts[i] ?? ""}
                  onChange={(e) =>
                    setAlts((current) => {
                      const next = [...current];
                      // The array can be shorter than the photo list — a photo
                      // added after the last save has no entry yet.
                      while (next.length <= i) next.push("");
                      next[i] = e.target.value;
                      return next;
                    })
                  }
                  placeholder={resolveImageAlt({ imageAlts: [] }, i, fallbacks.alt(i))}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-line/25 bg-white px-3 text-sm
                             focus:border-ink focus:outline-none"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

export const seoInputClass =
  "h-11 w-full rounded-xl border border-line/25 bg-white px-3 text-sm " +
  "focus:border-ink focus:outline-none";

/* ── Character counter ────────────────────────────────────────────── */

const TONE_CLASS: Record<CounterTone, string> = {
  good: "text-green-700",
  warn: "text-amber-700",
  over: "text-red-700",
};

export function Counter({
  value,
  limit,
  fallbackNote,
}: {
  value: string;
  limit: { good: number; max: number };
  fallbackNote: string;
}) {
  // An empty field is not "0 characters, and green" — it is the default, whose
  // length is not this field's to report.
  if (!value.trim()) {
    return <span className="mt-1.5 block text-xs text-ink/40">{fallbackNote}</span>;
  }

  const length = value.trim().length;
  const tone = counterTone(length, limit);

  return (
    <span className={`mt-1.5 block text-xs font-semibold tabular-nums ${TONE_CLASS[tone]}`}>
      {length} / {limit.max} characters
      {tone === "over" && " — Google will cut this off"}
    </span>
  );
}

/* ── Google preview ───────────────────────────────────────────────── */

/**
 * A mock search result. Deliberately not pixel-exact to Google's own styling —
 * it is a sanity check on length and wording, and pretending to be more precise
 * than it is would be its own kind of lie.
 */
export function GooglePreview({
  title,
  url,
  description,
  usingDefaults,
}: {
  title: string;
  url: string;
  description: string;
  usingDefaults: { title: boolean; description: boolean };
}) {
  return (
    <div className="rounded-xl border border-line/20 bg-paper-2 p-4">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
        Google preview
      </p>

      <div className="rounded-lg bg-white p-3">
        <p className="truncate text-xs text-[#4d5156]">{breadcrumbUrl(url)}</p>
        <p
          className={`mt-0.5 text-lg leading-snug ${
            usingDefaults.title ? "text-[#1a0dab]/50" : "text-[#1a0dab]"
          }`}
        >
          {truncateForPreview(title, 60) || "Your page title"}
        </p>
        <p
          className={`mt-1 text-sm leading-relaxed ${
            usingDefaults.description ? "text-[#4d5156]/50" : "text-[#4d5156]"
          }`}
        >
          {truncateForPreview(description, 160) ||
            "Write a description and it will show here, the way Google shows it."}
        </p>
      </div>

      {(usingDefaults.title || usingDefaults.description) && (
        <p className="mt-2 text-[11px] text-ink/45">
          Greyed text is the automatic default. Fill the field in to override it.
        </p>
      )}
    </div>
  );
}

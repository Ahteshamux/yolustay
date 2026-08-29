"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { savePageSeoAction } from "@/app/admin/actions";
import type { SitePage } from "@/data/pages";
import type { PageSeoRow } from "@/db/schema";
import {
  SEO_LIMITS,
  resolveSeoDescription,
  resolveTitleText,
  truncateForPreview,
} from "@/lib/seo";
import { Card, Field } from "./Fields";
import { Counter, GooglePreview, seoInputClass } from "./SeoCard";

/**
 * The SEO form for one of the fixed pages.
 *
 * Deliberately shorter than the listing panel. There is no web address,
 * because /contact cannot be renamed from a form — that is a routing change,
 * and offering the field would be a lie. There is no H1 or alt text either:
 * those live in each page's own copy, which is a code edit, not a field.
 *
 * What is left is what actually changes between one month and the next — the
 * words Google shows.
 */
export default function PageSeoForm({
  page,
  row,
}: {
  page: SitePage;
  row?: PageSeoRow;
}) {
  const action = savePageSeoAction.bind(null, page.key);
  const [state, formAction] = useActionState(action, null);

  const [title, setTitle] = useState(row?.seoTitle ?? "");
  const [description, setDescription] = useState(row?.seoDescription ?? "");

  // The same branch pageMetadata() takes on the server: a title written here
  // is absolute, and so is a default that already ends in the brand name.
  const previewTitle = page.absoluteTitle
    ? title.trim() || page.title
    : resolveTitleText({ seoTitle: title }, page.title);
  const previewDescription = resolveSeoDescription(
    { seoDescription: description },
    page.description,
  );

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1.6fr_minmax(260px,1fr)] lg:items-start">
      <div className="grid min-w-0 gap-5">
        <Card title="SEO" description={`How ${page.path} looks in Google.`}>
          <GooglePreview
            title={previewTitle}
            url={page.path}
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
              defaultValue={row?.seoFocusKeyword ?? ""}
              placeholder="serviced apartments lahore"
              className={seoInputClass}
            />
          </Field>

          <Field label="SEO title" hint="The blue link in Google. Aim for under 60 characters.">
            <input
              name="seoTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={truncateForPreview(page.title, 60)}
              className={seoInputClass}
            />
            <Counter
              value={title}
              limit={SEO_LIMITS.title}
              fallbackNote="Using the default title"
            />
          </Field>

          <Field
            label="Meta description"
            hint="The grey text under the link. Aim for 150–160 characters."
          >
            <textarea
              name="seoDescription"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={truncateForPreview(page.description, 160)}
              className="w-full rounded-xl border border-line/25 bg-white p-3 text-sm leading-relaxed
                         focus:border-ink focus:outline-none"
            />
            <Counter
              value={description}
              limit={SEO_LIMITS.description}
              fallbackNote="Using the default description"
            />
          </Field>
        </Card>
      </div>

      <div className="grid min-w-0 gap-5 lg:sticky lg:top-6">
        <Card title="The page">
          <p className="text-sm text-ink/65">{page.note}</p>
          <Link
            href={page.path}
            target="_blank"
            className="text-sm font-semibold underline underline-offset-4 hover:text-ink/70"
          >
            View {page.path} ↗
          </Link>
          <p className="text-xs text-ink/45">
            Leave a field empty and the page keeps the wording written into the site. Clearing a
            field you filled in earlier puts that default back.
          </p>
        </Card>

        {state?.error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {state.error}
          </p>
        )}

        <div className="flex gap-3">
          <SubmitButton />
          <Link href="/admin/pages" className="btn-outline">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-brand flex-1 !py-3.5 disabled:opacity-60">
      {pending ? "Saving…" : "Save changes"}
    </button>
  );
}

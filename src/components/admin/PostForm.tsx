"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { savePostAction } from "@/app/admin/actions";
import type { PostRow } from "@/db/schema";
import { postDefaults } from "@/lib/seo";
import { Area, Card, Field, Select, Text } from "./Fields";
import BlogImages from "./BlogImages";
import SeoCard from "./SeoCard";

export default function PostForm({ post }: { post?: PostRow }) {
  const action = savePostAction.bind(null, post?.id ?? null);
  const [state, formAction] = useActionState(action, null);

  // Held here so the SEO panel below previews what is typed. See ApartmentForm.
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [coverImage, setCoverImage] = useState(post?.coverImage ?? "");

  // Controlled so an uploaded image can be dropped in at the cursor.
  const [body, setBody] = useState(post?.body ?? "");
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  /** Inserts markup where the cursor is, or at the end if the box isn't focused. */
  function insertIntoBody(html: string) {
    const field = bodyRef.current;
    const at = field ? field.selectionStart : body.length;
    const next = body.slice(0, at) + html + body.slice(at);
    setBody(next);

    // Put the caret after what was just inserted, so a second insert doesn't
    // land back at the top of the post.
    requestAnimationFrame(() => {
      if (!field) return;
      field.focus();
      const to = at + html.length;
      field.setSelectionRange(to, to);
    });
  }

  const defaults = postDefaults({ title, excerpt });

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1.7fr_minmax(280px,1fr)] lg:items-start">
      <div className="grid min-w-0 gap-5">
        <Card title="The post">
          <Field label="Title">
            <input
              name="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-11 w-full rounded-xl border border-line/25 bg-white px-3 text-sm
                         focus:border-ink focus:outline-none"
            />
          </Field>

          {/* The web address lives in the SEO card below. */}

          <Field label="Excerpt" hint="The card summary, and the description Google shows.">
            <textarea
              name="excerpt"
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full rounded-xl border border-line/25 bg-white p-3 text-sm leading-relaxed
                         focus:border-ink focus:outline-none"
            />
          </Field>

          <Field
            label="Body"
            hint="Simple HTML: <h2>, <h3>, <p>, <ul><li>, <blockquote>, <a href>."
          >
            <textarea
              ref={bodyRef}
              name="body"
              rows={22}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={"<p>Open with the specific problem…</p>\n\n<h2>A section heading</h2>\n<p>…</p>"}
              className="w-full rounded-xl border border-line/25 bg-white p-3 font-mono text-[13px]
                         leading-relaxed focus:border-ink focus:outline-none"
            />
          </Field>
        </Card>

        <Card
          title="Images"
          description="The cover, plus anything you want inside the post."
        >
          <BlogImages
            coverImage={coverImage}
            onCoverChange={setCoverImage}
            onInsert={insertIntoBody}
          />
        </Card>

        <SeoCard
          basePath="/blog"
          name={title}
          // A planned post is not in search yet, so its URL is free to change.
          isLive={post?.status === "published"}
          savedSlug={post?.slug ?? ""}
          images={coverImage ? [coverImage] : []}
          defaults={{
            seoFocusKeyword: post?.seoFocusKeyword ?? "",
            seoTitle: post?.seoTitle ?? "",
            seoDescription: post?.seoDescription ?? "",
            seoH1: post?.seoH1 ?? "",
            imageAlts: post?.imageAlts ?? [],
          }}
          fallbacks={defaults}
        />
      </div>

      {/* Sidebar: publishing state, then the brief to write against. */}
      <div className="grid min-w-0 gap-5">
        <Card title="Publishing">
          <Field
            label="Status"
            hint="Planned posts are invisible to visitors and to search engines. Published ones go live immediately."
          >
            <Select
              name="status"
              defaultValue={post?.status ?? "planned"}
              options={[
                { value: "planned", label: "Planned — not visible" },
                { value: "published", label: "Published — live" },
              ]}
            />
          </Field>

          {/* Keeps the original publish date when re-saving a live post. */}
          <input
            type="hidden"
            name="publishedAt"
            value={post?.publishedAt ? new Date(post.publishedAt).toISOString() : ""}
          />

          {/* Submitted for real; the picker below sets it. */}
          <input type="hidden" name="coverImage" value={coverImage} />

          {state?.error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {state.error}
            </p>
          )}

          <div className="flex gap-3">
            <SubmitButton isEdit={Boolean(post)} />
            <Link href="/admin/blog" className="btn-outline">
              Cancel
            </Link>
          </div>
        </Card>

        <Card
          title="The brief"
          description="Carried over from the editorial plan. Write against it."
        >
          <Field label="Who this is for">
            <Area name="audience" rows={2} defaultValue={post?.audience} />
          </Field>

          <Field label="Head keyword" hint="The one short term this post aims at.">
            <Text name="headKeyword" defaultValue={post?.headKeyword} />
          </Field>

          <Field label="Long-tail keywords" hint="One per line. These bring the early traffic.">
            <Area
              name="longTailKeywords"
              rows={5}
              defaultValue={(post?.longTailKeywords ?? []).join("\n")}
            />
          </Field>

          <Field label="Key points" hint="One per line. Tick them off as you write.">
            <Area name="keyPoints" rows={7} defaultValue={(post?.keyPoints ?? []).join("\n")} />
          </Field>

          <Field label="Internal links" hint="One per line, e.g. /apartments.">
            <Area
              name="internalLinks"
              rows={3}
              defaultValue={(post?.internalLinks ?? []).join("\n")}
            />
          </Field>
        </Card>

        {/* Onscreen reminder of the rules that keep posts from sounding generated. */}
        <div className="rounded-card border border-line/15 bg-white p-5 text-sm">
          <h2 className="text-base font-bold">Before publishing</h2>
          <ul className="mt-3 grid gap-2 text-ink/65">
            {[
              "Read it aloud — would you say this on WhatsApp?",
              "At least five named places, prices or times",
              "One sentence that admits a downside",
              "No: nestled, bustling, vibrant, seamless, curated",
              "Ends on something useful, not a summary",
            ].map((rule) => (
              <li key={rule} className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand ring-1 ring-ink/20" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </form>
  );
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-brand flex-1 !py-3.5 disabled:opacity-60"
    >
      {pending ? "Saving…" : isEdit ? "Save post" : "Create post"}
    </button>
  );
}

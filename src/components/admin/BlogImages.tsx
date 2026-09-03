"use client";

import { useRef, useState } from "react";

type BodyImage = { url: string; alt: string };

/**
 * Images for a blog post.
 *
 * Two different jobs, so two sections rather than one list:
 *
 * - The cover is a single image, saved to the post's `coverImage` column. It
 *   is what shows on the blog index card and as the link preview when the
 *   post is shared.
 * - Body images are uploaded here and then inserted into the post HTML at the
 *   cursor. They are not a saved field: once inserted they live inside the
 *   body, which is where the editor can see them in context.
 *
 * Both go through /api/upload, which stores the file and hands back a public
 * URL that stays valid.
 */
export default function BlogImages({
  coverImage,
  onCoverChange,
  onInsert,
}: {
  coverImage: string;
  onCoverChange: (url: string) => void;
  /** Drops HTML into the body textarea at the cursor. */
  onInsert: (html: string) => void;
}) {
  const [bodyImages, setBodyImages] = useState<BodyImage[]>([]);
  const [busy, setBusy] = useState<null | "cover" | "body">(null);
  const [error, setError] = useState<string | null>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const bodyInput = useRef<HTMLInputElement>(null);

  async function uploadOne(file: File) {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Upload failed");
    return json.url as string;
  }

  async function handleCover(files: FileList | null) {
    if (!files?.length) return;
    setBusy("cover");
    setError(null);
    try {
      onCoverChange(await uploadOne(files[0]));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
    setBusy(null);
    if (coverInput.current) coverInput.current.value = "";
  }

  async function handleBody(files: FileList | null) {
    if (!files?.length) return;
    setBusy("body");
    setError(null);
    const added: BodyImage[] = [];
    for (const file of Array.from(files)) {
      try {
        added.push({ url: await uploadOne(file), alt: "" });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      }
    }
    setBodyImages((current) => [...current, ...added]);
    setBusy(null);
    if (bodyInput.current) bodyInput.current.value = "";
  }

  function insert(image: BodyImage) {
    // A <figure> so the caption and image stay together, and the alt text is
    // written into the markup rather than left for someone to remember later.
    const alt = image.alt.replace(/"/g, "&quot;");
    onInsert(`\n<figure>\n  <img src="${image.url}" alt="${alt}" />\n</figure>\n`);
  }

  return (
    <div className="grid gap-6">
      {/* ── Cover ─────────────────────────────────────────────── */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
          Cover image
        </span>
        <p className="mb-3 text-xs text-ink/50">
          Shown on the blog list, at the top of the post, and as the preview
          image when the link is shared on WhatsApp.
        </p>

        {coverImage ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line/20 bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImage}
              alt=""
              className="h-16 w-24 shrink-0 rounded-lg bg-paper-2 object-cover"
            />
            <span className="min-w-0 flex-1 truncate text-xs text-ink/55">{coverImage}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => coverInput.current?.click()}
                className="rounded-lg border border-line/25 px-3 py-1.5 text-xs font-semibold hover:border-ink"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onCoverChange("")}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:border-red-400 hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleCover(e.dataTransfer.files);
            }}
            className="rounded-xl border border-dashed border-line/40 bg-white p-4 text-center"
          >
            <button
              type="button"
              onClick={() => coverInput.current?.click()}
              className="btn-ink !px-4 !py-2 !text-sm"
            >
              {busy === "cover" ? "Uploading…" : "Choose cover image"}
            </button>
            <p className="mt-2 text-xs text-ink/50">
              Or drop one here. Landscape works best, around 1600px wide.
            </p>
          </div>
        )}

        <input
          ref={coverInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => void handleCover(e.target.files)}
        />
      </div>

      {/* ── Body images ───────────────────────────────────────── */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
          Images inside the post
        </span>
        <p className="mb-3 text-xs text-ink/50">
          Upload, write the alt text, then press Insert to drop it into the body
          wherever the cursor is.
        </p>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void handleBody(e.dataTransfer.files);
          }}
          className="rounded-xl border border-dashed border-line/40 bg-white p-4 text-center"
        >
          <input
            ref={bodyInput}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => void handleBody(e.target.files)}
            className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-ink
                       file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
          />
          <p className="mt-2 text-xs text-ink/50">
            {busy === "body" ? "Uploading…" : "JPG, PNG, WebP or AVIF, up to 8MB each."}
          </p>
        </div>

        {bodyImages.length > 0 && (
          <ul className="mt-3 grid gap-2">
            {bodyImages.map((image, i) => (
              <li
                key={image.url}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-line/20 bg-white p-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt=""
                  className="h-12 w-16 shrink-0 rounded-lg bg-paper-2 object-cover"
                />
                <input
                  type="text"
                  value={image.alt}
                  placeholder="Describe the photo, e.g. “Gold Crest Mall entrance at night”"
                  onChange={(e) =>
                    setBodyImages((current) =>
                      current.map((img, index) =>
                        index === i ? { ...img, alt: e.target.value } : img,
                      ),
                    )
                  }
                  className="h-9 min-w-0 flex-1 rounded-lg border border-line/25 px-2.5 text-xs
                             focus:border-ink focus:outline-none"
                />
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => insert(image)}
                    className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink-3"
                  >
                    Insert
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBodyImages((current) => current.filter((_, index) => index !== i))
                    }
                    aria-label="Remove from this list"
                    className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {bodyImages.length > 0 && (
          <p className="mt-2 text-xs text-ink/45">
            Removing one here only takes it off this list. Anything already
            inserted stays in the body until you delete its markup.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";

/**
 * Drag-and-drop photo upload.
 *
 * Files go to /api/upload, which stores them and returns a public URL. The
 * URLs are kept in a hidden textarea (one per line) so the form still submits
 * as plain form data — no JSON, no client state library.
 *
 * Photos can also be typed in by hand, which keeps the old
 * /images/apartments/foo.jpg paths working.
 *
 * Pass `value` and `onChange` to hand the list to the parent instead. The SEO
 * panel needs it: it draws a thumbnail and an alt-text box per photo, and a
 * photo removed or reordered here has to take its alt text with it. Left off,
 * the component keeps its own state exactly as before.
 */
export default function ImageUploader({
  name,
  defaultValue = [],
  label = "Photos",
  value,
  onChange,
}: {
  name: string;
  defaultValue?: string[];
  label?: string;
  value?: string[];
  onChange?: (urls: string[]) => void;
}) {
  const [ownUrls, setOwnUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const controlled = value !== undefined;
  const urls = controlled ? value : ownUrls;

  const setUrls = (update: (current: string[]) => string[]) => {
    if (controlled) onChange?.(update(value));
    else setOwnUrls(update);
  };

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);

    const added: string[] = [];
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Upload failed");
        added.push(json.url);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      }
    }

    setUrls((current) => [...current, ...added]);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(index: number) {
    setUrls((current) => current.filter((_, i) => i !== index));
  }

  function move(index: number, direction: -1 | 1) {
    setUrls((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="min-w-0">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </span>

      {/* What actually gets submitted. */}
      <textarea name={name} value={urls.join("\n")} readOnly hidden />

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void upload(e.dataTransfer.files);
        }}
        className="rounded-xl border border-dashed border-line/40 bg-white p-4 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => void upload(e.target.files)}
          className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-ink
                     file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
        <p className="mt-2 text-xs text-ink/50">
          {busy ? "Uploading…" : "Drop photos here, or choose files. The first photo is the cover."}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {error}
        </p>
      )}

      {urls.length > 0 && (
        <ul className="mt-3 grid min-w-0 gap-2">
          {urls.map((url, i) => (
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
              <span
                className="min-w-0 flex-1 truncate text-xs text-ink/60"
                title={url}
              >
                {fileName(url)}
              </span>
              {i === 0 && (
                <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Cover
                </span>
              )}
              <div className="flex shrink-0 gap-1">
                <IconButton onClick={() => move(i, -1)} disabled={i === 0} label="Move up">
                  ↑
                </IconButton>
                <IconButton
                  onClick={() => move(i, 1)}
                  disabled={i === urls.length - 1}
                  label="Move down"
                >
                  ↓
                </IconButton>
                <IconButton onClick={() => remove(i)} label="Remove photo">
                  ✕
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "…/2026/c16126c7-6d13-476d.jpg" → "c16126c7-6d13-476d.jpg" */
function fileName(url: string) {
  try {
    return decodeURIComponent(url.split("?")[0].split("/").pop() || url);
  } catch {
    return url;
  }
}

function IconButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid h-7 w-7 place-items-center rounded-lg border border-line/25 text-xs
                 transition hover:border-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}

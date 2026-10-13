import Image from "next/image";
import { hasImage } from "@/data/imageManifest";

type Props = {
  src: string;
  alt: string;
  /** Text shown inside the placeholder while the real photo is missing. */
  label?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** "lazy" for photos sitting off to the side in a carousel. */
  loading?: "eager" | "lazy";
};

/**
 * Renders the real photo once the file exists in /public, and a branded
 * placeholder until it does — so the site looks finished before the
 * photography lands.
 *
 * Existence is resolved at build time from the generated image manifest,
 * so the browser never requests a file that isn't there. To swap a
 * placeholder for a real photo, drop the file at the path named in the
 * data file and restart the dev server. No code change needed.
 */
export default function SmartImage({
  src,
  alt,
  label,
  className = "",
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority,
  loading,
}: Props) {
  // Photos uploaded through the admin are absolute URLs on the storage host;
  // only local /images paths are checked against the build-time manifest.
  const isRemote = src.startsWith("http://") || src.startsWith("https://");

  if (isRemote || hasImage(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        // `priority` is deprecated in Next 16 and no longer emits
        // fetchpriority, so the hero photo (the LCP element on every listing)
        // was queued behind everything else on a slow phone.
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? "eager" : loading}
        draggable={false}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`absolute inset-0 flex items-center justify-center overflow-hidden bg-ink-2 ${className}`}
    >
      {/* diagonal brand hatch */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, var(--color-brand) 0 2px, transparent 2px 14px)",
        }}
      />
      <div className="relative flex flex-col items-center gap-2 px-4 text-center">
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7 text-brand-on-dark"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m4 17 5-5 4 4 3-3 4 4" />
        </svg>
        <span className="text-[11px] font-medium uppercase tracking-widest text-white/70">
          {label ?? "Photo coming soon"}
        </span>
      </div>
    </div>
  );
}

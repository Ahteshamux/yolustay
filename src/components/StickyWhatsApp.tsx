import { waLink } from "@/data/site";
import { WhatsAppIcon } from "./WhatsAppButton";

type Props = {
  message: string;
  /** Left-hand context, e.g. a price. Omit for a full-width button. */
  label?: string;
  sublabel?: string;
  cta?: string;
};

/**
 * Mobile-only bottom action bar. Booking happens on WhatsApp, so the
 * button stays within thumb reach on every page. Each page passes its
 * own pre-filled message.
 */
export default function StickyWhatsApp({ message, label, sublabel, cta = "Book on WhatsApp" }: Props) {
  return (
    <>
      {/* Spacer so page content is never hidden behind the bar. */}
      <div className="h-24 md:hidden" aria-hidden />

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/15 bg-white/95 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          {label && (
            <div className="min-w-0 shrink">
              <p className="truncate text-base font-bold leading-tight">{label}</p>
              {sublabel && <p className="truncate text-xs text-muted">{sublabel}</p>}
            </div>
          )}
          <a
            href={waLink(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-brand ml-auto flex-1 shrink-0 basis-0 whitespace-nowrap"
          >
            <WhatsAppIcon />
            {cta}
          </a>
        </div>
      </div>
    </>
  );
}

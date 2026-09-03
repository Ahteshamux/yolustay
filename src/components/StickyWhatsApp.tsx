import { site, waLink } from "@/data/site";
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
          {label ? (
            <>
              <div className="min-w-0 shrink">
                <p className="truncate text-base font-bold leading-tight">{label}</p>
                {sublabel && <p className="truncate text-xs text-muted">{sublabel}</p>}
              </div>
              <div className="flex items-center gap-2 ml-auto shrink-0 flex-1 justify-end">
                <a
                  href={`tel:${site.phone}`}
                  title="Call now"
                  className="btn-ink flex h-11 w-11 items-center justify-center rounded-full p-0 shrink-0"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-5 w-5">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </a>
                <a
                  href={waLink(message)}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="btn-whatsapp flex-1 max-w-[180px] whitespace-nowrap !py-2.5 !px-3 text-sm font-bold justify-center"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  {cta}
                </a>
              </div>
            </>
          ) : (
            <div className="flex w-full gap-2.5">
              <a
                href={`tel:${site.phone}`}
                className="btn-ink flex-1 flex items-center justify-center gap-2 !py-3 text-sm font-bold"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-4 w-4">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call now
              </a>
              <a
                href={waLink(message)}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="btn-whatsapp flex-1 flex items-center justify-center gap-2 !py-3 text-sm font-bold"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {cta}
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

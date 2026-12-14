import { site, waLink } from "@/data/site";
import { WhatsAppIcon } from "./WhatsAppButton";
import Icon from "./Icon";

type Props = {
  message: string;
  /** Kept for the pages that pass a price; the glass bar shows the two actions only. */
  label?: string;
  sublabel?: string;
  cta?: string;
};

/**
 * Mobile-only floating action bar, frosted glass. Booking happens on
 * WhatsApp, so it and Call stay within thumb reach on every page. Each page
 * passes its own pre-filled message.
 *
 * The blur is the only backdrop-filter on the page: one small element is
 * cheap, a page of them makes budget phones stutter while scrolling.
 */
export default function StickyWhatsApp({ message, cta = "Book on WhatsApp" }: Props) {
  return (
    <div
      className="fixed inset-x-3 z-40 md:hidden"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex gap-2 rounded-[32px] border border-white/80 bg-white/60 p-2 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl">
        <a
          href={`tel:${site.phone}`}
          className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-bold text-white transition active:scale-[0.98]"
        >
          <Icon name="call" className="h-5 w-5" />
          Call
        </a>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="flex min-h-[52px] flex-[2] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25D366] text-[15px] font-bold text-ink transition active:scale-[0.98]"
        >
          <WhatsAppIcon className="h-5 w-5" />
          {cta}
        </a>
      </div>
    </div>
  );
}

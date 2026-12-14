import { cancellationTiers } from "@/data/policies";

/** The three refund tiers. "dark" sits inside the black panel on the home page. */
export default function RefundCards({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className="grid gap-3 md:grid-cols-3 md:gap-4">
      {cancellationTiers.map((tier) => (
        <div
          key={tier.when}
          className={`rounded-3xl p-6 sm:p-7 ${dark ? "bg-white/[0.07] text-white" : "bg-white text-ink"}`}
        >
          <h3 className="text-[28px] font-normal tracking-[-0.03em]">{tier.refund}</h3>
          <p className="mt-3 text-[15px] font-semibold">{tier.when}</p>
          <p className={`mt-1 text-[15px] leading-relaxed ${dark ? "text-white/60" : "text-muted"}`}>{tier.detail}</p>
        </div>
      ))}
    </div>
  );
}

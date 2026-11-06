import { cancellationTiers } from "@/data/policies";

export default function RefundCards() {
  return (
    <div className="grid gap-3 md:grid-cols-3 md:gap-4">
      {cancellationTiers.map((tier) => (
        <div key={tier.when} className="rounded-[28px] bg-cool p-7 sm:p-8">
          <h3 className="text-3xl font-semibold tracking-tight text-ink">{tier.refund}</h3>
          <p className="mt-3 text-[15px] font-semibold text-ink">{tier.when}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/70">{tier.detail}</p>
        </div>
      ))}
    </div>
  );
}

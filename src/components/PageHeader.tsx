type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Dark hero variant for service pages. */
  dark?: boolean;
};

export default function PageHeader({ eyebrow, title, subtitle, dark = false }: Props) {
  return (
    <section className={dark ? "bg-ink text-white" : "border-b border-line/15 bg-paper-2"}>
      <div className="section py-12 sm:py-16">
        {eyebrow && (
          <p className="mb-3 inline-block rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p
            className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base ${
              dark ? "text-white/65" : "text-ink/60"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

type Props = {
  title: string;
  subtitle?: string;
  /** Dark hero variant for service pages. */
  dark?: boolean;
};

export default function PageHeader({ title, subtitle, dark = false }: Props) {
  return (
    <section className={dark ? "bg-ink text-white" : "border-b border-line/15 bg-paper-2"}>
      <div className="section py-12 sm:py-16">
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

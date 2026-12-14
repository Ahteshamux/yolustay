type Props = {
  title: string;
  subtitle?: string;
  /** Dark hero variant for service pages. */
  dark?: boolean;
};

/**
 * The top of an inner page: a large, light title straight on the off-white
 * page, like the section titles on the home and apartment pages. The dark
 * variant sits in a rounded ink panel instead of a full-width black band.
 */
export default function PageHeader({ title, subtitle, dark = false }: Props) {
  if (dark) {
    return (
      <section className="section pt-4 sm:pt-6">
        <div className="rounded-3xl bg-ink px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <h1 className="title-xl max-w-3xl !text-white">{title}</h1>
          {subtitle && (
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/65 sm:text-[17px]">{subtitle}</p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="section pb-2 pt-8 sm:pb-4 sm:pt-14">
      <h1 className="title-xl max-w-4xl">{title}</h1>
      {subtitle && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-[17px]">{subtitle}</p>}
    </section>
  );
}

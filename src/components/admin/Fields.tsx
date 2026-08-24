/** Shared form controls for the admin. Plain server components — no state. */

const inputClass =
  "h-11 w-full rounded-xl border border-line/25 bg-white px-3 text-sm " +
  "focus:border-ink focus:outline-none disabled:bg-paper-2";

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-ink/50">{hint}</span>}
    </label>
  );
}

export function Text({
  name,
  defaultValue,
  placeholder,
  required,
  type = "text",
}: {
  name: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <input
      name={name}
      type={type}
      defaultValue={defaultValue ?? ""}
      placeholder={placeholder}
      required={required}
      className={inputClass}
    />
  );
}

export function Num({
  name,
  defaultValue,
  min = 0,
  step = 1,
}: {
  name: string;
  defaultValue?: number | null;
  min?: number;
  step?: number;
}) {
  return (
    <input
      name={name}
      type="number"
      inputMode="numeric"
      min={min}
      step={step}
      defaultValue={defaultValue ?? 0}
      className={`${inputClass} tabular-nums`}
    />
  );
}

export function Area({
  name,
  defaultValue,
  rows = 4,
  placeholder,
  className = "",
}: {
  name: string;
  defaultValue?: string | null;
  rows?: number;
  placeholder?: string;
  className?: string;
}) {
  return (
    <textarea
      name={name}
      rows={rows}
      defaultValue={defaultValue ?? ""}
      placeholder={placeholder}
      className={`w-full rounded-xl border border-line/25 bg-white p-3 text-sm leading-relaxed
                  focus:border-ink focus:outline-none ${className}`}
    />
  );
}

export function Select({
  name,
  defaultValue,
  options,
}: {
  name: string;
  defaultValue?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <select name={name} defaultValue={defaultValue} className={inputClass}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({
  name,
  defaultChecked,
  label,
  hint,
}: {
  name: string;
  defaultChecked?: boolean;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line/25 bg-white p-4">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 shrink-0 accent-ink"
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-ink/50">{hint}</span>}
      </span>
    </label>
  );
}

export function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-line/15 bg-white p-5 sm:p-6">
      <h2 className="text-base font-bold">{title}</h2>
      {description && <p className="mt-1 text-sm text-ink/55">{description}</p>}
      <div className="mt-5 grid min-w-0 gap-4 [&>*]:min-w-0">{children}</div>
    </section>
  );
}

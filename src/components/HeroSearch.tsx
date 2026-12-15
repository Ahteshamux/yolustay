"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import type { BuildingRow } from "@/db/schema";
import { AREAS, type AreaKey } from "@/lib/areas";
import Icon, { type IconName } from "./Icon";

/**
 * The frosted search bar on the hero photo (desktop).
 *
 * Same flow as the app: Where, then When, then Who. One click on a field
 * opens its own popup right under it, and each step moves on by itself once
 * it has an answer. The popups are drawn by the page, not the browser, so
 * they open in the right place and look like the rest of the site.
 */

type Step = "where" | "when" | "who" | null;

/** The order the owner set in Figma. Buildings not listed here follow, as they come. */
const BUILDING_ORDER = [
  "gold-crest",
  "park-house",
  "zameen-aurum",
  "zameen-opal",
  "defence-view-apartments-dva",
  "indigo",
  "penta-square",
];

/** What a search holds. The apartments page passes its current filters in as this. */
export type SearchValues = {
  area?: AreaKey;
  building?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
};

type SearchProps = {
  buildings: BuildingRow[];
  /** Start from an earlier search instead of empty. */
  initial?: SearchValues;
  /** Handle the search in place (the apartments page) instead of opening /apartments. */
  onSearch?: (values: SearchValues) => void;
};

/** Search state shared by the desktop bar and the phone sheet. */
function useSearch({ buildings, initial, onSearch }: SearchProps) {
  const router = useRouter();
  const [where, setWhere] = useState<{ area?: AreaKey; building?: string }>(() =>
    initial?.building ? { building: initial.building } : initial?.area ? { area: initial.area } : {},
  );
  const [checkIn, setCheckIn] = useState(initial?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial?.checkOut ?? "");
  // A guest count from an earlier search comes back as adults; the split does not change the results.
  const [adults, setAdults] = useState(initial?.guests ?? 0);
  const [children, setChildren] = useState(0);
  const guests = adults + children;

  const ordered = useMemo(() => {
    const rank = (slug: string) => {
      const i = BUILDING_ORDER.indexOf(slug);
      return i < 0 ? BUILDING_ORDER.length : i;
    };
    return [...buildings].sort((a, b) => rank(a.slug) - rank(b.slug));
  }, [buildings]);

  const whereLabel = where.building
    ? (buildings.find((b) => b.slug === where.building)?.name ?? "All of Lahore")
    : where.area
      ? AREAS[where.area].name
      : "All of Lahore";

  const go = () => {
    if (onSearch) {
      onSearch({ ...where, checkIn, checkOut, guests });
      return;
    }
    const query = new URLSearchParams();
    if (where.building) query.set("building", where.building);
    else if (where.area) query.set("area", where.area);
    if (guests > 0) query.set("guests", String(guests));
    if (checkIn) query.set("checkIn", checkIn);
    if (checkOut) query.set("checkOut", checkOut);
    const qs = query.toString();
    router.push(qs ? `/apartments?${qs}` : "/apartments");
  };

  const clearAll = () => {
    setWhere({});
    setCheckIn("");
    setCheckOut("");
    setAdults(0);
    setChildren(0);
  };

  /** First click sets check-in, the second sets check-out. Returns true once the range is complete. */
  const pickDay = (day: string) => {
    if (!checkIn || checkOut || day <= checkIn) {
      setCheckIn(day);
      setCheckOut("");
      return false;
    }
    setCheckOut(day);
    return true;
  };

  return {
    where, setWhere, whereLabel, ordered, checkIn, checkOut, setCheckIn, setCheckOut,
    adults, setAdults, children, setChildren, guests, go, clearAll, pickDay,
  };
}

export default function HeroSearch(props: SearchProps) {
  const root = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState<Step>(null);
  const search = useSearch(props);
  const { setWhere, whereLabel, checkIn, checkOut, setCheckIn, setCheckOut, adults, setAdults, children, setChildren, guests, clearAll } = search;

  // Close on a click outside, or Escape.
  useEffect(() => {
    if (!step) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setStep(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStep(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [step]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setStep(null);
    search.go();
  };

  const toggle = (next: Step) => setStep((current) => (current === next ? null : next));

  return (
    <form
      ref={root}
      action="/apartments"
      method="get"
      onSubmit={submit}
      // Declarative WebMCP: an AI agent in the visitor's browser can use this
      // form as a tool. Plain attributes, ignored by browsers without WebMCP.
      {...{
        toolname: "open_apartment_search",
        tooldescription:
          "Open the list of Yolu Stay apartments in Lahore, filtered by building and number of guests. Dates are optional and only carried to the results page; availability is confirmed on WhatsApp.",
      }}
      className="relative flex w-full max-w-[884px] items-center gap-1 rounded-3xl border border-white/70 bg-white/80 p-2.5
                 text-ink shadow-[0_16px_48px_-20px_rgba(0,0,0,0.45)] backdrop-blur-xl"
    >
      <Field
        label="Area or building"
        icon="location"
        value={whereLabel}
        active={step === "where"}
        onOpen={() => toggle("where")}
        grow
      />
      <Divider hidden={step === "where" || step === "when"} />
      <Field
        label="Dates"
        icon="calendar"
        value={rangeLabel(checkIn, checkOut) || "Add dates"}
        placeholder={!checkIn}
        active={step === "when"}
        onOpen={() => toggle("when")}
      />
      <Divider hidden={step === "when" || step === "who"} />
      <Field
        label="Guests"
        icon="user"
        value={guests ? `${guests} ${guests === 1 ? "guest" : "guests"}` : "Add guests"}
        placeholder={!guests}
        active={step === "who"}
        onOpen={() => toggle("who")}
      />

      <button
        type="submit"
        aria-label="Search apartments"
        className="ml-2 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand text-white transition
                   hover:bg-brand-dim active:scale-95
                   focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <Icon name="search" className="h-6 w-6 [&_path]:[stroke-width:2]" />
      </button>

      {step === "where" && (
        <Popup
          className="left-0 w-[460px]"
          title="Where to?"
          step="1 of 3"
          onClear={() => setWhere({})}
          clearLabel="Clear all"
          action={<NextButton onClick={() => setStep("when")}>Next</NextButton>}
        >
          <WherePicker search={search} onDone={() => setStep("when")} />
        </Popup>
      )}

      {step === "when" && (
        <Popup
          className="left-[72px] w-[740px]"
          title="When are you staying?"
          step="2 of 3"
          onClear={() => {
            setCheckIn("");
            setCheckOut("");
          }}
          clearLabel="Clear dates"
          note={nightsLabel(checkIn, checkOut)}
          action={<NextButton onClick={() => setStep("who")}>Next</NextButton>}
        >
          <Calendar
            from={checkIn}
            to={checkOut}
            onPick={(day) => {
              if (search.pickDay(day)) setStep("who");
            }}
          />
        </Popup>
      )}

      {step === "who" && (
        <Popup
          className="right-[80px] w-[400px]"
          title="Who’s coming?"
          step="3 of 3"
          onClear={clearAll}
          clearLabel="Clear all"
          action={<NextButton onClick={() => submit()}>Search</NextButton>}
        >
          <Stepper label="Adults" hint="Ages 13 or above" value={adults} onChange={setAdults} />
          <Stepper label="Children" hint="Ages 2 to 12" value={children} onChange={setChildren} />
        </Popup>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ parts */

function WherePicker({ search, onDone }: { search: ReturnType<typeof useSearch>; onDone: () => void }) {
  const { where, setWhere, ordered } = search;
  return (
    <>
      <p className="text-[13px] font-semibold text-muted">Popular in Lahore</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <Chip
          on={!where.area && !where.building}
          onClick={() => {
            setWhere({});
            onDone();
          }}
        >
          All of Lahore
        </Chip>
        {(Object.keys(AREAS) as AreaKey[]).map((key) => (
          <Chip
            key={key}
            on={where.area === key && !where.building}
            onClick={() => {
              setWhere({ area: key });
              onDone();
            }}
          >
            {AREAS[key].name}
          </Chip>
        ))}
      </div>
      <p className="mt-5 text-[13px] font-semibold text-muted">Buildings</p>
      <ul className="-mx-1.5 mt-1.5">
        {ordered.map((b) => {
          const on = where.building === b.slug;
          return (
            <li key={b.slug}>
              <button
                type="button"
                onClick={() => {
                  setWhere({ building: b.slug });
                  onDone();
                }}
                className={`flex w-full items-center gap-3 rounded-[14px] p-1.5 pr-3 text-left transition hover:bg-paper-2 ${
                  on ? "bg-paper-2" : ""
                }`}
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? "bg-white" : "bg-paper-2"}`}>
                  <Icon name="building" className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{b.name}</span>
                <span className="shrink-0 text-[13px] font-medium text-muted">{b.area}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}


function Field({
  label,
  icon,
  value,
  placeholder,
  active,
  onOpen,
  grow,
}: {
  label: string;
  icon: IconName;
  value: string;
  placeholder?: boolean;
  active: boolean;
  onOpen: () => void;
  grow?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-expanded={active}
      className={`min-w-0 rounded-[18px] px-5 py-2.5 text-left outline-none transition
                  ${grow ? "flex-[1.4]" : "flex-1"}
                  ${active ? "bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)]" : "hover:bg-white/60 focus-visible:bg-white/60"}`}
    >
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
        <Icon name={icon} className="h-3.5 w-3.5 shrink-0 text-brand" />
        {label}
      </span>
      <span className={`mt-0.5 block truncate text-[15px] font-semibold ${placeholder ? "text-muted" : "text-ink"}`}>
        {value}
      </span>
    </button>
  );
}

function Divider({ hidden }: { hidden: boolean }) {
  return <span aria-hidden className={`h-8 w-px shrink-0 bg-ink/10 transition ${hidden ? "opacity-0" : ""}`} />;
}

function Popup({
  className,
  title,
  step,
  children,
  onClear,
  clearLabel,
  note,
  action,
}: {
  className: string;
  title: string;
  step: string;
  children: React.ReactNode;
  onClear: () => void;
  clearLabel: string;
  note?: string;
  action: React.ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-label={title}
      className={`animate-pop absolute top-[calc(100%+12px)] z-40 rounded-[28px] bg-white px-6 pb-5 pt-6 text-ink
                  shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25)] ${className}`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-[-0.02em]">{title}</h2>
        <span className="text-[13px] font-semibold text-muted">{step}</span>
      </div>
      <div className="mt-4">{children}</div>
      <div className="mt-4 flex items-center gap-4 border-t border-subtle pt-4">
        <button
          type="button"
          onClick={onClear}
          className="text-sm font-semibold underline underline-offset-4 hover:text-ink/70"
        >
          {clearLabel}
        </button>
        <span className="flex-1 text-right text-sm font-medium text-muted">{note}</span>
        {action}
      </div>
    </div>
  );
}

function NextButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 rounded-full bg-brand px-6 text-[15px] font-semibold text-white transition hover:bg-brand-dim active:scale-[0.97]"
    >
      {children}
    </button>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`min-h-10 rounded-full px-4 text-sm font-semibold transition ${
        on ? "bg-ink text-white" : "bg-paper-2 text-ink hover:bg-subtle"
      }`}
    >
      {children}
    </button>
  );
}

export function Stepper({
  label,
  hint,
  value,
  onChange,
  min = 0,
  max = 12,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold">{label}</p>
        <p className="text-[13px] text-muted">{hint}</p>
      </div>
      <button
        type="button"
        aria-label={`Fewer ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="grid h-10 w-10 place-items-center rounded-full bg-paper-2 transition hover:bg-subtle disabled:opacity-40 disabled:hover:bg-paper-2"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M6 12h12" />
        </svg>
      </button>
      <span className="w-6 text-center text-[17px] font-bold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label={`More ${label.toLowerCase()}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="grid h-10 w-10 place-items-center rounded-full bg-paper-2 transition hover:bg-subtle disabled:opacity-40"
      >
        <Icon name="plus" className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- calendar */

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** Local "YYYY-MM-DD", never UTC, so a late-night click does not land on the wrong day. */
function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function Calendar({
  from,
  to,
  onPick,
  months = 2,
}: {
  from: string;
  to: string;
  onPick: (day: string) => void;
  months?: 1 | 2;
}) {
  const now = new Date();
  const today = iso(now);
  const [view, setView] = useState(() => {
    const start = from ? new Date(`${from}T00:00:00`) : new Date();
    return new Date(start.getFullYear(), start.getMonth(), 1);
  });
  const [hover, setHover] = useState("");
  const canGoBack = view > new Date(now.getFullYear(), now.getMonth(), 1);
  const shift = (n: number) => setView((v) => new Date(v.getFullYear(), v.getMonth() + n, 1));
  // While picking the check-out day, the range follows the mouse.
  const end = to || (from && hover > from ? hover : "");

  return (
    <div className={months === 2 ? "grid grid-cols-2 gap-10" : ""}>
      {Array.from({ length: months }, (_, offset) => offset).map((offset) => {
        const month = new Date(view.getFullYear(), view.getMonth() + offset, 1);
        const lead = (month.getDay() + 6) % 7;
        const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        return (
          <div key={offset}>
            <div className="mb-1.5 flex items-center justify-between">
              <NavButton dir="left" hidden={offset > 0 || !canGoBack} onClick={() => shift(-1)} />
              <p className="text-base font-bold">
                {month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
              </p>
              <NavButton dir="right" hidden={offset < months - 1} onClick={() => shift(1)} />
            </div>
            <div className="grid grid-cols-7" onMouseLeave={() => setHover("")}>
              {WEEKDAYS.map((d, i) => (
                <span key={i} className="grid h-9 place-items-center text-xs font-semibold text-muted">
                  {d}
                </span>
              ))}
              {Array.from({ length: lead }, (_, i) => (
                <span key={`e${i}`} />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const day = iso(new Date(month.getFullYear(), month.getMonth(), i + 1));
                const past = day < today;
                const isEnd = day === from || day === end;
                const inRange = !!from && !!end && day > from && day < end;
                const band = !!from && !!end && from !== end;
                return (
                  <span
                    key={day}
                    className={`relative h-11 ${inRange ? "bg-brand-soft" : ""} ${
                      band && day === from ? "bg-[linear-gradient(to_right,transparent_50%,var(--color-brand-soft)_50%)]" : ""
                    } ${band && day === end ? "bg-[linear-gradient(to_left,transparent_50%,var(--color-brand-soft)_50%)]" : ""}`}
                  >
                    <button
                      type="button"
                      disabled={past}
                      onClick={() => onPick(day)}
                      onMouseEnter={() => setHover(day)}
                      aria-pressed={isEnd}
                      aria-label={new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                      className={`absolute inset-0 m-auto grid h-11 w-11 place-items-center rounded-full text-[15px] transition
                                  ${
                                    isEnd
                                      ? "bg-brand font-bold text-white"
                                      : inRange
                                        ? "font-bold text-ink"
                                        : "font-medium text-ink hover:ring-1 hover:ring-ink"
                                  }
                                  disabled:cursor-default disabled:text-ink/25 disabled:hover:ring-0`}
                    >
                      {i + 1}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function NavButton({ dir, hidden, onClick }: { dir: "left" | "right"; hidden: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "left" ? "Previous month" : "Next month"}
      tabIndex={hidden ? -1 : 0}
      className={`grid h-9 w-9 place-items-center rounded-full bg-paper-2 transition hover:bg-subtle ${hidden ? "invisible" : ""}`}
    >
      <Icon name="arrow" direction={dir} className="h-4 w-4" />
    </button>
  );
}

/* ------------------------------------------------------------------ text */

function short(day: string) {
  return new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** "19 to 21 Dec", or "30 Dec to 2 Jan" across a month. */
function rangeLabel(from: string, to: string) {
  if (!from) return "";
  if (!to) return `${short(from)}, add check-out`;
  const [d1, m1] = short(from).split(" ");
  const [d2, m2] = short(to).split(" ");
  return m1 === m2 ? `${d1} to ${d2} ${m2}` : `${short(from)} to ${short(to)}`;
}

function nightsLabel(from: string, to: string) {
  if (!from) return "Pick your check-in day";
  if (!to) return "Now pick your check-out day";
  const n = Math.round(
    (new Date(`${to}T00:00:00`).getTime() - new Date(`${from}T00:00:00`).getTime()) / 86400000,
  );
  return `${n} ${n === 1 ? "night" : "nights"} · ${rangeLabel(from, to)}`;
}

/**
 * The phone version: a frosted pill that opens the same Where, When, Who
 * flow as a full-screen sheet, the way the app does it.
 */
export function MobileSearchPill(props: SearchProps) {
  const [step, setStep] = useState<Step>(null);
  const search = useSearch(props);
  const { whereLabel, checkIn, checkOut, guests, adults, setAdults, children, setChildren } = search;
  const open = step !== null;

  // Lock the page behind the sheet, and let Escape close it.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStep(null);
    };
    document.addEventListener("keydown", onKey);
    // Widening the window to the desktop layout closes the phone sheet, which has no place there.
    const wide = window.matchMedia("(min-width: 1024px)");
    const closeWhenWide = () => {
      if (wide.matches) setStep(null);
    };
    wide.addEventListener("change", closeWhenWide);
    return () => {
      root.style.overflow = before;
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", closeWhenWide);
    };
  }, [open]);

  const datesLabel = rangeLabel(checkIn, checkOut) || "Add dates";
  const guestsLabel = guests ? `${guests} ${guests === 1 ? "guest" : "guests"}` : "Add guests";
  const pillTitle = search.where.area || search.where.building || checkIn || guests ? whereLabel : "";
  const index = step === "where" ? 1 : step === "when" ? 2 : 3;

  return (
    <>
      <button
        type="button"
        onClick={() => setStep("where")}
        className="flex w-full items-center gap-3 rounded-full border border-white/70 bg-white/80 py-2 pl-5 pr-2 text-left
                   text-ink shadow-[0_12px_32px_-16px_rgba(0,0,0,0.5)] backdrop-blur-xl active:scale-[0.99]"
      >
        <span className="min-w-0 flex-1">
          {pillTitle ? (
            <>
              <span className="block truncate text-[15px] font-bold">{pillTitle}</span>
              <span className="block truncate text-xs text-muted">
                {rangeLabel(checkIn, checkOut) || "Any dates"} · {guests ? guestsLabel : "Any guests"}
              </span>
            </>
          ) : (
            <>
              <span className="block truncate text-[15px] font-bold">Where to in Lahore?</span>
              <span className="block truncate text-xs text-muted">Any area · Any dates · Any guests</span>
            </>
          )}
        </span>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand text-white">
          <Icon name="search" className="h-5 w-5 [&_path]:[stroke-width:2]" />
        </span>
      </button>

      {/* Attached to <body>: the hero wrapper's transform would otherwise trap a fixed sheet inside the photo. */}
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Search apartments" className="animate-pop fixed inset-0 z-[80] flex flex-col bg-paper-2 text-ink">
          <div className="flex items-center justify-between px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
            <button
              type="button"
              onClick={() => setStep(null)}
              aria-label="Close search"
              className="grid h-11 w-11 place-items-center rounded-full bg-white transition active:scale-95"
            >
              <Icon name="close" className="h-5 w-5" />
            </button>
            <span className="text-[13px] font-semibold text-muted">{index} of 3</span>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto px-4 pb-6 pt-2">
            {step === "where" ? (
              <SheetCard title="Where to?">
                <WherePicker search={search} onDone={() => setStep("when")} />
              </SheetCard>
            ) : (
              <SheetRow label="Where" value={whereLabel} onClick={() => setStep("where")} />
            )}

            {step === "when" ? (
              <SheetCard title="When are you staying?">
                <Calendar
                  from={checkIn}
                  to={checkOut}
                  months={1}
                  onPick={(day) => {
                    if (search.pickDay(day)) setStep("who");
                  }}
                />
                <p className="mt-3 text-sm font-medium text-muted">{nightsLabel(checkIn, checkOut)}</p>
              </SheetCard>
            ) : (
              <SheetRow label="When" value={datesLabel} onClick={() => setStep("when")} />
            )}

            {step === "who" ? (
              <SheetCard title="Who’s coming?">
                <Stepper label="Adults" hint="Ages 13 or above" value={adults} onChange={setAdults} />
                <Stepper label="Children" hint="Ages 2 to 12" value={children} onChange={setChildren} />
              </SheetCard>
            ) : (
              <SheetRow label="Who" value={guestsLabel} onClick={() => setStep("who")} />
            )}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-ink/[0.06] bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
            <button type="button" onClick={search.clearAll} className="text-[15px] font-semibold underline underline-offset-4">
              Clear all
            </button>
            {step === "who" ? (
              <button
                type="button"
                onClick={() => {
                  setStep(null);
                  search.go();
                }}
                className="flex min-h-12 items-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white active:scale-[0.97]"
              >
                <Icon name="search" className="h-[18px] w-[18px] [&_path]:[stroke-width:2]" />
                Search
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStep(step === "where" ? "when" : "who")}
                className="min-h-12 rounded-full bg-brand px-8 text-base font-semibold text-white active:scale-[0.97]"
              >
                Next
              </button>
            )}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function SheetCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="animate-pop rounded-[28px] bg-white p-5 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.25)]">
      <h2 className="mb-4 text-[26px] font-bold leading-tight tracking-[-0.02em]">{title}</h2>
      {children}
    </section>
  );
}

function SheetRow({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[62px] w-full items-center justify-between gap-4 rounded-[20px] bg-white px-5 text-left active:scale-[0.99]"
    >
      <span className="text-[15px] text-muted">{label}</span>
      <span className="truncate text-[15px] font-semibold">{value}</span>
    </button>
  );
}

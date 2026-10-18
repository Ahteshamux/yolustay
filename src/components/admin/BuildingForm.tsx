"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveBuildingAction } from "@/app/admin/actions";
import type { BuildingRow } from "@/db/schema";
import { buildingDefaults, type LiveFigures } from "@/lib/seo";
import { Area, Card, Field, Num } from "./Fields";
import ImageUploader from "./ImageUploader";
import SeoCard from "./SeoCard";

export default function BuildingForm({
  building,
  liveFigures,
}: {
  building?: BuildingRow;
  /** Live unit count and lowest price, for {count}/{from} in the SEO preview. */
  liveFigures?: LiveFigures;
}) {
  const action = saveBuildingAction.bind(null, building?.id ?? null);
  const [state, formAction] = useActionState(action, null);

  // Held here so the SEO panel below can preview against what is typed rather
  // than what was last saved. See the note in ApartmentForm.
  const [name, setName] = useState(building?.name ?? "");
  const [area, setArea] = useState(building?.area ?? "");
  const [city, setCity] = useState(building?.city ?? "Lahore");
  const [blurb, setBlurb] = useState(building?.blurb ?? "");
  const [images, setImages] = useState<string[]>(building?.image ? [building.image] : []);

  const defaults = buildingDefaults({ name, area, city, blurb });

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1.6fr_minmax(280px,1fr)] lg:items-start">
      <div className="grid min-w-0 gap-5">
        <Card title="The basics">
          <Field label="Name" hint="Shown as the heading, e.g. “Zameen Aurum”.">
            <input
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </Field>

          {/* The web address lives in the SEO card below. */}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area" hint="e.g. Gulberg, DHA Phase 5.">
              <input
                name="area"
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Gulberg"
                className={inputClass}
              />
            </Field>
            <Field label="City">
              <input
                name="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Lahore"
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Short line" hint="One line, shown on the building card.">
            <textarea
              name="blurb"
              rows={2}
              value={blurb}
              onChange={(e) => setBlurb(e.target.value)}
              className="w-full rounded-xl border border-line/25 bg-white p-3 text-sm leading-relaxed
                         focus:border-ink focus:outline-none"
            />
          </Field>

          <Field label="About" hint="The full paragraph on the building page.">
            <Area name="about" rows={6} defaultValue={building?.about} />
          </Field>
        </Card>

        <Card title="Photo" description="One photo, used as the building's cover.">
          <ImageUploader name="image" value={images} onChange={setImages} label="" />
        </Card>

        <Card title="What’s nearby">
          <Field label="Nearby places" hint="One per line.">
            <Area
              name="nearby"
              rows={6}
              defaultValue={(building?.nearby ?? []).join("\n")}
              placeholder={"Main Boulevard Gulberg\nLiberty Market\nPackages Mall"}
            />
          </Field>
        </Card>

        <SeoCard
          basePath="/buildings"
          name={name}
          // A building has no draft state — saving it puts it on the site.
          isLive={Boolean(building)}
          savedSlug={building?.slug ?? ""}
          images={images}
          defaults={{
            seoFocusKeyword: building?.seoFocusKeyword ?? "",
            seoTitle: building?.seoTitle ?? "",
            seoDescription: building?.seoDescription ?? "",
            seoH1: building?.seoH1 ?? "",
            imageAlts: building?.imageAlts ?? [],
          }}
          fallbacks={defaults}
          liveFigures={liveFigures ?? { count: 0, from: 0 }}
        />
      </div>

      <div className="grid min-w-0 gap-5 lg:sticky lg:top-6">
        <Card title="Order">
          <Field label="Sort order" hint="Lower numbers appear first.">
            <Num name="sortOrder" defaultValue={building?.sortOrder ?? 0} />
          </Field>
        </Card>

        {state?.error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {state.error}
          </p>
        )}

        <div className="flex gap-3">
          <SubmitButton isEdit={Boolean(building)} />
          <Link href="/admin/buildings" className="btn-outline">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-line/25 bg-white px-3 text-sm " +
  "focus:border-ink focus:outline-none";

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-brand flex-1 !py-3.5 disabled:opacity-60">
      {pending ? "Saving…" : isEdit ? "Save changes" : "Add building"}
    </button>
  );
}

"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveApartmentAction } from "@/app/admin/actions";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { bedroomLabel } from "@/lib/format";
import { apartmentDefaults } from "@/lib/seo";
import { Area, Card, Field, Num, Text, Toggle } from "./Fields";
import ImageUploader from "./ImageUploader";
import SeoCard from "./SeoCard";

export default function ApartmentForm({
  apartment,
  buildings,
}: {
  apartment?: ApartmentRow;
  buildings: BuildingRow[];
}) {
  const action = saveApartmentAction.bind(null, apartment?.id ?? null);
  const [state, formAction] = useActionState(action, null);

  // Both are held here rather than inside their own fields because the SEO
  // panel below previews against them: the title it falls back to is built
  // from the name and the building, and it draws one alt-text box per photo.
  const [name, setName] = useState(apartment?.name ?? "");
  const [buildingSlug, setBuildingSlug] = useState(
    apartment?.buildingSlug ?? buildings[0]?.slug ?? "",
  );
  const [images, setImages] = useState<string[]>(apartment?.images ?? []);
  const [summary, setSummary] = useState(apartment?.summary ?? "");
  const [bedrooms, setBedrooms] = useState(apartment?.bedrooms ?? 0);

  const building = buildings.find((b) => b.slug === buildingSlug);

  // The same function the apartment page calls, so the greyed-out preview is
  // the string the page will actually render, not a lookalike.
  const defaults = apartmentDefaults({
    name,
    summary,
    bedroomLabel: bedroomLabel(bedrooms),
    buildingName: building?.name ?? "",
    buildingArea: building?.area ?? "",
  });

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1.6fr_minmax(280px,1fr)] lg:items-start">
      <div className="grid min-w-0 gap-5">
        <Card title="The basics">
          <Field label="Name" hint="Shown as the heading, e.g. “Duplex 2 Bed Apartment”.">
            <input
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-xl border border-line/25 bg-white px-3 text-sm
                         focus:border-ink focus:outline-none"
            />
          </Field>

          {/* The web address lives in the SEO card below, with the title and
              description it is read alongside in a search result. */}

          <Field label="Building">
            <select
              name="buildingSlug"
              value={buildingSlug}
              onChange={(e) => setBuildingSlug(e.target.value)}
              className="h-11 w-full rounded-xl border border-line/25 bg-white px-3 text-sm
                         focus:border-ink focus:outline-none"
            >
              {/* Slack drafts whose caption named no building arrive without
                  one. Showing the first building instead would look chosen. */}
              {!buildingSlug && (
                <option value="" disabled>
                  Choose a building
                </option>
              )}
              {buildings.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name} — {b.area}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Summary" hint="One line under the title, and on the card.">
            <textarea
              name="summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-line/25 bg-white p-3 text-sm leading-relaxed
                         focus:border-ink focus:outline-none"
            />
          </Field>

          <Field label="Description" hint="The full paragraph on the apartment page.">
            <Area name="description" rows={6} defaultValue={apartment?.description} />
          </Field>
        </Card>

        <Card title="Size and capacity">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Bedrooms" hint="0 = studio">
              <input
                name="bedrooms"
                type="number"
                inputMode="numeric"
                min={0}
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value) || 0)}
                className="h-11 w-full rounded-xl border border-line/25 bg-white px-3 text-sm tabular-nums
                           focus:border-ink focus:outline-none"
              />
            </Field>
            <Field label="Bathrooms">
              <Num name="bathrooms" defaultValue={apartment?.bathrooms ?? 1} />
            </Field>
            <Field label="Sleeps">
              <Num name="guests" defaultValue={apartment?.guests ?? 2} min={1} />
            </Field>
            <Field label="Area (sq ft)">
              <Num name="area" defaultValue={apartment?.area} />
            </Field>
          </div>
        </Card>

        <Card title="Price" description="Per night. Both figures show on the site.">
          <div className="grid grid-cols-2 gap-4">
            <Field label="PKR per night">
              <Num name="pricePkr" defaultValue={apartment?.pricePkr} />
            </Field>
            <Field label="USD per night">
              <Num name="priceUsd" defaultValue={apartment?.priceUsd} />
            </Field>
          </div>
        </Card>

        <Card title="Photos" description="The first photo is used as the cover everywhere.">
          <ImageUploader name="images" value={images} onChange={setImages} label="" />
        </Card>

        <Card title="What's included">
          <Field label="Amenities" hint="One per line.">
            <Area
              name="amenities"
              rows={8}
              defaultValue={(apartment?.amenities ?? []).join("\n")}
              placeholder={"High-speed Wi-Fi\nSmart TV with Netflix\nAir conditioning"}
            />
          </Field>
        </Card>

        <SeoCard
          basePath="/apartments"
          name={name}
          isLive={Boolean(apartment?.published)}
          savedSlug={apartment?.slug ?? ""}
          images={images}
          defaults={{
            seoFocusKeyword: apartment?.seoFocusKeyword ?? "",
            seoTitle: apartment?.seoTitle ?? "",
            seoDescription: apartment?.seoDescription ?? "",
            seoH1: apartment?.seoH1 ?? "",
            imageAlts: apartment?.imageAlts ?? [],
          }}
          fallbacks={defaults}
        />
      </div>

      {/* Sidebar */}
      <div className="grid min-w-0 gap-5 lg:sticky lg:top-6">
        <Card title="Visibility">
          <Toggle
            name="published"
            label="Published"
            hint="Unpublish to hide it from the site without deleting it."
            defaultChecked={apartment?.published ?? true}
          />
          <Toggle
            name="featured"
            label="Show on home page"
            hint="Featured apartments appear in the home page grid."
            defaultChecked={apartment?.featured ?? false}
          />
          <Field label="Badge" hint="Optional red ribbon, e.g. “Most booked”.">
            <Text name="badge" defaultValue={apartment?.badge} placeholder="Most booked" />
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            <Num name="sortOrder" defaultValue={apartment?.sortOrder ?? 0} />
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

        <div className="grid gap-3">
          <SubmitButton isEdit={Boolean(apartment)} />

          {/*
            Enough to save a listing with only a name and a building, so the
            copy can be written afterwards rather than in one sitting. It
            ignores the Published toggle on purpose: a draft is never live.
          */}
          <DraftButton />

          <Link href="/admin/apartments" className="btn-outline text-center">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-brand w-full !py-3.5 disabled:opacity-60">
      {pending ? "Saving…" : isEdit ? "Save changes" : "Add apartment"}
    </button>
  );
}

function DraftButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name="intent"
      value="draft"
      disabled={pending}
      className="btn-outline w-full !py-3.5 disabled:opacity-60"
    >
      {pending ? "Saving…" : "Save as draft"}
    </button>
  );
}

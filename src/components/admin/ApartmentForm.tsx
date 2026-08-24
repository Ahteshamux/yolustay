"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveApartmentAction } from "@/app/admin/actions";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { Area, Card, Field, Num, Select, Text, Toggle } from "./Fields";
import ImageUploader from "./ImageUploader";

export default function ApartmentForm({
  apartment,
  buildings,
}: {
  apartment?: ApartmentRow;
  buildings: BuildingRow[];
}) {
  const action = saveApartmentAction.bind(null, apartment?.id ?? null);
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1.6fr_minmax(280px,1fr)] lg:items-start">
      <div className="grid min-w-0 gap-5">
        <Card title="The basics">
          <Field label="Name" hint="Shown as the heading, e.g. “Duplex 2 Bed Apartment”.">
            <Text name="name" defaultValue={apartment?.name} required />
          </Field>

          <Field
            label="Web address"
            hint={
              apartment
                ? "Changing this breaks any existing links to the apartment."
                : "Leave empty and it is made from the name."
            }
          >
            <Text
              name="slug"
              defaultValue={apartment?.slug}
              placeholder="penta-duplex-2-bed"
            />
          </Field>

          <Field label="Building">
            <Select
              name="buildingSlug"
              defaultValue={apartment?.buildingSlug ?? buildings[0]?.slug}
              options={buildings.map((b) => ({
                value: b.slug,
                label: `${b.name} — ${b.area}`,
              }))}
            />
          </Field>

          <Field label="Summary" hint="One line under the title, and on the card.">
            <Area name="summary" rows={2} defaultValue={apartment?.summary} />
          </Field>

          <Field label="Description" hint="The full paragraph on the apartment page.">
            <Area name="description" rows={6} defaultValue={apartment?.description} />
          </Field>
        </Card>

        <Card title="Size and capacity">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Bedrooms" hint="0 = studio">
              <Num name="bedrooms" defaultValue={apartment?.bedrooms} />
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
          <ImageUploader name="images" defaultValue={apartment?.images ?? []} label="" />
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
          <Field label="Badge" hint="Optional yellow ribbon, e.g. “Most booked”.">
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

        <div className="flex gap-3">
          <SubmitButton isEdit={Boolean(apartment)} />
          <Link href="/admin/apartments" className="btn-outline">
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
    <button type="submit" disabled={pending} className="btn-brand flex-1 !py-3.5 disabled:opacity-60">
      {pending ? "Saving…" : isEdit ? "Save changes" : "Add apartment"}
    </button>
  );
}

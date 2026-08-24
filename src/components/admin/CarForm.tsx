"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveCarAction } from "@/app/admin/actions";
import type { CarRow } from "@/db/schema";
import { Card, Field, Num, Select, Text, Toggle } from "./Fields";
import ImageUploader from "./ImageUploader";

export default function CarForm({ car }: { car?: CarRow }) {
  const action = saveCarAction.bind(null, car?.id ?? null);
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1.6fr_minmax(280px,1fr)] lg:items-start">
      <div className="grid min-w-0 gap-5">
        <Card title="The car">
          <Field label="Name" hint="Shown on the card, e.g. “Toyota Prado”.">
            <Text name="name" defaultValue={car?.name} required />
          </Field>

          <Field
            label="Web address"
            hint={car ? "Used internally." : "Leave empty and it is made from the name."}
          >
            <Text name="slug" defaultValue={car?.slug} placeholder="toyota-prado" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" hint="Drives the filter on the page.">
              <Select
                name="category"
                defaultValue={car?.category ?? "Sedan"}
                options={[
                  { value: "Sedan", label: "Sedan" },
                  { value: "SUV", label: "SUV" },
                  { value: "Van", label: "Van" },
                  { value: "Luxury", label: "Luxury" },
                ]}
              />
            </Field>
            <Field label="Model years" hint="Free text, e.g. “2022 / 2025”.">
              <Text name="modelYears" defaultValue={car?.modelYears} placeholder="2022 / 2025" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="PKR per day">
              <Num name="pricePkr" defaultValue={car?.pricePkr} />
            </Field>
            <Field label="USD per day">
              <Num name="priceUsd" defaultValue={car?.priceUsd} />
            </Field>
            <Field label="Seats">
              <Num name="seats" defaultValue={car?.seats ?? 4} min={1} />
            </Field>
          </div>
        </Card>

        <Card title="Photo" description="One photo, used on the card.">
          <ImageUploader name="image" defaultValue={car?.image ? [car.image] : []} label="" />
        </Card>
      </div>

      <div className="grid min-w-0 gap-5 lg:sticky lg:top-6">
        <Card title="Visibility">
          <Toggle
            name="published"
            label="Published"
            hint="Unpublish to hide it without deleting it."
            defaultChecked={car?.published ?? true}
          />
          <Toggle
            name="withDriver"
            label="Includes a driver"
            hint="Shown as “with driver” on the card."
            defaultChecked={car?.withDriver ?? true}
          />
          <Field label="Sort order" hint="Lower numbers appear first.">
            <Num name="sortOrder" defaultValue={car?.sortOrder ?? 0} />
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
          <SubmitButton isEdit={Boolean(car)} />
          <Link href="/admin/cars" className="btn-outline">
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
      {pending ? "Saving…" : isEdit ? "Save changes" : "Add car"}
    </button>
  );
}

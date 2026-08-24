"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveBuildingAction } from "@/app/admin/actions";
import type { BuildingRow } from "@/db/schema";
import { Area, Card, Field, Num, Text } from "./Fields";
import ImageUploader from "./ImageUploader";

export default function BuildingForm({ building }: { building?: BuildingRow }) {
  const action = saveBuildingAction.bind(null, building?.id ?? null);
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1.6fr_minmax(280px,1fr)] lg:items-start">
      <div className="grid min-w-0 gap-5">
        <Card title="The basics">
          <Field label="Name" hint="Shown as the heading, e.g. “Zameen Aurum”.">
            <Text name="name" defaultValue={building?.name} required />
          </Field>

          <Field
            label="Web address"
            hint={
              building
                ? "Changing this breaks existing links, and unlinks any apartments in this building."
                : "Leave empty and it is made from the name."
            }
          >
            <Text name="slug" defaultValue={building?.slug} placeholder="zameen-aurum" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area" hint="e.g. Gulberg, DHA Phase 5.">
              <Text name="area" defaultValue={building?.area} placeholder="Gulberg" />
            </Field>
            <Field label="City">
              <Text name="city" defaultValue={building?.city ?? "Lahore"} placeholder="Lahore" />
            </Field>
          </div>

          <Field label="Short line" hint="One line, shown on the building card.">
            <Area name="blurb" rows={2} defaultValue={building?.blurb} />
          </Field>

          <Field label="About" hint="The full paragraph on the building page.">
            <Area name="about" rows={6} defaultValue={building?.about} />
          </Field>
        </Card>

        <Card title="Photo" description="One photo, used as the building's cover.">
          <ImageUploader name="image" defaultValue={building?.image ? [building.image] : []} label="" />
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

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-brand flex-1 !py-3.5 disabled:opacity-60">
      {pending ? "Saving…" : isEdit ? "Save changes" : "Add building"}
    </button>
  );
}

"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveSecurityPhotosAction } from "@/app/admin/actions";
import { Card } from "./Fields";
import ImageUploader from "./ImageUploader";

type Service = { slug: string; name: string; description: string; image: string };

/**
 * Photos only. The service names, descriptions and bullet points live in
 * src/data/security.ts — they change far less often than the photography.
 */
export default function SecurityPhotosForm({ services }: { services: Service[] }) {
  const [state, formAction] = useActionState(saveSecurityPhotosAction, null);

  return (
    <form action={formAction} className="grid max-w-2xl gap-5">
      {services.map((service) => (
        <Card key={service.slug} title={service.name} description={service.description}>
          <input type="hidden" name="slug" value={service.slug} />
          <ImageUploader
            name={`image-${service.slug}`}
            defaultValue={service.image ? [service.image] : []}
            label=""
          />
        </Card>
      ))}

      {state?.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </p>
      )}

      {state?.ok && (
        <p
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"
        >
          Photos saved. The site has been updated.
        </p>
      )}

      <div>
        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-brand !py-3.5 disabled:opacity-60">
      {pending ? "Saving…" : "Save photos"}
    </button>
  );
}

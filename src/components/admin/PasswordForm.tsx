"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { changePasswordAction } from "@/app/admin/actions";
import { Card, Field, Text } from "./Fields";

/** Changes the admin password without touching the server or a deploy. */
export default function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, null);

  return (
    <form action={formAction} key={state?.ok ? "saved" : "editing"}>
      <Card
        title="Change password"
        description="Takes effect immediately. You stay signed in on this device."
      >
        <Field label="Current password">
          <Text name="currentPassword" type="password" required />
        </Field>

        <Field label="New password" hint="At least 12 characters.">
          <Text name="newPassword" type="password" required />
        </Field>

        <Field label="Confirm new password">
          <Text name="confirmPassword" type="password" required />
        </Field>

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
            Password changed. Use it next time you sign in.
          </p>
        )}

        <SubmitButton />
      </Card>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-brand !py-3.5 disabled:opacity-60">
      {pending ? "Saving…" : "Change password"}
    </button>
  );
}

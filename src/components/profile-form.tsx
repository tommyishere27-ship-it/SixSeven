"use client";

import { useFormStatus } from "react-dom";
import { saveProfile } from "@/lib/customer-actions";

export type ProfileValues = {
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
};

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="tracked bg-[var(--color-paper)] px-8 py-3 text-xs text-[var(--color-ink)] hover:opacity-90 disabled:opacity-50"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

export default function ProfileForm({
  initial,
  email,
  redirectTo = "/account",
  submitLabel = "Save Details",
}: {
  initial?: ProfileValues | null;
  email?: string;
  redirectTo?: string;
  submitLabel?: string;
}) {
  const label = "tracked mb-2 block text-[11px] text-[var(--color-muted)]";
  const input =
    "w-full border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-paper)]";

  return (
    <form action={saveProfile} className="max-w-xl space-y-6">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {email && (
        <div>
          <label className={label}>Email (verified)</label>
          <input value={email} disabled className={`${input} opacity-60`} />
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className={label}>Full Name *</label>
          <input name="fullName" required defaultValue={initial?.fullName} className={input} />
        </div>
        <div>
          <label className={label}>Mobile Number *</label>
          <input name="phone" type="tel" required defaultValue={initial?.phone} placeholder="+94 77 123 4567" className={input} />
        </div>
      </div>

      <div>
        <label className={label}>Address Line 1 *</label>
        <input name="line1" required defaultValue={initial?.line1} className={input} />
      </div>
      <div>
        <label className={label}>Address Line 2</label>
        <input name="line2" defaultValue={initial?.line2} className={input} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className={label}>City *</label>
          <input name="city" required defaultValue={initial?.city} className={input} />
        </div>
        <div>
          <label className={label}>State / Region</label>
          <input name="region" defaultValue={initial?.region} className={input} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className={label}>Postal Code *</label>
          <input name="postalCode" required defaultValue={initial?.postalCode} className={input} />
        </div>
        <div>
          <label className={label}>Country *</label>
          <input name="country" required defaultValue={initial?.country} className={input} />
        </div>
      </div>

      <Submit label={submitLabel} />
    </form>
  );
}

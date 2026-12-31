import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/customer";
import ProfileForm from "@/components/profile-form";
import SignOutButton from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?redirectTo=/account");
  const { user, profile } = customer;

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="display text-4xl">My Account</h1>
        <SignOutButton />
      </div>
      <p className="mb-10 text-sm text-[var(--color-muted)]">
        Signed in as {user.email}
        {user.emailVerified ? " · email verified" : ""}
      </p>

      <h2 className="tracked mb-4 text-[11px] text-[var(--color-muted)]">Delivery Details</h2>
      <ProfileForm
        initial={profile}
        email={user.email ?? ""}
        redirectTo="/account"
        submitLabel="Save Details"
      />
    </div>
  );
}

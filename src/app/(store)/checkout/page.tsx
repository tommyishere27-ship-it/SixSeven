import { redirect } from "next/navigation";
import { getCustomer, profileComplete } from "@/lib/customer";
import ProfileForm from "@/components/profile-form";
import CheckoutSummary from "@/components/checkout-summary";
import TrackEvent from "@/components/track-event";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?redirectTo=/checkout");
  const { user, profile } = customer;

  if (!profileComplete(profile)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <h1 className="display mb-2 text-3xl">Delivery Details</h1>
        <p className="mb-8 text-sm text-[var(--color-muted)]">
          We&apos;ll use these to ship your order. Required before checkout.
        </p>
        <ProfileForm
          initial={profile}
          email={user.email ?? ""}
          redirectTo="/checkout"
          submitLabel="Continue to Order"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-14 sm:px-6">
      <TrackEvent name="checkout_start" />
      <h1 className="display mb-10 text-4xl">Checkout</h1>
      <CheckoutSummary profile={profile!} email={user.email ?? ""} />
    </div>
  );
}

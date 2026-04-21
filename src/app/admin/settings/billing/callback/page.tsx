/**
 * /admin/settings/billing/callback → redirect to /admin/billing
 * (Paystack callback is handled at /admin/billing?reference=xxx via BillingClient)
 */
import { redirect } from "next/navigation";

export default function BillingCallbackRedirect({
    searchParams
}: {
    searchParams: Record<string, string>
}) {
    const ref = searchParams?.reference ?? searchParams?.trxref ?? "";
    redirect(`/admin/billing${ref ? `?reference=${ref}` : ""}`);
}

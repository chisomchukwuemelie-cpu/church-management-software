/**
 * /admin/settings/billing → redirect to the canonical /admin/billing page
 * This keeps the old route alive for backward compat (nav links etc.)
 */
import { redirect } from "next/navigation";

export default function BillingSettingsRedirect() {
    redirect("/admin/billing");
}

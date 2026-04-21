import { getSubscription, getPlans, getInvoices } from "@/app/actions/billing";
import BillingClient from "./BillingClient";

export const metadata = {
    title: "Billing & Subscription | Rhema Suite",
    description: "Manage your church subscription plan and billing history.",
};

export default async function BillingPage() {
    const [subscription, plans, invoices] = await Promise.all([
        getSubscription(),
        getPlans(),
        getInvoices(),
    ]);

    return (
        <BillingClient
            subscription={subscription}
            plans={plans}
            invoices={invoices}
        />
    );
}

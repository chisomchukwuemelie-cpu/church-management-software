"use client";

import { useRouter } from "next/navigation";

export default function PaymentCallbackPage() {
    const router = useRouter();
    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold">Payment Verification</h1>
            <p>Module temporarily disabled.</p>
            <button onClick={() => router.push("/admin/settings/billing")}>Back</button>
        </div>
    );
}

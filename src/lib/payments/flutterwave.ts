
let _flw: any = null;

function getFlw() {
    if (!_flw) {
        const Flutterwave = require("flutterwave-node-v3");
        _flw = new Flutterwave(process.env.FLW_PUBLIC_KEY, process.env.FLW_SECRET_KEY);
    }
    return _flw;
}

export async function initializeFlutterwavePayment(email: string, amount: number, metadata: any) {
    const payload = {
        tx_ref: `flw_${Date.now()}_${metadata.tenantId}`,
        amount: amount,
        currency: "NGN",
        redirect_url: metadata.callbackUrl || `${process.env.NEXT_PUBLIC_APP_URL}/admin/settings/billing/callback?gateway=flutterwave`,
        meta: {
            tenantId: metadata.tenantId,
            planId: metadata.planId,
            paymentType: metadata.paymentType,
        },
        customer: {
            email: email,
            name: metadata.tenantName || "Church Admin",
        },
        customizations: {
            title: "Rhema Suite Subscription",
            description: `Payment for ${metadata.planName} plan`,
            logo: `${process.env.NEXT_PUBLIC_APP_URL || ""}/logo.png`,
        },
    };

    try {
        const response = await fetch("https://api.flutterwave.com/v3/payments", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (data.status === "success") {
            return { url: data.data.link, reference: payload.tx_ref };
        } else {
            throw new Error(data.message || "Flutterwave initialization failed");
        }
    } catch (error: any) {
        console.error("Flutterwave Init Error:", error);
        return { error: error.message };
    }
}

export async function verifyFlutterwaveTransaction(transactionId: string) {
    try {
        const flw = getFlw();
        const response = await flw.Transaction.verify({ id: transactionId });
        return {
            status: response.status === "success" && response.data.status === "successful",
            metadata: response.data.meta,
            amount: response.data.amount,
        };
    } catch (error) {
        console.error("FLW Verification Error:", error);
        return { status: false };
    }
}

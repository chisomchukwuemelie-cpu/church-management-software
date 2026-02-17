
export async function initializeTransaction(email: string, amount: number, metadata: any = {}) {
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            amount: amount * 100, // Paystack uses kobo
            metadata,
            callback_url: `${process.env.NEXTAUTH_URL}/admin/settings/subscription/callback`,
        }),
    });

    return await response.json();
}

export async function verifyTransaction(reference: string) {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
    });

    return await response.json();
}

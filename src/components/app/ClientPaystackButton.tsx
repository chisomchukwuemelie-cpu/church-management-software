"use client";

import { usePaystackPayment } from 'react-paystack';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface Props {
    amount: number;
    email: string;
    isRecurring: boolean;
    recurringInterval: string;
    onSuccess: (reference: any) => void;
    onClose: () => void;
}

export default function ClientPaystackButton({ amount, email, isRecurring, recurringInterval, onSuccess, onClose }: Props) {
    const [loading, setLoading] = useState(false);

    const config = {
        reference: (new Date()).getTime().toString(),
        email: email || "member@rhema.church",
        amount: amount * 100,
        publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
        currency: "NGN"
    };

    const initializePayment = usePaystackPayment(config);

    const handlePayment = () => {
        if (amount <= 0) return;
        setLoading(true);
        initializePayment({
            onSuccess: (ref: any) => {
                setLoading(false);
                onSuccess(ref);
            },
            onClose: () => {
                setLoading(false);
                onClose();
            }
        });
    };

    return (
        <button
            onClick={handlePayment}
            disabled={loading || amount <= 0}
            className="w-full bg-emerald-600 hover:bg-emerald-500 p-6 rounded-[2rem] font-black text-white shadow-2xl shadow-emerald-900/40 transition-all flex items-center justify-center gap-4 text-xl disabled:opacity-50"
        >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                <>
                    Confirm ₦{amount} {isRecurring ? recurringInterval.toLowerCase() : ""} gift
                    <ShieldCheck className="w-6 h-6" />
                </>
            )}
        </button>
    );
}

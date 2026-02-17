
import { getSubscription } from "@/app/actions/billing";
import { getTenantUsage } from "@/app/actions/communications";

export default async function BillingPage() {
    const [subscription, usage] = await Promise.all([
        getSubscription(),
        getTenantUsage()
    ]);

    const plan = subscription?.plan;
    const smsLimit = usage?.smsLimit || 0;
    const usedSms = usage?.usedSms || 0;
    const smsPercentRaw = (usedSms / (smsLimit || 1)) * 100;
    const smsPercent = isNaN(smsPercentRaw) ? 0 : Math.min(100, Math.round(smsPercentRaw));

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Billing & Subscription</h1>
                <p className="text-white/50">Manage your church membership and billing history.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {/* Current Plan Card */}
                <div className="md:col-span-2 bg-[#111] border border-white/10 rounded-2xl p-8">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <p className="text-white/40 text-sm font-medium uppercase tracking-wider mb-1">Your Current Plan</p>
                            <h2 className="text-4xl font-extrabold text-white">{plan?.name || 'FREE'}</h2>
                        </div>
                        <div className="px-4 py-1 bg-green-500/10 border border-green-500/20 text-green-500 rounded-full text-sm font-medium">
                            {subscription?.status || 'Active'}
                        </div>
                    </div>

                    <p className="text-white/70 mb-8 max-w-md">
                        Your church is currently on the **{plan?.name}** plan.
                        Enjoy seamless ministry management with all the essential features.
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                            <p className="text-white/40 text-xs mb-1">Next Billing Date</p>
                            <p className="text-white font-medium">
                                {subscription?.endDate ? new Date(subscription.endDate).toLocaleDateString() : 'N/A'}
                            </p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                            <p className="text-white/40 text-xs mb-1">Price</p>
                            <p className="text-white font-medium">${plan?.price?.toFixed(2) || '0.00'} / month</p>
                        </div>
                    </div>

                    <button className="bg-white text-black font-bold px-8 py-3 rounded-xl hover:bg-white/90 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                        Upgrade Plan
                    </button>
                </div>

                {/* Usage Card */}
                <div className="bg-[#111] border border-white/10 rounded-2xl p-8 flex flex-col justify-center items-center text-center">
                    <div className={`w-24 h-24 rounded-full border-4 border-white/5 flex items-center justify-center mb-6 relative`}>
                        <svg className="w-full h-full -rotate-90">
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="transparent"
                                stroke="currentColor"
                                strokeWidth="8"
                                className="text-white/5"
                            />
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="transparent"
                                stroke="currentColor"
                                strokeWidth="8"
                                strokeDasharray={251.2}
                                strokeDashoffset={251.2 - (251.2 * smsPercent) / 100}
                                className="text-blue-500 transition-all duration-1000"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl font-bold text-white">{smsPercent}%</span>
                        </div>
                    </div>
                    <h3 className="text-white font-bold mb-1">SMS Units</h3>
                    <p className="text-white/40 text-sm">Used {usedSms} of {smsLimit}</p>
                    <div className="mt-8 w-full pt-6 border-t border-white/10">
                        <button className="text-blue-400 text-sm font-semibold hover:text-blue-300 transition-colors">
                            Buy More Units
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-8 py-6 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">Payment History</h2>
                </div>
                <div className="p-8 text-center bg-white/[0.02]">
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <p className="text-white/40 italic">No payment history available yet.</p>
                </div>
            </div>
        </div>
    );
}

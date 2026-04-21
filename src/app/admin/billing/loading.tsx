/**
 * Loading skeleton for /admin/billing
 * Shows instantly while the server fetches subscription data.
 */
export default function BillingLoading() {
    return (
        <div style={{
            padding: "2rem 2rem 4rem", maxWidth: "1000px", margin: "0 auto",
            fontFamily: "inherit", animation: "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite"
        }}>
            <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>

            {/* Header skeleton */}
            <div style={{ marginBottom: "2rem" }}>
                <div style={{ height: "2rem", width: "240px", background: "rgba(255,255,255,0.07)", borderRadius: "8px", marginBottom: "0.5rem" }} />
                <div style={{ height: "1rem", width: "380px", background: "rgba(255,255,255,0.04)", borderRadius: "6px" }} />
            </div>

            {/* Tab skeleton */}
            <div style={{ height: "44px", width: "320px", background: "rgba(255,255,255,0.04)", borderRadius: "12px", marginBottom: "2rem" }} />

            {/* Plan card skeleton */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "20px", padding: "2rem", marginBottom: "1.5rem" }}>
                <div style={{ height: "1rem", width: "100px", background: "rgba(255,255,255,0.06)", borderRadius: "6px", marginBottom: "0.5rem" }} />
                <div style={{ height: "2.5rem", width: "180px", background: "rgba(255,255,255,0.08)", borderRadius: "8px", marginBottom: "1rem" }} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem" }}>
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} style={{ height: "72px", background: "rgba(255,255,255,0.04)", borderRadius: "12px" }} />
                    ))}
                </div>
            </div>

            {/* SMS gauge skeleton */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                {[1, 2].map(i => (
                    <div key={i} style={{ height: "120px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "16px" }} />
                ))}
            </div>
        </div>
    );
}

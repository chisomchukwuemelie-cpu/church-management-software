import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAllowedTenantIds } from "@/lib/hierarchy";
import { requirePermission } from "@/lib/permissions";

export const metadata = {
  title: "Assets Register — Rhema Suite",
  description: "Track all church properties, vehicles, and equipment.",
};

async function getAssets(tenantId: string) {
  const allowedIds = await getAllowedTenantIds(tenantId);
  return prisma.asset.findMany({
    where: { tenantId: { in: allowedIds } },
    include: { tenant: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

const CONDITION_STYLES: Record<string, { color: string; bg: string }> = {
  EXCELLENT: { color: "#34d399", bg: "rgba(52,211,153,0.12)" },
  GOOD:      { color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
  FAIR:      { color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  POOR:      { color: "#f87171", bg: "rgba(239,68,68,0.12)" },
  CONDEMNED: { color: "#6b7280", bg: "rgba(107,114,128,0.12)" },
};

const TYPE_ICONS: Record<string, string> = {
  PROPERTY:  "🏛️",
  VEHICLE:   "🚐",
  EQUIPMENT: "⚙️",
  OTHER:     "📦",
};

function formatCurrency(val: any) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: 0,
  }).format(Number(val));
}

export default async function AssetsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await requirePermission(session.user as any, "asset.view").catch(() => redirect("/admin"));

  const assets = await getAssets(session.user.tenantId!);

  const totalValue = assets.reduce((sum, a) => sum + Number(a.value), 0);
  const byType = assets.reduce<Record<string, number>>((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <style>{`
        .assets-page { padding: 2rem; max-width: 1200px; margin: 0 auto; font-family: 'Inter', sans-serif; }
        .assets-header { margin-bottom: 2rem; }
        .assets-header h1 { font-size: 1.75rem; font-weight: 700; color: #f1f5f9; margin: 0 0 0.25rem; }
        .assets-header p { color: #94a3b8; margin: 0; font-size: 0.9rem; }
        .assets-stats { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 2rem; }
        .stat-chip { background: rgba(15,23,42,0.7); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 1rem 1.25rem; min-width: 140px; }
        .stat-chip .sc-label { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.3rem; }
        .stat-chip .sc-value { font-size: 1.4rem; font-weight: 700; color: #f1f5f9; }
        .assets-add-btn { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1.1rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); border-radius: 8px; color: white; font-size: 0.85rem; font-weight: 600; text-decoration: none; margin-bottom: 1.5rem; }
        .assets-table-wrap { background: rgba(15,23,42,0.6); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; overflow: hidden; }
        table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
        thead th { padding: 0.875rem 1rem; text-align: left; font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid rgba(255,255,255,0.06); background: rgba(255,255,255,0.02); }
        tbody td { padding: 0.875rem 1rem; color: #cbd5e1; border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: middle; }
        tbody tr:last-child td { border-bottom: none; }
        tbody tr:hover td { background: rgba(255,255,255,0.02); }
        .condition-pill { display: inline-block; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.7rem; font-weight: 600; }
        .empty-state { text-align: center; padding: 4rem; color: #64748b; }
      `}</style>

      <div className="assets-page">
        <div className="assets-header">
          <h1>🏛️ Assets Register</h1>
          <p>Track all properties, vehicles, and equipment across your units</p>
        </div>

        <div className="assets-stats">
          <div className="stat-chip">
            <div className="sc-label">Total Assets</div>
            <div className="sc-value">{assets.length}</div>
          </div>
          <div className="stat-chip">
            <div className="sc-label">Total Value</div>
            <div className="sc-value">{formatCurrency(totalValue)}</div>
          </div>
          {Object.entries(byType).map(([type, count]) => (
            <div key={type} className="stat-chip">
              <div className="sc-label">{type_ICONS[type] ?? "📦"} {type}</div>
              <div className="sc-value">{count}</div>
            </div>
          ))}
        </div>

        <a href="/admin/assets/new" className="assets-add-btn">+ Add Asset</a>

        <div className="assets-table-wrap">
          {assets.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🏛️</div>
              <div>No assets recorded yet. Add your first asset to get started.</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Type</th>
                  <th>Condition</th>
                  <th>Value</th>
                  <th>Location</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => {
                  const cond = CONDITION_STYLES[asset.condition] ?? CONDITION_STYLES.GOOD;
                  return (
                    <tr key={asset.id}>
                      <td style={{ fontWeight: 600, color: "#f1f5f9" }}>
                        {TYPE_ICONS[asset.type] ?? "📦"} {asset.name}
                        {asset.serialNumber && (
                          <span style={{ fontSize: "0.7rem", color: "#64748b", display: "block" }}>
                            S/N: {asset.serialNumber}
                          </span>
                        )}
                      </td>
                      <td style={{ color: "#94a3b8" }}>{asset.type}</td>
                      <td>
                        <span className="condition-pill" style={{ color: cond.color, background: cond.bg }}>
                          {asset.condition}
                        </span>
                      </td>
                      <td>{formatCurrency(asset.value)}</td>
                      <td style={{ color: "#94a3b8" }}>{asset.location ?? "—"}</td>
                      <td style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{asset.tenant?.name ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

// Inline helper to bypass variable shadowing
const type_ICONS = TYPE_ICONS;

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  getMyUnitTree,
  getHierarchyDashboardStats,
  getChildUnitBreakdown,
  getPendingUnits,
} from "@/app/actions/hierarchy";
import { getRoleLabel, getUnitTypeLabel, isParentAdmin } from "@/lib/permissions";

export const metadata = {
  title: "Hierarchy Explorer — Rhema Suite",
  description: "Manage and visualise your church network hierarchy.",
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatNumber(n: number) {
  return new Intl.NumberFormat("en").format(n);
}

const UNIT_COLORS: Record<string, string> = {
  HQ:            "#f59e0b",
  REGION:        "#8b5cf6",
  DISTRICT:      "#3b82f6",
  ZONE:          "#10b981",
  LOCAL_CHURCH:  "#6366f1",
};

const UNIT_ICONS: Record<string, string> = {
  HQ:            "🏛️",
  REGION:        "🗺️",
  DISTRICT:      "🏙️",
  ZONE:          "📍",
  LOCAL_CHURCH:  "⛪",
};

const VERIFY_BADGE: Record<string, { label: string; color: string }> = {
  VERIFIED:   { label: "✅ Verified",   color: "#10b981" },
  PENDING:    { label: "⏳ Pending",    color: "#f59e0b" },
  UNVERIFIED: { label: "⚪ Unverified", color: "#6b7280" },
  SUSPENDED:  { label: "🚫 Suspended",  color: "#ef4444" },
};

// ─────────────────────────────────────────────────────────────────────────────
// TREE NODE COMPONENT (Server)
// ─────────────────────────────────────────────────────────────────────────────

type TreeNode = {
  id: string;
  name: string;
  unitType: string;
  verificationStatus: string;
  children: TreeNode[];
};

function TreeNodeCard({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  const color = UNIT_COLORS[node.unitType] ?? "#6366f1";
  const icon  = UNIT_ICONS[node.unitType] ?? "⛪";
  const badge = VERIFY_BADGE[node.verificationStatus] ?? VERIFY_BADGE.UNVERIFIED;
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div style={{ marginLeft: depth > 0 ? `${Math.min(depth * 2, 8)}rem` : "0" }}>
      <div className="hierarchy-node" style={{ borderLeftColor: color }}>
        <div className="hierarchy-node-header">
          <span className="hierarchy-node-icon">{icon}</span>
          <div className="hierarchy-node-info">
            <span className="hierarchy-node-name">{node.name}</span>
            <span className="hierarchy-node-type" style={{ color }}>
              {getUnitTypeLabel(node.unitType)}
            </span>
          </div>
          <span
            className="hierarchy-node-badge"
            style={{ color: badge.color, borderColor: badge.color }}
          >
            {badge.label}
          </span>
        </div>
      </div>

      {hasChildren && (
        <div className="hierarchy-children">
          {node.children.map((child) => (
            <TreeNodeCard key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────────────────────────────────────

export default async function HierarchyPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const unitRole = session.user.unitRole ?? "CHURCH_ADMIN";

  // Fetch data in parallel
  const [tree, stats, childBreakdown, pendingUnits] = await Promise.all([
    getMyUnitTree().catch(() => null),
    getHierarchyDashboardStats().catch(() => null),
    getChildUnitBreakdown().catch(() => []),
    getPendingUnits().catch(() => []),
  ]);

  const showAggregates = isParentAdmin(unitRole);

  return (
    <>
      <style>{`
        .hierarchy-page {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          font-family: 'Inter', sans-serif;
        }

        .hierarchy-header {
          margin-bottom: 2rem;
        }

        .hierarchy-header h1 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #f1f5f9;
          margin: 0 0 0.25rem;
        }

        .hierarchy-header p {
          color: #94a3b8;
          margin: 0;
          font-size: 0.9rem;
        }

        .role-chip {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          background: rgba(139, 92, 246, 0.15);
          border: 1px solid rgba(139, 92, 246, 0.4);
          border-radius: 9999px;
          color: #c4b5fd;
          font-size: 0.75rem;
          font-weight: 600;
          margin-top: 0.5rem;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 1rem;
          margin-bottom: 2.5rem;
        }

        .stat-card {
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 1.25rem;
          backdrop-filter: blur(8px);
        }

        .stat-card .stat-label {
          font-size: 0.75rem;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }

        .stat-card .stat-value {
          font-size: 1.6rem;
          font-weight: 700;
          color: #f1f5f9;
          line-height: 1;
        }

        .stat-card .stat-icon {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .stat-card.alert .stat-value { color: #f87171; }
        .stat-card.warn .stat-value  { color: #fbbf24; }
        .stat-card.good .stat-value  { color: #34d399; }

        /* Sections */
        .section {
          margin-bottom: 2.5rem;
        }

        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: #f1f5f9;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        /* Child Units Table */
        .unit-table-wrap {
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          overflow: hidden;
        }

        .unit-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
        }

        .unit-table th {
          padding: 0.875rem 1rem;
          text-align: left;
          font-size: 0.7rem;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          background: rgba(255,255,255,0.02);
        }

        .unit-table td {
          padding: 0.875rem 1rem;
          color: #cbd5e1;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          vertical-align: middle;
        }

        .unit-table tr:last-child td { border-bottom: none; }
        .unit-table tr:hover td { background: rgba(255,255,255,0.02); }

        .unit-type-pill {
          display: inline-block;
          padding: 0.2rem 0.6rem;
          border-radius: 9999px;
          font-size: 0.7rem;
          font-weight: 600;
          border: 1px solid;
        }

        .flag-pill {
          display: inline-block;
          padding: 0.2rem 0.6rem;
          border-radius: 9999px;
          font-size: 0.7rem;
          font-weight: 600;
        }

        .flag-pill.has-flags {
          background: rgba(239,68,68,0.15);
          color: #f87171;
        }

        .flag-pill.clear {
          background: rgba(52,211,153,0.1);
          color: #34d399;
        }

        /* Pending Verifications */
        .pending-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .pending-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(251,191,36,0.3);
          border-radius: 10px;
          padding: 1rem 1.25rem;
        }

        .pending-card-info {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .pending-card-name {
          font-weight: 600;
          color: #f1f5f9;
          font-size: 0.9rem;
        }

        .pending-card-meta {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .verify-btn {
          padding: 0.4rem 1rem;
          background: rgba(52,211,153,0.15);
          border: 1px solid rgba(52,211,153,0.4);
          border-radius: 6px;
          color: #34d399;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
        }

        .verify-btn:hover {
          background: rgba(52,211,153,0.25);
        }

        /* Tree Viewer */
        .hierarchy-node {
          border-left: 3px solid;
          padding: 0.75rem 1rem;
          margin-bottom: 0.5rem;
          background: rgba(15, 23, 42, 0.5);
          border-radius: 0 10px 10px 0;
        }

        .hierarchy-node-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .hierarchy-node-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .hierarchy-node-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
        }

        .hierarchy-node-name {
          font-weight: 600;
          color: #f1f5f9;
          font-size: 0.9rem;
        }

        .hierarchy-node-type {
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .hierarchy-node-badge {
          font-size: 0.7rem;
          padding: 0.2rem 0.5rem;
          border: 1px solid;
          border-radius: 9999px;
          flex-shrink: 0;
        }

        .hierarchy-children {
          margin-top: 0.25rem;
          padding-left: 1.5rem;
          border-left: 1px dashed rgba(255,255,255,0.1);
          margin-left: 0.75rem;
        }

        .empty-state {
          text-align: center;
          padding: 2rem;
          color: #64748b;
          font-size: 0.875rem;
        }
      `}</style>

      <div className="hierarchy-page">
        {/* ── Header ── */}
        <div className="hierarchy-header">
          <h1>🌐 Hierarchy Explorer</h1>
          <p>Manage your church network — units, verification, and accountability</p>
          <span className="role-chip">{getRoleLabel(unitRole)}</span>
        </div>

        {/* ── KPI Stats ── */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card good">
              <div className="stat-icon">👥</div>
              <div className="stat-label">Total Members</div>
              <div className="stat-value">{formatNumber(stats.totalMembers)}</div>
            </div>
            <div className="stat-card good">
              <div className="stat-icon">💰</div>
              <div className="stat-label">Month Income</div>
              <div className="stat-value">{formatCurrency(stats.monthIncome)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🙏</div>
              <div className="stat-label">Sunday Attendance</div>
              <div className="stat-value">{formatNumber(stats.sundayAttendance)}</div>
            </div>
            {showAggregates && (
              <>
                <div className="stat-card">
                  <div className="stat-icon">🏛️</div>
                  <div className="stat-label">Total Units</div>
                  <div className="stat-value">{formatNumber(stats.totalUnits)}</div>
                </div>
                <div className={`stat-card ${stats.pendingVerifications > 0 ? "warn" : ""}`}>
                  <div className="stat-icon">⏳</div>
                  <div className="stat-label">Pending Verification</div>
                  <div className="stat-value">{formatNumber(stats.pendingVerifications)}</div>
                </div>
                <div className={`stat-card ${stats.openFlags > 0 ? "alert" : "good"}`}>
                  <div className="stat-icon">🚩</div>
                  <div className="stat-label">Open Red Flags</div>
                  <div className="stat-value">{formatNumber(stats.openFlags)}</div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Pending Verifications ── */}
        {pendingUnits.length > 0 && (
          <div className="section">
            <div className="section-title">⏳ Pending Verification ({pendingUnits.length})</div>
            <div className="pending-list">
              {pendingUnits.map((unit) => {
                const icon = UNIT_ICONS[unit.unitType] ?? "⛪";
                return (
                  <div key={unit.id} className="pending-card">
                    <div className="pending-card-info">
                      <div className="pending-card-name">
                        {icon} {unit.name}
                      </div>
                      <div className="pending-card-meta">
                        {getUnitTypeLabel(unit.unitType)}
                        {unit.leaderName && ` · Leader: ${unit.leaderName}`}
                        {unit.address && ` · ${unit.address}`}
                      </div>
                    </div>
                    <a
                      href={`/admin/hierarchy/verify?unitId=${unit.id}`}
                      className="verify-btn"
                    >
                      Review &amp; Verify
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Child Unit Breakdown Table ── */}
        {showAggregates && childBreakdown.length > 0 && (
          <div className="section">
            <div className="section-title">📊 Direct Units Breakdown</div>
            <div className="unit-table-wrap">
              <table className="unit-table">
                <thead>
                  <tr>
                    <th>Unit</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Members</th>
                    <th>Month Income</th>
                    <th>Red Flags</th>
                  </tr>
                </thead>
                <tbody>
                  {childBreakdown.map((unit) => {
                    const color  = UNIT_COLORS[unit.unitType] ?? "#6366f1";
                    const badge  = VERIFY_BADGE[unit.verificationStatus] ?? VERIFY_BADGE.UNVERIFIED;
                    return (
                      <tr key={unit.id}>
                        <td style={{ fontWeight: 600, color: "#f1f5f9" }}>
                          {UNIT_ICONS[unit.unitType] ?? "⛪"} {unit.name}
                        </td>
                        <td>
                          <span
                            className="unit-type-pill"
                            style={{ color, borderColor: color, background: `${color}15` }}
                          >
                            {getUnitTypeLabel(unit.unitType)}
                          </span>
                        </td>
                        <td style={{ color: badge.color }}>{badge.label}</td>
                        <td>{formatNumber(unit.members)}</td>
                        <td>{formatCurrency(unit.monthIncome)}</td>
                        <td>
                          <span className={`flag-pill ${unit.openFlags > 0 ? "has-flags" : "clear"}`}>
                            {unit.openFlags > 0 ? `⚠️ ${unit.openFlags}` : "✅ Clear"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Unit Tree Visualiser ── */}
        {tree && (
          <div className="section">
            <div className="section-title">🌳 Unit Tree</div>
            <TreeNodeCard node={tree as any} depth={0} />
          </div>
        )}

        {!tree && (
          <div className="empty-state">
            No hierarchy data available. You may not have child units yet.
          </div>
        )}
      </div>
    </>
  );
}

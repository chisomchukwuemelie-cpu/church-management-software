import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getOpenComplianceFlags } from "@/app/actions/hierarchy";

export const metadata = {
  title: "Compliance Centre — Rhema Suite",
  description: "Monitor Red Flag alerts and compliance status across all units.",
};

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-NG", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const FLAG_TYPE_LABELS: Record<string, { label: string; icon: string }> = {
  MISSING_ATTENDANCE: { label: "Missing Attendance", icon: "👥" },
  MISSING_FINANCE:    { label: "Missing Finance Report", icon: "💰" },
  MISSING_REPORT:     { label: "Missing Service Report", icon: "📋" },
};

const STATUS_STYLES: Record<string, { label: string; color: string; bg: string }> = {
  OPEN:      { label: "Open",      color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  ESCALATED: { label: "Escalated", color: "#f87171", bg: "rgba(239,68,68,0.12)" },
  RESOLVED:  { label: "Resolved",  color: "#34d399", bg: "rgba(52,211,153,0.1)" },
};

export default async function CompliancePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const flags = await getOpenComplianceFlags().catch(() => []);

  const openCount      = flags.filter((f: { status: string }) => f.status === "OPEN").length;
  const escalatedCount = flags.filter((f: { status: string }) => f.status === "ESCALATED").length;

  return (
    <>
      <style>{`
        .compliance-page {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
          font-family: 'Inter', sans-serif;
        }

        .compliance-header {
          margin-bottom: 2rem;
        }

        .compliance-header h1 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #f1f5f9;
          margin: 0 0 0.25rem;
        }

        .compliance-header p {
          color: #94a3b8;
          margin: 0;
          font-size: 0.9rem;
        }

        .summary-bar {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .summary-chip {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1rem;
          border-radius: 10px;
          font-size: 0.875rem;
          font-weight: 600;
          border: 1px solid;
        }

        .summary-chip .chip-count {
          font-size: 1.25rem;
          font-weight: 700;
        }

        .flags-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .flag-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1.1rem 1.25rem;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(8px);
        }

        .flag-card.escalated {
          border-color: rgba(239,68,68,0.3);
        }

        .flag-card-left {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
        }

        .flag-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        .flag-info {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .flag-church {
          font-weight: 600;
          color: #f1f5f9;
          font-size: 0.9rem;
        }

        .flag-detail {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .flag-type-badge {
          font-size: 0.7rem;
          padding: 0.2rem 0.6rem;
          border-radius: 9999px;
          background: rgba(99,102,241,0.15);
          color: #a5b4fc;
          font-weight: 600;
        }

        .flag-status {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.4rem;
        }

        .status-pill {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.65rem;
          border-radius: 9999px;
        }

        .resolve-form {
          display: inline;
        }

        .resolve-btn {
          padding: 0.35rem 0.85rem;
          background: rgba(52,211,153,0.12);
          border: 1px solid rgba(52,211,153,0.3);
          border-radius: 6px;
          color: #34d399;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
        }

        .resolve-btn:hover {
          background: rgba(52,211,153,0.22);
        }

        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #64748b;
        }

        .empty-state .empty-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .empty-state h2 {
          color: #94a3b8;
          font-size: 1.1rem;
          margin-bottom: 0.5rem;
        }
      `}</style>

      <div className="compliance-page">
        {/* Header */}
        <div className="compliance-header">
          <h1>🚩 Compliance Centre</h1>
          <p>
            Tracks units that failed to submit attendance or finance reports.
            Alerts auto-escalate after 48 hours of inaction.
          </p>
        </div>

        {/* Summary Bar */}
        <div className="summary-bar">
          <div
            className="summary-chip"
            style={{ color: "#fbbf24", borderColor: "rgba(251,191,36,0.3)", background: "rgba(251,191,36,0.08)" }}
          >
            <span className="chip-count">{openCount}</span>
            Open Flags
          </div>
          <div
            className="summary-chip"
            style={{ color: "#f87171", borderColor: "rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.08)" }}
          >
            <span className="chip-count">{escalatedCount}</span>
            Escalated
          </div>
          <div
            className="summary-chip"
            style={{ color: "#94a3b8", borderColor: "rgba(148,163,184,0.2)", background: "rgba(148,163,184,0.05)" }}
          >
            <span className="chip-count">{flags.length}</span>
            Total Open
          </div>
        </div>

        {/* Main Flag List */}
        {flags.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <h2>All Clear!</h2>
            <p>No open compliance flags at this time. All units are reporting correctly.</p>
          </div>
        ) : (
          <div className="flags-list">
            {flags.map((flag: any) => {
              const typeInfo = FLAG_TYPE_LABELS[flag.type] ?? { label: flag.type, icon: "⚠️" };
              const statusStyle = STATUS_STYLES[flag.status] ?? STATUS_STYLES.OPEN;

              return (
                <div key={flag.id} className={`flag-card ${flag.status === "ESCALATED" ? "escalated" : ""}`}>
                  <div className="flag-card-left">
                    <span className="flag-icon">{typeInfo.icon}</span>
                    <div className="flag-info">
                      <div className="flag-church">
                        ⛪ {flag.tenant?.name ?? "Unknown Church"}
                      </div>
                      <div className="flag-detail">
                        Week of {formatDate(flag.weekOf)}
                        {flag.tenant?.unitType && ` · ${flag.tenant.unitType.replace("_", " ")}`}
                      </div>
                      <span className="flag-type-badge">{typeInfo.label}</span>
                    </div>
                  </div>

                  <div className="flag-status">
                    <span
                      className="status-pill"
                      style={{ color: statusStyle.color, background: statusStyle.bg }}
                    >
                      {statusStyle.label}
                    </span>
                    <form action="/api/compliance/resolve" method="POST" className="resolve-form">
                      <input type="hidden" name="flagId" value={flag.id} />
                      <button type="submit" className="resolve-btn">
                        Mark Resolved
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

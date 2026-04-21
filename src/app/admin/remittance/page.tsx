import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";
import { getApplicableRemittanceRules } from "@/lib/hierarchy";

export const metadata = {
  title: "Remittance — Rhema Suite",
  description: "Submit financial remittances to your parent unit.",
};

async function getRemittanceSummary(tenantId: string) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  // Get income by transaction type for this month
  const income = await prisma.transaction.groupBy({
    by: ["type"],
    where: {
      tenantId,
      category: "INCOME",
      status: "COMPLETED",
      date: { gte: monthStart, lte: monthEnd },
    },
    _sum: { amount: true },
  });

  // Get active remittance rules
  const rules = await getApplicableRemittanceRules(tenantId);

  // Get parent unit name
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { name: true, parentId: true, parent: { select: { name: true } } },
  });

  return { income, rules, tenant, monthStart, monthEnd };
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: 0,
  }).format(amount);
}

function formatMonth(date: Date) {
  return date.toLocaleDateString("en-NG", { month: "long", year: "numeric" });
}

export default async function RemittancePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await requirePermission(session.user as any, "finance.remit").catch(() => redirect("/admin"));

  const { income, rules, tenant, monthStart } = await getRemittanceSummary(session.user.tenantId!);

  // Calculate required remittance per type
  const remittanceBreakdown = rules.map((rule) => {
    const typeIncome = income.find((i) => i.type === rule.transactionType);
    const collected  = typeIncome?._sum?.amount ?? 0;
    const required   = (collected * rule.percentage) / 100;
    return {
      type:       rule.transactionType,
      percentage: rule.percentage,
      collected,
      required,
    };
  });

  const totalRequired = remittanceBreakdown.reduce((sum, r) => sum + r.required, 0);

  // Already remitted this month
  const alreadyRemitted = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: {
      tenantId: session.user.tenantId!,
      remittedToParent: true,
      date: { gte: monthStart },
    },
  });
  const totalRemitted = alreadyRemitted._sum.amount ?? 0;
  const outstanding   = Math.max(0, totalRequired - totalRemitted);

  return (
    <>
      <style>{`
        .remit-page { padding: 2rem; max-width: 900px; margin: 0 auto; font-family: 'Inter', sans-serif; }
        .remit-header { margin-bottom: 2rem; }
        .remit-header h1 { font-size: 1.75rem; font-weight: 700; color: #f1f5f9; margin: 0 0 0.25rem; }
        .remit-header p { color: #94a3b8; margin: 0; font-size: 0.9rem; }
        .remit-to-chip { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.35rem 0.9rem; background: rgba(99,102,241,0.12); border: 1px solid rgba(99,102,241,0.3); border-radius: 9999px; color: #a5b4fc; font-size: 0.8rem; margin-top: 0.5rem; }
        .remit-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
        .remit-card { background: rgba(15,23,42,0.7); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 1.25rem; }
        .remit-card .rc-label { font-size: 0.72rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.4rem; }
        .remit-card .rc-value { font-size: 1.5rem; font-weight: 700; color: #f1f5f9; }
        .remit-card.outstanding .rc-value { color: #f87171; }
        .remit-card.done .rc-value { color: #34d399; }
        .breakdown-section { margin-bottom: 2rem; }
        .section-label { font-size: 0.95rem; font-weight: 600; color: #f1f5f9; margin-bottom: 1rem; }
        .breakdown-table { background: rgba(15,23,42,0.6); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; overflow: hidden; width: 100%; }
        .breakdown-table table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
        .breakdown-table th { padding: 0.75rem 1rem; text-align: left; font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid rgba(255,255,255,0.06); background: rgba(255,255,255,0.02); }
        .breakdown-table td { padding: 0.875rem 1rem; color: #cbd5e1; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .breakdown-table tr:last-child td { border-bottom: none; }
        .rate-badge { display: inline-block; padding: 0.15rem 0.5rem; background: rgba(139,92,246,0.15); border-radius: 9999px; color: #c4b5fd; font-size: 0.7rem; font-weight: 600; }
        .submit-section { background: rgba(15,23,42,0.6); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 1.5rem; }
        .submit-section h3 { font-size: 1rem; font-weight: 600; color: #f1f5f9; margin: 0 0 1rem; }
        .form-row { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1rem; }
        .form-row label { font-size: 0.8rem; color: #94a3b8; }
        .form-row input, .form-row textarea { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 0.65rem 0.9rem; color: #f1f5f9; font-size: 0.875rem; width: 100%; }
        .form-row input:focus, .form-row textarea:focus { outline: none; border-color: rgba(99,102,241,0.5); }
        .submit-btn { width: 100%; padding: 0.75rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 10px; color: white; font-size: 0.95rem; font-weight: 600; cursor: pointer; }
        .no-rules { text-align: center; padding: 2rem; color: #64748b; font-size: 0.875rem; }
      `}</style>

      <div className="remit-page">
        <div className="remit-header">
          <h1>📤 Remittance</h1>
          <p>Submit your monthly financial remittance to your parent unit</p>
          {tenant?.parent && (
            <span className="remit-to-chip">
              📬 Remitting to: <strong>{tenant.parent.name}</strong>
            </span>
          )}
        </div>

        {/* Summary Cards */}
        <div className="remit-cards">
          <div className="remit-card">
            <div className="rc-label">Month</div>
            <div className="rc-value" style={{ fontSize: "1rem" }}>{formatMonth(monthStart)}</div>
          </div>
          <div className="remit-card">
            <div className="rc-label">Required</div>
            <div className="rc-value">{formatCurrency(totalRequired)}</div>
          </div>
          <div className="remit-card done">
            <div className="rc-label">Already Remitted</div>
            <div className="rc-value">{formatCurrency(totalRemitted)}</div>
          </div>
          <div className={`remit-card ${outstanding > 0 ? "outstanding" : "done"}`}>
            <div className="rc-label">Outstanding</div>
            <div className="rc-value">{formatCurrency(outstanding)}</div>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="breakdown-section">
          <div className="section-label">📊 Breakdown by Transaction Type</div>
          {remittanceBreakdown.length === 0 ? (
            <div className="no-rules">
              No remittance rules set by your parent unit yet. Contact your Zone/Region admin.
            </div>
          ) : (
            <div className="breakdown-table">
              <table>
                <thead>
                  <tr>
                    <th>Fund Type</th>
                    <th>Rate</th>
                    <th>Collected This Month</th>
                    <th>Required Remittance</th>
                  </tr>
                </thead>
                <tbody>
                  {remittanceBreakdown.map((row) => (
                    <tr key={row.type}>
                      <td style={{ fontWeight: 600, color: "#f1f5f9" }}>{row.type}</td>
                      <td><span className="rate-badge">{row.percentage}%</span></td>
                      <td>{formatCurrency(row.collected)}</td>
                      <td style={{ color: "#fbbf24", fontWeight: 600 }}>{formatCurrency(row.required)}</td>
                    </tr>
                  ))}
                  <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                    <td colSpan={3} style={{ fontWeight: 700, color: "#f1f5f9", textAlign: "right" }}>
                      Total Required
                    </td>
                    <td style={{ color: "#f87171", fontWeight: 700, fontSize: "1rem" }}>
                      {formatCurrency(totalRequired)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Submit Form */}
        {outstanding > 0 && (
          <div className="submit-section">
            <h3>💸 Submit Remittance Payment</h3>
            <form action="/api/remittance/submit" method="POST">
              <input type="hidden" name="tenantId" value={session.user.tenantId!} />
              <div className="form-row">
                <label>Amount (NGN)</label>
                <input
                  type="number"
                  name="amount"
                  defaultValue={outstanding}
                  min="0"
                  step="100"
                  required
                />
              </div>
              <div className="form-row">
                <label>Transfer Reference / Receipt Number</label>
                <input type="text" name="reference" placeholder="e.g. TRF-20240301-001" required />
              </div>
              <div className="form-row">
                <label>Notes (optional)</label>
                <textarea name="notes" rows={2} placeholder="Any notes for the receiving unit..." />
              </div>
              <button type="submit" className="submit-btn">
                Submit Remittance
              </button>
            </form>
          </div>
        )}

        {outstanding === 0 && totalRequired > 0 && (
          <div style={{ textAlign: "center", padding: "2rem", color: "#34d399", fontWeight: 600, fontSize: "1rem" }}>
            ✅ All remittances for {formatMonth(monthStart)} have been submitted. You&apos;re up to date!
          </div>
        )}
      </div>
    </>
  );
}

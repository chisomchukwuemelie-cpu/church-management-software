import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Cell Leader Dashboard — Rhema Suite",
  description: "Manage your cell group members and meetings.",
};

async function getCellLeaderData(userId: string, tenantId: string) {
  // Find the user's linked member record to get their homeCellId
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });

  const linkedMember = user?.email
    ? await prisma.member.findFirst({
        where: { email: user.email, tenantId },
        select: { id: true, homeCellId: true, firstName: true, lastName: true },
      })
    : null;

  if (!linkedMember?.homeCellId) {
    return { cell: null, members: [], recentFollowUps: [], announcements: [] };
  }

  const [cell, members, recentFollowUps, announcements] = await Promise.all([
    prisma.homeCell.findUnique({
      where: { id: linkedMember.homeCellId },
      select: { id: true, name: true, address: true },
    }),
    prisma.member.findMany({
      where: { homeCellId: linkedMember.homeCellId, status: { not: "ARCHIVED" } },
      select: {
        id: true, firstName: true, lastName: true, phone: true,
        status: true, avatar: true, attendances: {
          take: 1, orderBy: { checkInTime: "desc" },
          select: { checkInTime: true, status: true },
        },
      },
      orderBy: { firstName: "asc" },
    }),
    prisma.followUp.findMany({
      where: {
        member: { homeCellId: linkedMember.homeCellId },
        status: "PENDING",
      },
      include: { member: { select: { firstName: true, lastName: true } } },
      orderBy: { scheduledFor: "asc" },
      take: 5,
    }),
    prisma.announcement.findMany({
      where: { tenantId, scope: { in: ["GLOBAL", "LEADERS"] } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return { cell, members, recentFollowUps, announcements, linkedMember };
}

const STATUS_COLORS: Record<string, string> = {
  MEMBER:  "#34d399",
  VISITOR: "#fbbf24",
  REGULAR: "#60a5fa",
  ARCHIVED: "#6b7280",
};

export default async function CellLeaderPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Only CELL_LEADER can access this route (middleware enforces, but double-check)
  if (session.user.unitRole !== "CELL_LEADER") redirect("/admin");

  const { cell, members, recentFollowUps, announcements, linkedMember } =
    await getCellLeaderData(session.user.id!, session.user.tenantId!);

  const attendedCount = members.filter((m) => m.attendances[0]?.status === "PRESENT").length;

  return (
    <>
      <style>{`
        .cell-page { padding: 1.5rem; max-width: 900px; margin: 0 auto; font-family: 'Inter', sans-serif; }
        .cell-header { margin-bottom: 1.5rem; }
        .cell-header h1 { font-size: 1.5rem; font-weight: 700; color: #f1f5f9; margin: 0 0 0.2rem; }
        .cell-header p { color: #94a3b8; margin: 0; font-size: 0.85rem; }
        .cell-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin-bottom: 1.5rem; }
        .stat-box { background: rgba(15,23,42,0.7); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 1rem; text-align: center; }
        .stat-box .sb-num { font-size: 1.75rem; font-weight: 700; color: #f1f5f9; }
        .stat-box .sb-label { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        .section-title { font-size: 0.95rem; font-weight: 600; color: #f1f5f9; margin: 1.25rem 0 0.75rem; }
        .member-grid { display: flex; flex-direction: column; gap: 0.6rem; }
        .member-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.85rem 1rem; background: rgba(15,23,42,0.5); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; }
        .member-av { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; font-weight: 700; color: white; font-size: 0.8rem; flex-shrink: 0; }
        .member-info { flex: 1; }
        .member-name { font-weight: 600; color: #f1f5f9; font-size: 0.875rem; }
        .member-phone { font-size: 0.72rem; color: #64748b; }
        .member-status { font-size: 0.68rem; padding: 0.15rem 0.5rem; border-radius: 9999px; font-weight: 600; }
        .no-cell { text-align: center; padding: 3rem; color: #64748b; }
        .no-cell .nc-icon { font-size: 3rem; margin-bottom: 0.75rem; }
        .announcement-card { background: rgba(15,23,42,0.5); border: 1px solid rgba(99,102,241,0.2); border-radius: 10px; padding: 1rem; margin-bottom: 0.6rem; }
        .ann-title { font-weight: 600; color: #f1f5f9; font-size: 0.875rem; margin-bottom: 0.3rem; }
        .ann-body { font-size: 0.78rem; color: #94a3b8; }
        .followup-item { padding: 0.75rem 1rem; background: rgba(251,191,36,0.06); border: 1px solid rgba(251,191,36,0.2); border-radius: 10px; margin-bottom: 0.5rem; }
        .fu-name { font-weight: 600; color: #f1f5f9; font-size: 0.875rem; }
        .fu-meta { font-size: 0.72rem; color: #94a3b8; }
      `}</style>

      <div className="cell-page">
        <div className="cell-header">
          <h1>⛪ Cell Leader Dashboard</h1>
          <p>Welcome back, {linkedMember?.firstName ?? "Leader"} — manage your cell group below</p>
        </div>

        {!cell ? (
          <div className="no-cell">
            <div className="nc-icon">🏡</div>
            <div>You are not currently assigned to a cell group.</div>
            <div style={{ fontSize: "0.8rem", marginTop: "0.5rem", color: "#475569" }}>
              Please contact your church admin to be assigned a cell.
            </div>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="cell-stats">
              <div className="stat-box">
                <div className="sb-num">{members.length}</div>
                <div className="sb-label">Members</div>
              </div>
              <div className="stat-box">
                <div className="sb-num">{attendedCount}</div>
                <div className="sb-label">Last Attended</div>
              </div>
              <div className="stat-box">
                <div className="sb-num">{recentFollowUps.length}</div>
                <div className="sb-label">Pending Follow-ups</div>
              </div>
            </div>

            {/* Members */}
            <div className="section-title">👥 {cell.name} — Members</div>
            <div className="member-grid">
              {members.map((m) => {
                const initials = `${m.firstName[0]}${m.lastName[0]}`;
                const color    = STATUS_COLORS[m.status] ?? "#94a3b8";
                return (
                  <div key={m.id} className="member-row">
                    <div className="member-av">{initials}</div>
                    <div className="member-info">
                      <div className="member-name">{m.firstName} {m.lastName}</div>
                      <div className="member-phone">{m.phone ?? "No phone"}</div>
                    </div>
                    <span className="member-status" style={{ color, background: `${color}18` }}>
                      {m.status}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Follow-ups */}
            {recentFollowUps.length > 0 && (
              <>
                <div className="section-title">📞 Pending Follow-ups</div>
                {recentFollowUps.map((fu) => (
                  <div key={fu.id} className="followup-item">
                    <div className="fu-name">{fu.member.firstName} {fu.member.lastName}</div>
                    <div className="fu-meta">
                      {fu.type} — {fu.scheduledFor
                        ? new Date(fu.scheduledFor).toLocaleDateString("en-NG")
                        : "No date set"}
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Announcements */}
            {announcements.length > 0 && (
              <>
                <div className="section-title">📢 Church Announcements</div>
                {announcements.map((ann) => (
                  <div key={ann.id} className="announcement-card">
                    <div className="ann-title">{ann.title}</div>
                    <div className="ann-body">{ann.content}</div>
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}

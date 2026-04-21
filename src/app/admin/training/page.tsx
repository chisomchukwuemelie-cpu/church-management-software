import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

export const metadata = {
  title: "Training & Foundation School — Rhema Suite",
  description: "Manage training courses and track member completion.",
};

async function getTrainingData(tenantId: string) {
  const [courses, recentEnrollments] = await Promise.all([
    prisma.trainingCourse.findMany({
      where: { tenantId },
      include: {
        _count: { select: { enrollments: true } },
        enrollments: {
          where: { status: "COMPLETED" },
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.trainingEnrollment.findMany({
      where: { tenantId },
      include: {
        member: { select: { firstName: true, lastName: true, avatar: true } },
        course: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 10,
    }),
  ]);

  return { courses, recentEnrollments };
}

const STATUS_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  ENROLLED:  { color: "#60a5fa", bg: "rgba(96,165,250,0.12)",  label: "Enrolled" },
  COMPLETED: { color: "#34d399", bg: "rgba(52,211,153,0.12)",  label: "Completed" },
  DROPPED:   { color: "#f87171", bg: "rgba(239,68,68,0.12)",   label: "Dropped" },
};

export default async function TrainingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await requirePermission(session.user as any, "training.view").catch(() => redirect("/admin"));

  const { courses, recentEnrollments } = await getTrainingData(session.user.tenantId!);

  const canManage = session.user.unitRole === "CHURCH_ADMIN" || session.user.unitRole === "HQ_ADMIN";

  return (
    <>
      <style>{`
        .training-page { padding: 2rem; max-width: 1200px; margin: 0 auto; font-family: 'Inter', sans-serif; }
        .training-header { margin-bottom: 2rem; }
        .training-header h1 { font-size: 1.75rem; font-weight: 700; color: #f1f5f9; margin: 0 0 0.25rem; }
        .training-header p { color: #94a3b8; margin: 0; font-size: 0.9rem; }
        .training-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        @media (max-width: 768px) { .training-grid { grid-template-columns: 1fr; } }
        .section-title { font-size: 1rem; font-weight: 600; color: #f1f5f9; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; }
        .add-btn { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.4rem 0.9rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); border-radius: 7px; color: white; font-size: 0.8rem; font-weight: 600; text-decoration: none; margin-left: auto; }
        .course-card { background: rgba(15,23,42,0.6); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 1.25rem; margin-bottom: 0.75rem; }
        .course-card-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 0.75rem; }
        .course-name { font-weight: 600; color: #f1f5f9; font-size: 0.95rem; }
        .course-desc { font-size: 0.78rem; color: #94a3b8; margin-top: 0.2rem; }
        .course-meta { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .meta-chip { font-size: 0.72rem; padding: 0.2rem 0.55rem; border-radius: 9999px; font-weight: 600; }
        .required-chip { background: rgba(239,68,68,0.12); color: #f87171; }
        .required-chip.optional { background: rgba(100,116,139,0.12); color: #94a3b8; }
        .progress-bar-wrap { margin-top: 0.75rem; }
        .progress-label { display: flex; justify-content: space-between; font-size: 0.72rem; color: #64748b; margin-bottom: 0.3rem; }
        .progress-bar { height: 4px; background: rgba(255,255,255,0.08); border-radius: 9999px; overflow: hidden; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #6366f1, #8b5cf6); border-radius: 9999px; }
        .enrollment-list { display: flex; flex-direction: column; gap: 0.6rem; }
        .enrollment-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; background: rgba(15,23,42,0.5); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; }
        .enrollment-avatar { width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; font-weight: 700; color: white; font-size: 0.8rem; flex-shrink: 0; }
        .enrollment-info { flex: 1; }
        .enrollment-name { font-weight: 600; color: #f1f5f9; font-size: 0.85rem; }
        .enrollment-course { font-size: 0.72rem; color: #64748b; }
        .status-pill { font-size: 0.68rem; padding: 0.2rem 0.5rem; border-radius: 9999px; font-weight: 600; }
        .empty-state { text-align: center; padding: 2.5rem; color: #64748b; font-size: 0.875rem; }
      `}</style>

      <div className="training-page">
        <div className="training-header">
          <h1>📚 Training & Foundation School</h1>
          <p>Manage courses and track member discipleship progress</p>
        </div>

        <div className="training-grid">
          {/* Courses */}
          <div>
            <div className="section-title">
              🎓 Courses
              {canManage && (
                <a href="/admin/training/new" className="add-btn">+ New Course</a>
              )}
            </div>

            {courses.length === 0 ? (
              <div className="empty-state">
                No courses created yet. Add your first training course.
              </div>
            ) : (
              courses.map((course) => {
                const total     = course._count.enrollments;
                const completed = course.enrollments.length;
                const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;

                return (
                  <div key={course.id} className="course-card">
                    <div className="course-card-header">
                      <div>
                        <div className="course-name">{course.name}</div>
                        {course.description && (
                          <div className="course-desc">{course.description}</div>
                        )}
                      </div>
                    </div>
                    <div className="course-meta">
                      <span className={`meta-chip ${course.isRequired ? "required-chip" : "required-chip optional"}`}>
                        {course.isRequired ? "⚠️ Required" : "Optional"}
                      </span>
                      <span className="meta-chip" style={{ background: "rgba(99,102,241,0.12)", color: "#a5b4fc" }}>
                        {total} enrolled
                      </span>
                      {course.durationDays > 0 && (
                        <span className="meta-chip" style={{ background: "rgba(100,116,139,0.1)", color: "#94a3b8" }}>
                          {course.durationDays} days
                        </span>
                      )}
                    </div>
                    <div className="progress-bar-wrap">
                      <div className="progress-label">
                        <span>Completion</span>
                        <span>{pct}% ({completed}/{total})</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Recent Enrollments */}
          <div>
            <div className="section-title">📋 Recent Activity</div>

            {recentEnrollments.length === 0 ? (
              <div className="empty-state">No enrollments recorded yet.</div>
            ) : (
              <div className="enrollment-list">
                {recentEnrollments.map((enroll) => {
                  const initials = `${enroll.member.firstName[0]}${enroll.member.lastName[0]}`;
                  const st       = STATUS_STYLES[enroll.status] ?? STATUS_STYLES.ENROLLED;
                  return (
                    <div key={enroll.id} className="enrollment-item">
                      <div className="enrollment-avatar">{initials}</div>
                      <div className="enrollment-info">
                        <div className="enrollment-name">
                          {enroll.member.firstName} {enroll.member.lastName}
                        </div>
                        <div className="enrollment-course">{enroll.course.name}</div>
                      </div>
                      <span className="status-pill" style={{ color: st.color, background: st.bg }}>
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

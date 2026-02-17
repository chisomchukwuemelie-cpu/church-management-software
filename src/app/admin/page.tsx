"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Users, TrendingUp, UserPlus, DollarSign, ArrowUpRight, Bell, Calendar } from "lucide-react";
import Link from "next/link";
// import { StatsCard } from "@/components/StatsCard"; // Unused now
import { ChartCard } from "@/components/ChartCard";
import { BirthdayWidget } from "@/components/BirthdayWidget";
import { QuickTasksWidget } from "@/components/QuickTasksWidget";
import ChurchHealthDashboard from "@/components/admin/ChurchHealthDashboard";
import DemographicsPieChart from "@/components/admin/DemographicsPieChart";
import ActionableInsights from "@/components/admin/ActionableInsights";
import AttendanceForecast from "@/components/admin/AttendanceForecast";
import AiMinistryAssistant from "@/components/admin/AiMinistryAssistant";
import AttendanceTrendChart from "@/components/admin/AttendanceTrendChart";
import MonthlySummaryCard from "@/components/admin/MonthlySummaryCard";
import MemberHeatmap from "@/components/admin/MemberHeatmap";
import AtRiskMembersList from "@/components/admin/AtRiskMembersList";
import CommunicationsHealthWidget from "@/components/admin/dashboard/CommunicationsHealthWidget";

interface DashboardData {
  stats: {
    members: number;
    visitors: number; // or first timers
    departments: number;
    homecells: number;
  };
  chartData: { name: string; members: number; visitors: number }[];
  weeklyStats: { date: string; day: number; type: string; total: number; men: number; women: number }[];
  demographics: { men: number; women: number; children: number };
  forecast: { nextSunday: number; trend: 'up' | 'down' };
  insights: { type: 'success' | 'warning' | 'strategy'; text: string }[];
  retentionRate: number;
  user?: { email: string; tenantName?: string };
  atRiskMembers?: any[];
  mapMembers?: any[];
  healthScore?: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartView, setChartView] = useState<'monthly' | 'weekly'>('weekly'); // Default to weekly as per user interest

  useEffect(() => {
    fetch('/api/dashboard')
      // ... fetch logic remains same ...
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch data');
        return res.json();
      })
      .then(setData)
      // ...
      .catch(err => {
        console.error(err);
        setError("Failed to load dashboard data.");
      })
      .finally(() => setLoading(false));
  }, []);

  // ... loading/error states ...

  if (loading) return <div className="p-8">Loading...</div>; // Simplified for brevity in replace, keep original if possible or this is fine
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!data) return null;

  const demographicsData = [
    { name: 'Men', value: data.demographics?.men || 0 },
    { name: 'Women', value: data.demographics?.women || 0 },
    { name: 'Children', value: data.demographics?.children || 0 },
  ].filter(d => d.value > 0);

  // Pre-calculate metrics to avoid complex JSX logic
  const latestSunday = [...(data.weeklyStats || [])].reverse().find(s => s.type === 'Sun');
  const lastWeek = latestSunday || data.weeklyStats[data.weeklyStats.length - 1];

  const churchHealthData = {
    score: data.healthScore || 0,
    insight: data.insights[0]?.text || "Church health is stable.",
    metrics: {
      attendance: { last: lastWeek?.total || 0 },
      finance: { monthly: 0 },
      members: { newCount: latestSunday?.total || 0 }
    }
  };

  const totalAttendance = data.weeklyStats.reduce((acc, curr) => acc + curr.total, 0);
  const averageAttendance = Math.round(totalAttendance / (data.weeklyStats.length || 1));
  const bestDay = data.weeklyStats.reduce(
    (max, curr) => (curr.total > max.count ? { date: curr.date, count: curr.total } : max),
    { date: new Date().toISOString(), count: 0 }
  );
  const averageAbsent = Math.max(0, data.stats.members - averageAttendance);

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
      {/* ... HEADER ... */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-500 mb-4 drop-shadow-sm animate-fade-in-down">
            Church Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg max-w-2xl leading-relaxed animate-fade-in-up delay-100">
            Welcome back, <span className="text-indigo-600 font-bold">{data.user?.email || 'User'}</span>. Here is what is happening in <span className="font-semibold text-slate-700">{data.user?.tenantName || 'your church'}</span> today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* ... Buttons ... */}
          <div className="flex bg-muted p-1 rounded-lg">
            <button
              onClick={() => setChartView('weekly')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${chartView === 'weekly' ? 'bg-white shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Weekly (Jan)
            </button>
            <button
              onClick={() => setChartView('monthly')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${chartView === 'monthly' ? 'bg-white shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Monthly Trends
            </button>
          </div>
        </div>
      </div>

      <ChurchHealthDashboard data={churchHealthData} />

      {/* ANALYTICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
        <div className="md:col-span-1 hover:scale-[1.02] transition-transform cursor-pointer">
          <Link href="/admin/reports">
            <AttendanceForecast data={data.forecast || { nextSunday: 0, trend: 'up' }} />
          </Link>
        </div>
        <div className="md:col-span-2 xl:col-span-2">
          <ActionableInsights insights={data.insights || []} />
        </div>
        <div className="md:col-span-3 xl:col-span-1 space-y-4">
          <AiMinistryAssistant insights={data.insights} demographics={data.demographics} />
          <CommunicationsHealthWidget />
        </div>
        <div className="md:col-span-3 xl:col-span-4">
          <MonthlySummaryCard
            data={{
              totalAttendance,
              averageAttendance,
              servicesCount: data.weeklyStats.length,
              bestDay,
              totalMembers: data.stats.members,
              averageAbsent
            }}
          />
        </div>
      </div>

      {/* MAIN CONTENT ROW */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* GROWTH CHART */}
        <div className="xl:col-span-2">
          <ChartCard
            title={chartView === 'weekly' ? "January Attendance" : "Growth Trends"}
            description={chartView === 'weekly' ? "Weekly breakdown for January 2026" : "Membership growth over the last 6 months"}
            className="h-full"
            action={
              <div className="flex items-center gap-2 text-sm">
                {/* Dynamic trend indicator could go here */}
              </div>
            }
          >
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                {chartView === 'weekly' ? (
                  <BarChart data={data.weeklyStats}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="day"
                      tickFormatter={(day, idx) => {
                        const item = data.weeklyStats[idx];
                        const month = item ? new Date(item.date).toLocaleDateString(undefined, { month: 'short' }) : '';
                        return `${day} ${month}`;
                      }}
                      axisLine={false} tickLine={false} dy={10}
                    />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: 'var(--muted)' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      labelFormatter={(day, items) => {
                        const item = items[0]?.payload;
                        return item ? `${new Date(item.date).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}` : day;
                      }}
                    />
                    <Bar dataKey="total" name="Total Attendance" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                ) : (
                  <AttendanceTrendChart data={data.chartData} />
                )}
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* RISK & MAP ROW */}
        <div className="xl:col-span-3 grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 h-[400px]">
            <MemberHeatmap members={data.mapMembers || []} />
          </div>
          <div className="xl:col-span-1 h-[400px] relative group border border-transparent hover:border-slate-200 rounded-xl transition-all h-full">
            <AtRiskMembersList members={data.atRiskMembers || []} />
            <div className="absolute inset-x-0 bottom-0 p-4 bg-white/10 backdrop-blur-sm pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity rounded-b-xl flex justify-center gap-2">
              <Link href="/admin/pastoral-care" className="pointer-events-auto text-[10px] font-black text-slate-900 bg-white px-3 py-2 rounded-full shadow-lg border border-slate-200 uppercase tracking-tighter">
                Pastoral Hub →
              </Link>
              <Link href="/admin/units/rota" className="pointer-events-auto text-[10px] font-black text-white bg-indigo-600 px-3 py-2 rounded-full shadow-lg border border-indigo-500 uppercase tracking-tighter">
                Volunteer Rota →
              </Link>
            </div>
          </div>
        </div>
        {/* SIDE PANELS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">
          <Link href="/admin/people" className="block hover:scale-[1.01] transition-transform">
            <DemographicsPieChart data={demographicsData} />
          </Link>

          <div className="bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border md:col-span-2 xl:col-span-1 relative group hover:border-indigo-300 transition-colors">
            <Link href="/admin/calendar" className="absolute inset-0 z-10" aria-label="View Calendar" />
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg">Upcoming</h3>
            </div>
            {/* Simple list of upcoming events */}
            <div className="space-y-4">
              <div className="flex gap-4 items-center">
                <div className="text-center min-w-[3rem] p-2 bg-muted rounded-lg group-hover:bg-indigo-50 transition-colors">
                  <div className="text-xs font-bold text-muted-foreground uppercase">Sun</div>
                  <div className="text-lg font-bold text-foreground">
                    {(() => {
                      const d = new Date();
                      d.setDate(d.getDate() + (7 - d.getDay()) % 7);
                      return d.getDate();
                    })()}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-sm">Sunday Service</h4>
                  <p className="text-xs text-muted-foreground">09:00 AM • Main Sanctuary</p>
                </div>
              </div>
            </div>
          </div>


          <QuickTasksWidget />
        </div>
      </div>
    </div>
  );
}

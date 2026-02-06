"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Users, TrendingUp, UserPlus, DollarSign, ArrowUpRight, Bell, Calendar } from "lucide-react";
import Link from "next/link";
import { StatsCard } from "@/components/StatsCard";
import { ChartCard } from "@/components/ChartCard";
import { BirthdayWidget } from "@/components/BirthdayWidget";
import { QuickTasksWidget } from "@/components/QuickTasksWidget";
import ChurchHealthDashboard from "@/components/admin/ChurchHealthDashboard";

interface DashboardData {
  stats: {
    members: number;
    visitors: number;
    departments: number;
    homecells: number;
  };
  chartData: { name: string; members: number; visitors: number }[];
  retentionRate: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch data');
        return res.json();
      })
      .then(setData)
      .catch(err => {
        console.error(err);
        setError("Failed to load dashboard data.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[500px]">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-slate-200 rounded-full mb-4"></div>
          <div className="h-4 w-48 bg-slate-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[500px] text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
      {/* HERDER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-500 mb-6 drop-shadow-sm animate-fade-in-down">
            Church Management, <span className="text-indigo-600 dark:text-indigo-400">Simplified.</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium text-lg max-w-2xl leading-relaxed animate-fade-in-up delay-100">
            Welcome back, Admin. You have full control over the <span className="text-indigo-600 font-bold">Lumina</span> ecosystem.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/settings" className="p-2.5 rounded-xl bg-card border border-border text-muted-foreground hover:text-foreground hover:border-slate-300 transition-all shadow-sm">
            <Bell className="h-5 w-5" />
          </Link>
          <Link href="/admin/people/new" className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl flex items-center gap-2 font-medium shadow-lg shadow-primary/25 transition-all active:scale-[0.98]">
            <UserPlus size={18} /> Add Member
          </Link>
        </div>
      </div>

      {/* KEY METRICS */}
      {/* CHURCH HEALTH MONITOR (Replaces old static metrics) */}
      <ChurchHealthDashboard />

      {/* MAIN CONTENT ROW */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* GROWTH CHART */}
        <div className="xl:col-span-2">
          <ChartCard
            title="Growth Trends"
            description="Membership and visitor growth over the last 6 months"
            className="h-full"
            action={
              <div className="flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                  <ArrowUpRight size={14} /> +12% growth
                </span>
              </div>
            }
          >
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.chartData}>
                  <defs>
                    <linearGradient id="colorMembers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--muted-foreground)' }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--muted-foreground)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      backgroundColor: 'var(--card)',
                      color: 'var(--card-foreground)'
                    }}
                  />
                  <Area type="monotone" dataKey="members" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorMembers)" />
                  <Area type="monotone" dataKey="visitors" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorVisitors)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* SIDE PANELS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">
          <BirthdayWidget />
          <QuickTasksWidget />

          {/* UPCOMING EVENTS MINI */}
          <div className="bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border md:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg">Upcoming</h3>
            </div>
            <div className="space-y-4">
              <div className="flex gap-4 items-center">
                <div className="text-center min-w-[3rem] p-2 bg-muted rounded-lg">
                  <div className="text-xs font-bold text-muted-foreground uppercase">Sun</div>
                  <div className="text-lg font-bold text-foreground">26</div>
                </div>
                <div>
                  <h4 className="font-medium text-sm">Sunday Service</h4>
                  <p className="text-xs text-muted-foreground">09:00 AM • Main Sanctuary</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

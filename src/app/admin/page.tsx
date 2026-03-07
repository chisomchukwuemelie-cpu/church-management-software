"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ShieldCheck,
  Zap,
  Activity,
  ArrowUpRight,
  TrendingUp,
  Heart,
  Calendar,
  ChevronDown,
  Crown,
  UserCheck,
  Briefcase,
  Sparkles,
  ChevronRight
} from "lucide-react";
import { format, subMonths, startOfMonth } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import AttendanceTrend from "@/components/admin/AttendanceTrendChart";
import Demographics from "@/components/admin/DemographicsPieChart";
import RecentInsights from "@/components/admin/ActionableInsights";
import AttendanceForecast from "@/components/admin/AttendanceForecast";
import ServiceWeeklyChart from "@/components/admin/dashboard/ServiceWeeklyChart";
import { ChartCard } from "@/components/ChartCard";
import DashboardSkeleton from "@/components/admin/dashboard/DashboardSkeleton";
import { EngagementOverview } from "@/components/admin/EngagementOverview";
import NextEventHero from "@/components/admin/dashboard/NextEventHero";
import FinancialGoalRing from "@/components/admin/dashboard/FinancialGoalRing";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'MM-yyyy'));
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const months = Array.from({ length: 12 }).map((_, i) => subMonths(new Date(), i));

  useEffect(() => {
    fetch(`/api/dashboard?month=${selectedMonth}`)
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        console.error("Dashboard failed to load", err);
        setLoading(false);
      });
  }, [selectedMonth]);

  if (loading) return <DashboardSkeleton />;
  if (!data) return <div className="p-8 text-white font-black italic uppercase tracking-widest bg-[#020617] min-h-screen flex items-center justify-center">Engine Failure: Data Sync Error</div>;

  return (
    <div className="min-h-screen p-8 space-y-12 bg-[#020617] text-white overflow-hidden relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 rounded-full blur-[120px] -mr-64 -mt-64" />

      {/* Header section with intelligence breadcrumbs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-50">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Intelligence Layer Active</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter italic uppercase">Dashboard <span className="text-indigo-500 not-italic">.</span></h1>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <button
              onClick={() => setShowMonthPicker(!showMonthPicker)}
              className="bg-white/5 border border-white/10 px-6 py-4 rounded-[2rem] flex items-center gap-3 hover:bg-white/10 transition-all font-black text-[10px] uppercase tracking-widest text-indigo-400"
            >
              <Calendar className="w-4 h-4" />
              {format(new Date(selectedMonth.split('-').reverse().join('-')), 'MMMM yyyy')}
              <ChevronDown className={`w-4 h-4 transition-transform ${showMonthPicker ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showMonthPicker && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full right-0 mt-3 w-64 bg-slate-900 border border-white/10 rounded-[2rem] p-3 z-50 shadow-2xl backdrop-blur-3xl overflow-hidden"
                >
                  <div className="grid grid-cols-1 gap-1 max-h-64 overflow-y-auto">
                    {months.map((m) => {
                      const id = format(m, 'MM-yyyy');
                      return (
                        <button
                          key={id}
                          onClick={() => {
                            setSelectedMonth(id);
                            setShowMonthPicker(false);
                          }}
                          className={`w-full text-left px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedMonth === id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                        >
                          {format(m, 'MMMM yyyy')}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="hidden lg:block px-6 py-4 bg-white/5 border border-white/10 rounded-[2rem] backdrop-blur-xl">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">System Pulse</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <p className="text-xs font-bold text-emerald-500 uppercase italic">All Systems Online</p>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Premier Hero Section: Next Event Countdown */}
      <div className="relative z-10">
        <NextEventHero event={data.nextEvent} />
      </div>

      {/* 1b. People Pulse Widget [NEW] */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        {[
          { label: "Pastors / Leaders", count: data.stats?.leaders || 0, icon: Crown, color: "amber" },
          { label: "Ministry Workers", count: data.stats?.workers || 0, icon: UserCheck, color: "indigo" },
          { label: "Active Members", count: data.stats?.members || 0, icon: Users, color: "emerald" },
          { label: "New Visitors", count: data.stats?.visitors || 0, icon: Sparkles, color: "blue" }
        ].map(p => (
          <div key={p.label} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-[2.5rem] flex items-center gap-5 group hover:border-white/20 transition-all shadow-xl">
            <div className={`w-14 h-14 rounded-2xl bg-${p.color}-500/10 flex items-center justify-center text-${p.color}-500 group-hover:bg-${p.color}-500 group-hover:text-white transition-all`}>
              <p.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-0.5">{p.label}</p>
              <h3 className="text-2xl font-black tracking-tighter italic">{p.count}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Top Tier Metrics (Premium CCI Style) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        <PremiumMetricCard
          label="Active Community"
          value={data.stats?.members || 0}
          trend="+4.2%"
          icon={Users}
          gradient="from-indigo-600 to-violet-600"
        />
        <PremiumMetricCard
          label="Health Index"
          value={`${data.healthScore || 0}%`}
          trend={data.healthScore > 80 ? "EXCELLENT" : "STABLE"}
          icon={ShieldCheck}
          gradient="from-emerald-600 to-teal-600"
        />
        <PremiumMetricCard
          label="Conversion flow"
          value={`${data.conversionRate || 0}%`}
          trend="OPTIMIZE"
          icon={Zap}
          gradient="from-amber-600 to-orange-600"
        />
        <PremiumMetricCard
          label="Next Sunday Est."
          value={data.forecast?.nextSunday || 0}
          trend={`TRENDING ${data.forecast?.trend || 'STABLE'}`}
          icon={Activity}
          gradient="from-fuchsia-600 to-pink-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        {/* 3. Left Column: Trends & Insights */}
        <div className="lg:col-span-2 space-y-8">
          <PremiumChartCard title="Movement Dynamics" subtitle="Community attendance vs participation benchmarks.">
            <AttendanceTrend data={data.chartData} />
          </PremiumChartCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <PremiumChartCard title="Service Velocity">
              <ServiceWeeklyChart data={data.weeklyStats} />
            </PremiumChartCard>
            <PremiumChartCard title="AI Intelligence">
              <RecentInsights insights={data.insights || []} />
            </PremiumChartCard>
          </div>
        </div>

        {/* 4. Right Column: Stewardship & Makeup */}
        <div className="space-y-8">
          <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-8">
            <FinancialGoalRing
              currentIncome={data.financialGoal?.current || 0}
              targetIncome={data.financialGoal?.target || 5000}
            />
          </div>

          <PremiumChartCard title="Demographics">
            <Demographics data={data.demographics || []} />
          </PremiumChartCard>

          <div className="bg-gradient-to-br from-indigo-900/20 to-violet-900/20 backdrop-blur-xl border border-white/5 rounded-[3rem] p-8">
            <AttendanceForecast data={data.forecast || { nextSunday: 0, trend: 'up' }} />
          </div>
        </div>
      </div>

      {/* 5. Engagement Overview */}
      <div className="relative z-10">
        <EngagementOverview />
      </div>
    </div>
  );
}

function PremiumMetricCard({ label, value, trend, icon: Icon, gradient }: any) {
  return (
    <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/5 p-8 rounded-[3rem] hover:border-white/10 transition-all group overflow-hidden relative">
      <div className={`absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-1000`} />

      <div className="relative z-10 flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradient} shadow-lg shadow-indigo-500/10`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="text-[10px] font-black uppercase tracking-widest text-indigo-400 italic">
          {trend}
        </div>
      </div>
      <div className="relative z-10">
        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] italic mb-1">{label}</h3>
        <p className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">{value}</p>
      </div>
    </div>
  );
}

function PremiumChartCard({ title, subtitle, children }: any) {
  return (
    <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-8 overflow-hidden group hover:border-white/10 transition-all">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h3 className="text-xl font-black text-white uppercase italic tracking-tighter underline decoration-indigo-600 decoration-4 underline-offset-8">{title}</h3>
          {subtitle && <p className="text-xs font-medium text-slate-500 mt-4 italic">{subtitle}</p>}
        </div>
        <button className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>
      <div className="relative">
        {children}
      </div>
    </div>
  );
}

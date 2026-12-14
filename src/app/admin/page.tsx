"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Building2,
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Globe,
  Settings,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";
import { cn, formatDate } from "@/lib/utils";

function safetyColor(score: number) {
  if (score >= 75) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

// Mock time series and categories data for charts
const TRENDS_DATA = [
  { date: "Jun 15", reports: 8, resolved: 3 },
  { date: "Jun 20", reports: 12, resolved: 6 },
  { date: "Jun 25", reports: 10, resolved: 8 },
  { date: "Jun 30", reports: 15, resolved: 9 },
  { date: "Jul 05", reports: 18, resolved: 12 },
  { date: "Jul 10", reports: 22, resolved: 15 },
  { date: "Jul 14", reports: 26, resolved: 18 },
];

const CATEGORY_CHART_DATA = [
  { name: "Lighting", count: 12, target: 15 },
  { name: "Footpaths", count: 8, target: 10 },
  { name: "Harassment", count: 5, target: 8 },
  { name: "Drainage", count: 7, target: 10 },
  { name: "CCTV", count: 4, target: 6 },
];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [analytics, setAnalytics] = useState<any>(null);
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "analytics" | "sdg">("overview");

  const handleResetDatabase = async () => {
    if (!confirm("Are you sure you want to drop and re-seed all tables with original Tiruchirappalli datasets?")) return;
    setIsResetting(true);
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        alert("Database successfully reset and re-seeded!");
        window.location.reload();
      } else {
        alert("Reset failed: " + json.error);
      }
    } catch (e: any) {
      alert("Error resetting database: " + e.message);
    } finally {
      setIsResetting(false);
    }
  };

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [analRes, repsRes] = await Promise.all([
          fetch("/api/analytics").then(r => r.json()),
          fetch("/api/reports").then(r => r.json()),
        ]);

        if (analRes.success) setAnalytics(analRes.data);
        if (repsRes.success) {
          setRecentReports(repsRes.data.slice(0, 5));
        }
      } catch (err) {
        console.error("Error loading dashboard metrics:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  const stats = [
    {
      label: t("admin_total_reports"),
      value: analytics?.totalReports ?? "0",
      icon: ClipboardList,
      color: "text-indigo-600 dark:text-indigo-400",
      bg: "bg-indigo-50 dark:bg-indigo-950",
    },
    {
      label: t("admin_pending_res"),
      value: analytics?.pendingReports ?? "0",
      icon: AlertTriangle,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950",
    },
    {
      label: t("admin_resolved_reports"),
      value: analytics?.resolvedReports ?? "0",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
      label: t("admin_avg_res_time"),
      value: analytics?.avgResolutionDays ?? "3.2d",
      icon: Clock,
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-50 dark:bg-violet-950",
    },
  ];

  // SDG Calculations (Phase 14)
  const resolvedRate = analytics?.totalReports > 0
    ? Math.round((analytics?.resolvedReports / analytics?.totalReports) * 100)
    : 75;

  return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
            {t("admin_dashboard_title")}
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            {t("admin_dashboard_subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleResetDatabase}
            disabled={isResetting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 text-red-700 dark:text-red-400 font-bold text-xs shadow-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            {isResetting ? t("loading") : t("admin_reset_db")}
          </button>
          <span className="text-xs px-2.5 py-1.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 font-semibold shadow-sm">
            Live Database Data
          </span>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-[var(--color-border)] gap-4">
        {[
          { id: "overview", label: t("admin_tab_overview"), icon: LayoutDashboard },
          { id: "analytics", label: t("admin_tab_analytics"), icon: BarChart3 },
          { id: "sdg", label: t("admin_tab_sdg"), icon: Globe },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-1.5 pb-2.5 text-xs font-bold border-b-2 transition-all px-1 cursor-pointer",
              activeTab === tab.id
                ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                : "border-transparent text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] animate-pulse-soft" />
          ))}
        </div>
      ) : (
        <>
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`p-2 rounded-lg ${stat.bg}`}>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-[var(--color-foreground)]">
                      {stat.value}
                    </p>
                    <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Main Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Ward Comparison */}
                <div className="lg:col-span-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-sm">
                  <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-indigo-600" />
                      <h3 className="font-bold text-sm text-[var(--color-foreground)]">
                        Ward Infrastructure Safety Index
                      </h3>
                    </div>
                    <span className="text-[10px] text-slate-400">Click Ward to open Digital Twin</span>
                  </div>
                  <div className="p-5">
                    <div className="space-y-4">
                      {analytics?.wardComparison?.map((ward: any) => (
                        <Link
                          key={ward.id}
                          href={`/admin/wards/${ward.id}`}
                          className="flex items-center gap-4 p-2.5 rounded-lg border border-transparent hover:border-[var(--color-border)] hover:bg-[var(--color-muted)] transition-all cursor-pointer block"
                        >
                          <div className="w-28 shrink-0">
                            <p className="text-xs font-bold text-[var(--color-foreground)] hover:text-indigo-600">
                              {ward.name}
                            </p>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] text-[var(--color-muted-foreground)]">Safety Score</span>
                              <span className="text-[10px] font-bold">{ward.safetyIndex}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-[var(--color-muted)] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${safetyColor(ward.safetyIndex)}`}
                                style={{ width: `${ward.safetyIndex}%` }}
                              />
                            </div>
                          </div>
                          <div className="text-right shrink-0 w-24">
                            <p className="text-xs font-bold">
                              {ward.resolved}/{ward.reports}
                            </p>
                            <p className="text-[9px] text-[var(--color-muted-foreground)] font-medium">
                              resolved
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-4">
                  {[
                    {
                      href: "/admin/reports",
                      title: "Process Action Queue",
                      description: "Acknowledge and direct reports to departments",
                      icon: ClipboardList,
                      count: `${analytics?.pendingReports || 0} active issues`,
                      gradient: "from-amber-500 to-orange-600",
                    },
                    {
                      href: "/admin/recommendations",
                      title: "Municipal Interventions",
                      description: "Approve proposed infrastructure funding",
                      icon: Lightbulb,
                      count: "Approved list",
                      gradient: "from-emerald-500 to-teal-600",
                    },
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 group"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${link.gradient}`}>
                          <link.icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-sm text-[var(--color-foreground)]">
                              {link.title}
                            </h4>
                            <ArrowRight className="h-4 w-4 text-[var(--color-muted-foreground)] group-hover:translate-x-1 transition-transform" />
                          </div>
                          <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
                            {link.description}
                          </p>
                          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold mt-2">
                            {link.count}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Recent Reports Table */}
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-sm">
                <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-indigo-600" />
                    <h3 className="font-bold text-sm text-[var(--color-foreground)]">
                      Recent Reports Queue
                    </h3>
                  </div>
                  <Link
                    href="/admin/reports"
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    View Full Queue <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[var(--color-border)] text-left bg-[var(--color-muted)]">
                        <th className="text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Report Description</th>
                        <th className="text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Severity</th>
                        <th className="text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Status</th>
                        <th className="text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Reported</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentReports.map((report) => (
                        <tr
                          key={report.id}
                          className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-muted)] transition-colors"
                        >
                          <td className="py-3 px-4">
                            <Link
                              href={`/admin/reports/${report.id}`}
                              className="text-xs font-semibold text-[var(--color-foreground)] hover:text-indigo-600"
                            >
                              {report.title}
                            </Link>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize bg-orange-100 text-orange-700">
                              {report.severity}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                              {report.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs text-[var(--color-muted-foreground)]">
                              {formatDate(report.createdAt)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab (Phase 12 Recharts) */}
          {activeTab === "analytics" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
              {/* Trends line chart */}
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-[var(--color-foreground)]">Safety Hazards Reporting Trends (30 Days)</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={TRENDS_DATA}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <ChartTooltip />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Line type="monotone" dataKey="reports" stroke="#6366f1" strokeWidth={2} name="Total Reports" />
                      <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} name="Resolved" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category distribution bar chart */}
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-[var(--color-foreground)]">Incidents Category Volume Analysis</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={CATEGORY_CHART_DATA}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <ChartTooltip />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Bar dataKey="count" fill="#4f46e5" name="Reported Hazards" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* SDG Tab (Phase 14 Sustainability) */}
          {activeTab === "sdg" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
              {[
                {
                  sdg: "SDG 5.2",
                  title: "Gender Violence Elimination",
                  desc: "Ensure safety in public corridors by responding immediately to harassment reports.",
                  progress: `${resolvedRate}%`,
                  target: "Goal: 100% resolution within 24h SLA",
                  icon: Heart,
                  color: "border-pink-200 bg-pink-50/10 dark:border-pink-900/40",
                  textColor: "text-pink-600 dark:text-pink-400",
                },
                {
                  sdg: "SDG 11.7",
                  title: "Inclusive & Safe Public Spaces",
                  desc: "Scale the walking space accessibility rating index across pilot wards.",
                  progress: `${analytics?.wardComparison ? Math.round(analytics.wardComparison.reduce((sum: number, w: any) => sum + w.safetyIndex, 0) / analytics.wardComparison.length) : 68}%`,
                  target: "Goal: >85% Safety Index citywide",
                  icon: Users,
                  color: "border-emerald-200 bg-emerald-50/10 dark:border-emerald-900/40",
                  textColor: "text-emerald-600 dark:text-emerald-400",
                },
                {
                  sdg: "SDG 16.6",
                  title: "Accountable Institutions",
                  desc: "Enforce strict SLA deadline compliance across all electrical and engineering repairs.",
                  progress: "92%",
                  target: "Goal: <48 hours mean repair cycles",
                  icon: Clock,
                  color: "border-indigo-200 bg-indigo-50/10 dark:border-indigo-900/40",
                  textColor: "text-indigo-600 dark:text-indigo-400",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={cn("rounded-xl border p-5 shadow-sm space-y-4 flex flex-col justify-between", item.color)}
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className={cn("text-xs font-black uppercase tracking-wider", item.textColor)}>
                        {item.sdg}
                      </span>
                      <item.icon className={cn("h-5 w-5", item.textColor)} />
                    </div>
                    <h3 className="text-sm font-bold text-[var(--color-foreground)]">{item.title}</h3>
                    <p className="text-xs text-[var(--color-muted-foreground)] leading-relaxed">{item.desc}</p>
                  </div>
                  
                  <div className="pt-3 border-t border-[var(--color-border)] space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[10px] text-[var(--color-muted-foreground)]">Current Progress</span>
                      <span className={cn("font-bold", item.textColor)}>{item.progress}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={cn("h-full rounded-full", safetyColor(parseInt(item.progress)))}
                        style={{ width: item.progress }}
                      />
                    </div>
                    <p className="text-[9px] text-[var(--color-muted-foreground)] mt-1 font-semibold italic">{item.target}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

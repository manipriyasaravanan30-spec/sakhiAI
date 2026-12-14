"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";
import {
  AlertTriangle,
  FileText,
  Shield,
  Sun,
  Moon as MoonIcon,
  Activity,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Clock,
  Lightbulb,
  Gift,
} from "lucide-react";

export default function CitizenHomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const currentHour = new Date().getHours();
  const isNight = currentHour >= 18 || currentHour < 6;
  const greeting = isNight
    ? t("greeting_evening")
    : currentHour < 12
      ? t("greeting_morning")
      : t("greeting_afternoon");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            {isNight ? (
              <MoonIcon className="h-5 w-5 text-amber-300" />
            ) : (
              <Sun className="h-5 w-5 text-amber-300" />
            )}
            <span className="text-sm font-medium text-indigo-200">
              {greeting}, {user?.name?.split(" ")[0] || "User"}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            {t("home_hero_title")}
          </h2>
          <p className="text-indigo-100 max-w-xl mb-6 text-sm sm:text-base">
            {t("home_hero_desc")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/reports/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 text-sm"
            >
              <AlertTriangle className="h-4 w-4" />
              {t("nav_report_issue")}
            </Link>
            <Link
              href="/reports"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 text-white font-semibold backdrop-blur-sm border border-white/20 hover:bg-white/25 transition-all text-sm"
            >
              <FileText className="h-4 w-4" />
              {t("nav_my_reports")}
            </Link>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-violet-500/20 blur-2xl" />
      </section>

      {/* Quick Stats */}
      <section>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: t("home_stat_safety_index"),
              value: "72",
              subtext: t("home_stat_city_avg"),
              icon: Shield,
              color: "text-emerald-600 dark:text-emerald-400",
              bg: "bg-emerald-50 dark:bg-emerald-950",
            },
            {
              label: t("home_stat_active_reports"),
              value: "14",
              subtext: t("home_stat_in_your_area"),
              icon: Activity,
              color: "text-amber-600 dark:text-amber-400",
              bg: "bg-amber-50 dark:bg-amber-950",
            },
            {
              label: t("home_stat_resolved_week"),
              value: "8",
              subtext: t("home_stat_from_last_week"),
              icon: CheckCircle2,
              color: "text-indigo-600 dark:text-indigo-400",
              bg: "bg-indigo-50 dark:bg-indigo-950",
            },
            {
              label: t("home_stat_avg_resolution"),
              value: "3.2d",
              subtext: t("home_stat_days_to_resolve"),
              icon: Clock,
              color: "text-violet-600 dark:text-violet-400",
              bg: "bg-violet-50 dark:bg-violet-950",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-bold text-[var(--color-foreground)]">
                {stat.value}
              </p>
              <p className="text-sm font-medium text-[var(--color-foreground)] mt-0.5">
                {stat.label}
              </p>
              <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
                {stat.subtext}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h3 className="text-lg font-semibold mb-4 text-[var(--color-foreground)]">
          {t("home_quick_actions")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              href: "/reports",
              title: t("nav_my_reports"),
              description: t("home_qa_reports_desc"),
              icon: FileText,
              gradient: "from-emerald-500 to-teal-600",
            },
            {
              href: "/reports/new",
              title: t("nav_report_issue"),
              description: t("home_qa_report_new_desc"),
              icon: AlertTriangle,
              gradient: "from-amber-500 to-orange-600",
            },
            {
              href: "/recommendations/new",
              title: t("nav_submit_idea"),
              description: t("home_qa_idea_desc"),
              icon: Lightbulb,
              gradient: "from-indigo-500 to-blue-600",
            },
            {
              href: "/rewards",
              title: t("nav_rewards"),
              description: t("home_qa_rewards_desc"),
              icon: Gift,
              gradient: "from-pink-500 to-purple-600",
            },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1"
            >
              <div
                className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${action.gradient} mb-4`}
              >
                <action.icon className="h-6 w-6 text-white" />
              </div>
              <h4 className="text-base font-semibold text-[var(--color-foreground)] mb-1.5">
                {action.title}
              </h4>
              <p className="text-sm text-[var(--color-muted-foreground)] mb-3">
                {action.description}
              </p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 dark:text-indigo-400 group-hover:gap-2 transition-all">
                {t("get_started")}
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

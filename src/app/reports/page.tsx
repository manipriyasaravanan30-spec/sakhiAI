"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, Clock, CheckCircle2, AlertTriangle, Eye, Plus, AlertCircle, Award, Lightbulb, Image as ImageIcon, LightbulbOff, ShieldAlert, Dog, TrafficCone, Droplets, Construction, Accessibility, CircleParking, Ban, AlertOctagon } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

function getCategoryIcon(category: string) {
  switch (category) {
    case "broken_streetlight":
    case "poor_lighting":
      return <LightbulbOff className="h-3.5 w-3.5 text-amber-500 inline mr-1 shrink-0" />;
    case "harassment_report":
      return <ShieldAlert className="h-3.5 w-3.5 text-red-500 inline mr-1 shrink-0" />;
    case "unsafe_crossing":
      return <TrafficCone className="h-3.5 w-3.5 text-orange-500 inline mr-1 shrink-0" />;
    case "pothole":
      return <AlertOctagon className="h-3.5 w-3.5 text-orange-600 inline mr-1 shrink-0" />;
    case "damaged_footpath":
    case "blocked_path":
      return <Construction className="h-3.5 w-3.5 text-amber-600 inline mr-1 shrink-0" />;
    case "missing_ramp":
      return <Accessibility className="h-3.5 w-3.5 text-indigo-500 inline mr-1 shrink-0" />;
    case "poor_drainage":
    case "flooding":
      return <Droplets className="h-3.5 w-3.5 text-blue-500 inline mr-1 shrink-0" />;
    case "animal_hazard":
      return <Dog className="h-3.5 w-3.5 text-amber-600 inline mr-1 shrink-0" />;
    case "illegal_parking":
      return <CircleParking className="h-3.5 w-3.5 text-red-500 inline mr-1 shrink-0" />;
    case "obstruction":
      return <Ban className="h-3.5 w-3.5 text-rose-500 inline mr-1 shrink-0" />;
    default:
      return <FileText className="h-3.5 w-3.5 text-slate-500 inline mr-1 shrink-0" />;
  }
}

function getCategoryLabelKey(category: string): TranslationKey | null {
  const keys: Record<string, TranslationKey> = {
    broken_streetlight: "cat_broken_streetlight",
    damaged_footpath: "cat_damaged_footpath",
    missing_ramp: "cat_missing_ramp",
    unsafe_crossing: "cat_unsafe_crossing",
    poor_drainage: "cat_poor_drainage",
    harassment_report: "cat_harassment_report",
    obstruction: "cat_obstruction",
    illegal_parking: "cat_illegal_parking",
    animal_hazard: "cat_animal_hazard",
    pothole: "cat_pothole",
    flooding: "cat_flooding",
    blocked_path: "cat_blocked_path",
    other: "cat_other",
  };
  return keys[category] || null;
}

function getSeverityBadge(severity: string) {
  const map: Record<string, string> = {
    critical: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
    high: "bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300",
    medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    low: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  };
  return map[severity] || "";
}

function getStatusInfo(status: string) {
  const map: Record<string, { labelKey: TranslationKey; color: string; icon: typeof CheckCircle2 }> = {
    submitted: { labelKey: "status_submitted", color: "text-blue-600 dark:text-blue-400", icon: FileText },
    verified: { labelKey: "status_verified", color: "text-indigo-600 dark:text-indigo-400", icon: Eye },
    acknowledged: { labelKey: "status_acknowledged", color: "text-indigo-600 dark:text-indigo-400", icon: CheckCircle2 },
    assigned: { labelKey: "status_assigned", color: "text-amber-600 dark:text-amber-400", icon: Clock },
    in_progress: { labelKey: "status_in_progress", color: "text-yellow-600 dark:text-yellow-400", icon: Clock },
    resolved: { labelKey: "status_resolved", color: "text-emerald-600 dark:text-emerald-400", icon: CheckCircle2 },
    rejected: { labelKey: "status_rejected", color: "text-red-600 dark:text-red-400", icon: AlertTriangle },
    reopened: { labelKey: "status_reopened", color: "text-purple-600 dark:text-purple-400", icon: AlertTriangle },
  };
  return map[status] || { labelKey: "status_submitted" as TranslationKey, color: "", icon: FileText };
}

function getExpectedPoints(status: string) {
  // Pending statuses that will earn points when verified/resolved
  const pendingStatuses = ['submitted', 'acknowledged', 'assigned', 'in_progress'];
  return pendingStatuses.includes(status) ? 10 : 0;
}

function isPendingReport(status: string) {
  return ['submitted', 'acknowledged', 'assigned', 'in_progress'].includes(status);
}

export default function ReportsListPage() {
  const { t } = useLanguage();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReports() {
      try {
        const res = await fetch("/api/reports");
        const json = await res.json();
        if (json.success) {
          setReports(json.data);
        }
      } catch (err) {
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">{t("reports_title")}</h1>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            {t("reports_subtitle")}
          </p>
        </div>
        <Link
          href="/reports/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" />
          {t("reports_new_btn")}
        </Link>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] animate-pulse-soft" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-[var(--color-border)] p-12 text-center bg-[var(--color-card)]">
          <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--color-foreground)]">{t("reports_none_title")}</p>
          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">{t("reports_none_desc")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const statusInfo = getStatusInfo(report.status);
            const StatusIcon = statusInfo.icon;
            return (
              <Link
                key={report.id}
                href={`/reports/${report.id}`}
                className="block rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 sm:p-5 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-4">
                  <div className={cn("mt-0.5 p-2 rounded-lg bg-[var(--color-muted)]")}>
                    <StatusIcon className={cn("h-5 w-5", statusInfo.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-[var(--color-foreground)] line-clamp-1">
                          {report.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="text-xs text-[var(--color-muted-foreground)] inline-flex items-center">
                            {getCategoryIcon(report.category)}
                            {(() => {
                              const k = getCategoryLabelKey(report.category);
                              return k ? t(k) : report.category.replace("_", " ");
                            })()}
                          </span>
                          <span className="text-xs text-[var(--color-muted-foreground)]">·</span>
                          <span className="text-xs text-[var(--color-muted-foreground)]">ID: {report.id}</span>
                          {report.mediaUrls && report.mediaUrls.length > 0 && (
                            <>
                              <span className="text-xs text-[var(--color-muted-foreground)]">·</span>
                              <div className="flex items-center gap-1">
                                <ImageIcon className="h-3 w-3 text-indigo-500" />
                                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                                  {report.mediaUrls.length}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize", getSeverityBadge(report.severity))}>
                          {report.severity === "critical" ? t("sev_critical") : report.severity === "high" ? t("sev_high") : report.severity === "medium" ? t("sev_medium") : t("sev_low")}
                        </span>
                        <span className={cn("text-[10px] font-bold uppercase tracking-wider", statusInfo.color)}>
                          {t(statusInfo.labelKey)}
                        </span>
                        {isPendingReport(report.status) && (
                          <div className="flex items-center gap-1 mt-1">
                            <Award className="h-3 w-3 text-amber-500" />
                            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              +{getExpectedPoints(report.status)} {t("pts")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-3 border-t border-[var(--color-border)] pt-2.5">
                      <span className="text-[10px] text-[var(--color-muted-foreground)]">
                        {t("reports_reported_label")} {formatDate(report.createdAt)}
                      </span>
                      <span className="text-[10px] text-[var(--color-muted-foreground)]">·</span>
                      <span className="text-[10px] text-[var(--color-muted-foreground)]">
                        {t("reports_last_active_label")} {formatDate(report.updatedAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Recommendations Section */}
      <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 dark:from-blue-950/20 dark:to-indigo-950/20 dark:border-blue-800">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-100 rounded-lg dark:bg-blue-900">
              <Lightbulb className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100">
                {t("reports_ideas_title")}
              </h3>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                {t("reports_ideas_desc")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 font-medium inline-flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5" /> {t("reports_chip_lights")}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 font-medium inline-flex items-center gap-1.5">
                  <Construction className="h-3.5 w-3.5" /> {t("reports_chip_footpath")}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 font-medium inline-flex items-center gap-1.5">
                  <Accessibility className="h-3.5 w-3.5" /> {t("reports_chip_ramps")}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 font-medium inline-flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5" /> {t("reports_chip_points")}
                </span>
              </div>
            </div>
          </div>
          <Link
            href="/recommendations/new"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm shrink-0"
          >
            <Lightbulb className="h-4 w-4" />
            {t("nav_submit_idea")}
          </Link>
        </div>
      </div>
    </div>
  );
}

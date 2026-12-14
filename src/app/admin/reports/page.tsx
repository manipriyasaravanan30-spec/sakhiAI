"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn, formatDate } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import {
  Search,
  Eye,
  AlertTriangle,
  User,
  AlertCircle,
} from "lucide-react";

function getSeverityBadge(severity: string) {
  const map: Record<string, string> = {
    critical: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
    high: "bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300",
    medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    low: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  };
  return map[severity] || "";
}

function getStatusBadge(status: string) {
  const map: Record<string, { bg: string; label: string }> = {
    submitted: { bg: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300", label: "Submitted" },
    verified: { bg: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300", label: "Verified" },
    acknowledged: { bg: "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300", label: "Acknowledged" },
    assigned: { bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300", label: "Assigned" },
    in_progress: { bg: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300", label: "In Progress" },
    resolved: { bg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300", label: "Resolved" },
    rejected: { bg: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300", label: "Rejected" },
    reopened: { bg: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300", label: "Reopened" },
  };
  return map[status] || { bg: "", label: status };
}

function formatStatus(status: string) {
  return status
    .split("_")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

export default function AdminReportsPage() {
  const { t } = useLanguage();
  const [reports, setReports] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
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
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, []);

  const filteredReports = reports.filter(r => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (searchQuery && !r.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const statusCounts = reports.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-foreground)]">{t("admin_reports_queue_title")}</h1>
        <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
          {t("admin_reports_queue_desc")}
        </p>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: "all", label: "All", count: reports.length },
          { value: "submitted", label: "New", count: statusCounts.submitted || 0 },
          { value: "verified", label: "Verified", count: statusCounts.verified || 0 },
          { value: "acknowledged", label: "Acknowledged", count: statusCounts.acknowledged || 0 },
          { value: "assigned", label: "Assigned", count: statusCounts.assigned || 0 },
          { value: "in_progress", label: "In Progress", count: statusCounts.in_progress || 0 },
          { value: "resolved", label: "Resolved", count: statusCounts.resolved || 0 },
          { value: "rejected", label: "Rejected", count: statusCounts.rejected || 0 },
          { value: "reopened", label: "Reopened", count: statusCounts.reopened || 0 },
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all",
              statusFilter === tab.value
                ? "bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950 dark:border-indigo-400 dark:text-indigo-300"
                : "border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]"
            )}
          >
            {tab.label}
            <span className="ml-1 text-[10px] opacity-70">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted-foreground)]" />
        <input
          type="text"
          placeholder="Search reports by title or ID..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
        />
      </div>

      {/* Reports table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] animate-pulse-soft" />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-muted)]">
                  <th className="text-left text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Report</th>
                  <th className="text-left text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Ward</th>
                  <th className="text-left text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Severity</th>
                  <th className="text-left text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Status</th>
                  <th className="text-left text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Date</th>
                  <th className="text-left text-xs font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map(report => {
                  const status = getStatusBadge(report.status);
                  return (
                    <tr key={report.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-muted)] transition-colors">
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="text-sm font-semibold text-[var(--color-foreground)] max-w-xs truncate">{report.title}</p>
                          <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
                            <User className="h-3 w-3 inline mr-1" />
                            {report.isAnonymous === 1 ? "Anonymous" : "Identified"} · ID: {report.id}
                          </p>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-sm text-[var(--color-muted-foreground)] capitalize">{report.wardId.replace("_", " ")}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize", getSeverityBadge(report.severity))}>
                          {report.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", status.bg)}>
                          {status.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-xs text-[var(--color-muted-foreground)]">{formatDate(report.createdAt)}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <Link href={`/admin/reports/${report.id}`} className="inline-flex p-1.5 rounded-lg hover:bg-[var(--color-muted)] transition-colors" title="Process report">
                          <Eye className="h-4 w-4 text-[var(--color-muted-foreground)]" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredReports.length === 0 && (
            <div className="p-12 text-center">
              <AlertCircle className="h-8 w-8 text-[var(--color-muted-foreground)] mx-auto mb-2" />
              <p className="text-sm text-[var(--color-muted-foreground)] font-semibold">No reports match your filters</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

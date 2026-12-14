"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";
import {
  Lightbulb,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Users,
  DollarSign,
  Info,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

function getPriorityBadge(priority: string) {
  switch (priority) {
    case "critical": return "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
    case "high": return "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300";
    case "medium": return "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300";
    default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "approved":
      return { bg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300", label: "Approved", icon: CheckCircle };
    case "in_progress":
      return { bg: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300", label: "In Progress", icon: Clock };
    case "completed":
      return { bg: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300", label: "Completed", icon: CheckCircle };
    case "rejected":
      return { bg: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300", label: "Rejected", icon: XCircle };
    case "proposed":
    default:
      return { bg: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300", label: "Proposed", icon: Lightbulb };
  }
}

export default function RecommendationsPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [recs, setRecs] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRecs() {
      try {
        const res = await fetch("/api/recommendations");
        const json = await res.json();
        if (json.success) setRecs(json.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchRecs();
  }, []);

  const handleAction = async (id: string, newStatus: "approved" | "rejected") => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/recommendations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        // Update state locally
        setRecs(prev => prev.map(r => r.id === id ? { ...r, status: newStatus, approvedBy: user?.name || "Officer" } : r));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const statusCounts = recs.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const filteredRecs = recs.filter(r => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">{t("admin_recs_title")}</h1>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            Analyze infrastructure improvements recommended based on citizen hazard reports and community ideas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
            Officer Approval Mode
          </span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: "all", label: "All Proposals", count: recs.length },
          { value: "proposed", label: "Proposed", count: statusCounts.proposed || 0 },
          { value: "approved", label: "Approved", count: statusCounts.approved || 0 },
          { value: "in_progress", label: "In Progress", count: statusCounts.in_progress || 0 },
          { value: "completed", label: "Completed", count: statusCounts.completed || 0 },
          { value: "rejected", label: "Rejected", count: statusCounts.rejected || 0 },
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

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-44 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] animate-pulse-soft" />
          ))}
        </div>
      ) : filteredRecs.length === 0 ? (
        <div className="rounded-xl border border-[var(--color-border)] p-12 text-center bg-[var(--color-card)]">
          <Lightbulb className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--color-foreground)]">No Recommendations Found</p>
          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">No ideas match the selected status filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRecs.map(rec => {
            const statusInfo = getStatusBadge(rec.status);
            const StatusBadgeIcon = statusInfo.icon;
            return (
            <div
              key={rec.id}
              className={cn(
                "rounded-xl border bg-[var(--color-card)] p-5 shadow-sm space-y-4 transition-all",
                rec.status === "approved" ? "border-emerald-300 bg-emerald-50/10" :
                rec.status === "completed" ? "border-purple-300 bg-purple-50/10" :
                rec.status === "in_progress" ? "border-blue-300 bg-blue-50/10" :
                rec.status === "rejected" ? "border-red-200 opacity-80" : "border-[var(--color-border)]"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", getPriorityBadge(rec.priority))}>
                      {rec.priority} Priority
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-semibold">
                      ID: {rec.id}
                    </span>
                    <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1", statusInfo.bg)}>
                      <StatusBadgeIcon className="h-3 w-3" /> {statusInfo.label}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--color-foreground)]">{rec.title}</h3>
                  <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5 capitalize">Ward: {rec.wardId.replace("_", " ")}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-[var(--color-foreground)]">₹{((rec.costBandLow || 0) / 100000).toFixed(1)} - {((rec.costBandHigh || 0) / 100000).toFixed(1)} Lakh</p>
                  <p className="text-[10px] text-[var(--color-muted-foreground)] mt-0.5 flex items-center justify-end gap-1">
                    <DollarSign className="h-3 w-3" /> Cost Estimate
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-[var(--color-muted-foreground)] leading-relaxed">{rec.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[var(--color-muted)] p-3 rounded-lg text-xs">
                <div>
                  <p className="font-bold text-[var(--color-foreground)] flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-indigo-500" />
                    Impact Projection
                  </p>
                  <p className="text-[var(--color-muted-foreground)] mt-1">{rec.expectedImpact}</p>
                </div>
                <div>
                  <p className="font-bold text-[var(--color-foreground)] flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-indigo-500" />
                    Evidence Summary
                  </p>
                  <p className="text-[var(--color-muted-foreground)] mt-1">{rec.evidenceSummary}</p>
                </div>
              </div>

              {/* Action Buttons */}
              {rec.status === "proposed" && (
                <div className="border-t border-[var(--color-border)] pt-4 flex gap-2 justify-end">
                  <button
                    onClick={() => handleAction(rec.id, "approved")}
                    disabled={updatingId !== null}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve Funding
                  </button>
                  <button
                    onClick={() => handleAction(rec.id, "rejected")}
                    disabled={updatingId !== null}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Proposal
                  </button>
                </div>
              )}

              {rec.status === "approved" && rec.approvedBy && (
                <div className="border-t border-[var(--color-border)] pt-3 text-[10px] text-[var(--color-muted-foreground)]">
                  Approved by {rec.approvedBy}. Ready for Municipal Work Order dispatch.
                </div>
              )}
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

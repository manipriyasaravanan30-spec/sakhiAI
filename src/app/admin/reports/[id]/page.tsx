"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Shield,
  CheckCircle2,
  AlertTriangle,
  ClipboardList,
  Edit,
  User,
  Info,
  Lock,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

const DEPARTMENTS = [
  { id: "dept_elec", name: "Electrical & Lighting" },
  { id: "dept_eng", name: "Engineering & Roads" },
  { id: "dept_health", name: "Health & Sanitation" },
  { id: "dept_traffic", name: "Traffic & Transport" },
];

const OFFICERS = [
  { id: "usr_officer1", name: "Rajesh Kumar" },
];

function getCategoryLabel(category: string) {
  const labels: Record<string, string> = {
    broken_streetlight: "Broken Streetlight",
    damaged_footpath: "Damaged Footpath",
    missing_ramp: "Missing Ramp",
    unsafe_crossing: "Unsafe Crossing",
    poor_drainage: "Poor Drainage",
    harassment_report: "Harassment",
    obstruction: "Obstruction",
    other: "Other",
  };
  return labels[category] || category;
}

export default function AdminReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [actionNotes, setActionNotes] = useState("");
  const [resNotes, setResNotes] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function fetchDetails() {
      try {
        const res = await fetch(`/api/reports/${id}`);
        const json = await res.json();
        if (json.success) {
          setReport(json.data);
        } else {
          router.push("/admin/reports");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [id, router]);

  const handleStatusChange = async (newStatus: string) => {
    setUpdating(true);
    try {
      const payload: any = {
        status: newStatus,
        notes: actionNotes || `Status updated to ${newStatus}`,
      };

      if (newStatus === "resolved") {
        payload.resolutionNotes = resNotes || "Issue resolved by maintenance crew.";
        payload.resolutionEvidence = "verified_repair_tcmc";
      }

      if (newStatus === "assigned") {
        payload.assignedOfficerId = "usr_officer1";
      }

      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setActionNotes("");
        setResNotes("");
        // Reload details
        const detailsRes = await fetch(`/api/reports/${id}`);
        const detailsJson = await detailsRes.json();
        if (detailsJson.success) setReport(detailsJson.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 space-y-4">
        <div className="h-6 w-32 bg-slate-200 animate-pulse-soft rounded" />
        <div className="h-32 bg-slate-200 animate-pulse-soft rounded-xl" />
        <div className="h-48 bg-slate-200 animate-pulse-soft rounded-xl" />
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Back link */}
      <div>
        <Link
          href="/admin/reports"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Reports Queue
        </Link>
      </div>

      {/* Main card */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs text-[var(--color-muted-foreground)]">Report ID: {report.id}</span>
            <h1 className="text-base sm:text-lg font-bold text-[var(--color-foreground)] mt-1">{report.title}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--color-muted)] text-[var(--color-muted-foreground)] font-semibold">
                {getCategoryLabel(report.category)}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--color-muted)] text-[var(--color-muted-foreground)] font-semibold capitalize">
                {report.severity} Severity
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 uppercase tracking-wider block">
              {report.status.replace("_", " ")}
            </span>
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-4 space-y-2">
          <p className="text-sm font-bold text-[var(--color-foreground)]">Citizen Description</p>
          <p className="text-xs text-[var(--color-muted-foreground)] leading-relaxed">
            {report.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-[var(--color-border)] pt-4">
          <div>
            <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Reporter</p>
            <p className="text-xs font-semibold mt-1 flex items-center gap-1.5">
              {report.isAnonymous === 1 ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                  <span>Anonymous</span>
                </>
              ) : (
                <>
                  <User className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Priya (Identified)</span>
                </>
              )}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Location Coordinate</p>
            <p className="text-xs font-semibold mt-1">{report.latitude.toFixed(4)}° N, {report.longitude.toFixed(4)}° E</p>
          </div>
        </div>
      </div>

      {/* Action Workflow Controls */}
      {report.status !== "resolved" && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[var(--color-foreground)]">Workflow Action Control</h2>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-foreground)] mb-1">
              Add Update Notes
            </label>
            <textarea
              value={actionNotes}
              onChange={e => setActionNotes(e.target.value)}
              placeholder="e.g. Field crew dispatched to inspect streetlight grid..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Resolution Specific Notes */}
          {report.status === "in_progress" && (
            <div className="p-3 bg-emerald-50/50 border border-emerald-200 dark:border-emerald-900 rounded-xl space-y-2 animate-fade-in">
              <label className="block text-xs font-bold text-emerald-800 dark:text-emerald-400">
                Resolution Evidence details *
              </label>
              <textarea
                value={resNotes}
                onChange={e => setResNotes(e.target.value)}
                placeholder="Describe exact physical resolution (e.g. replaced bulb on post #A4)..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-[var(--color-card)] text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--color-border)]">
            {report.status === "submitted" && (
              <button
                onClick={() => handleStatusChange("verified")}
                disabled={updating}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Verify Report
              </button>
            )}

            {report.status === "verified" && (
              <button
                onClick={() => handleStatusChange("assigned")}
                disabled={updating}
                className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition-colors"
              >
                Acknowledge & Assign to Dept
              </button>
            )}

            {report.status === "assigned" && (
              <button
                onClick={() => handleStatusChange("in_progress")}
                disabled={updating}
                className="px-4 py-2 rounded-lg bg-yellow-600 text-white text-xs font-semibold hover:bg-yellow-700 transition-colors"
              >
                Mark In Progress
              </button>
            )}

            {report.status === "in_progress" && (
              <button
                onClick={() => handleStatusChange("resolved")}
                disabled={updating || !resNotes}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                Resolve Issue
              </button>
            )}

            {report.status === "reopened" && (
              <button
                onClick={() => handleStatusChange("assigned")}
                disabled={updating}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Re-assign Report
              </button>
            )}

            <button
              onClick={() => handleStatusChange("rejected")}
              disabled={updating}
              className="px-4 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors"
            >
              Reject Report
            </button>
          </div>
        </div>
      )}

      {/* History timeline logs */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm">
        <h2 className="text-base font-bold text-[var(--color-foreground)] mb-5">Workflow History & Logs</h2>
        <div className="relative border-l border-indigo-100 dark:border-indigo-900 ml-3 space-y-6">
          {report.history && report.history.map((h: any, idx: number) => (
            <div key={h.id} className="relative pl-6">
              <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 bg-indigo-500 shadow-sm" />
              <div>
                <span className="text-[10px] text-[var(--color-muted-foreground)]">{formatDate(h.createdAt)}</span>
                <p className="text-sm font-bold text-[var(--color-foreground)] capitalize mt-0.5">
                  {h.toStatus.replace("_", " ")}
                </p>
                <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
                  {h.notes}
                </p>
                <p className="text-[10px] text-[var(--color-muted-foreground)] mt-0.5">
                  Action taken by: {h.changedByName} ({h.changedByRole})
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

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
  Send,
  MessageSquare,
  Star,
  Image as ImageIcon,
  Info,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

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

function getStatusColor(status: string) {
  switch (status) {
    case "submitted": return "text-blue-600 dark:text-blue-400";
    case "verified":
    case "acknowledged": return "text-indigo-600 dark:text-indigo-400";
    case "assigned":
    case "in_progress": return "text-amber-600 dark:text-amber-400";
    case "resolved": return "text-emerald-600 dark:text-emerald-400";
    case "rejected": return "text-red-600 dark:text-red-400";
    default: return "text-slate-600 dark:text-slate-400";
  }
}

export default function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  useEffect(() => {
    async function fetchDetails() {
      try {
        const res = await fetch(`/api/reports/${id}`);
        const json = await res.json();
        if (json.success) {
          setReport(json.data);
        } else {
          router.push("/reports");
        }
      } catch (err) {
        console.error("Error fetching report details:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [id, router]);

  const submitFeedback = async () => {
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "resolved", // maintain status
          notes: `Citizen left feedback: Rating ${rating}/5. Comments: ${feedbackText}`,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setFeedbackSubmitted(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const reopenReport = async () => {
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "reopened",
          notes: "Citizen reopened the report.",
        }),
      });
      const json = await res.json();
      if (json.success) {
        // Refresh page
        router.refresh();
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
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
      {/* Back button */}
      <div>
        <Link
          href="/reports"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Reports
        </Link>
      </div>

      {/* Main card */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs text-[var(--color-muted-foreground)]">Report ID: {report.id}</span>
            <h1 className="text-lg sm:text-xl font-bold text-[var(--color-foreground)] mt-1">{report.title}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs px-2 py-0.5 rounded bg-[var(--color-muted)] text-[var(--color-muted-foreground)] font-semibold">
                {getCategoryLabel(report.category)}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-[var(--color-muted)] text-[var(--color-muted-foreground)] font-semibold capitalize">
                Severity: {report.severity}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className={cn("text-xs font-bold uppercase tracking-wider block", getStatusColor(report.status))}>
              {report.status.replace("_", " ")}
            </span>
            <span className="text-[10px] text-[var(--color-muted-foreground)] mt-1 block">
              Updated {formatDate(report.updatedAt)}
            </span>
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-4">
          <p className="text-sm font-semibold text-[var(--color-foreground)]">Description</p>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1.5 leading-relaxed">
            {report.description}
          </p>
        </div>

        {report.mediaUrls && report.mediaUrls.length > 0 && (
          <div className="border-t border-[var(--color-border)] pt-4">
            <div className="flex items-center gap-2 mb-3">
              <ImageIcon className="h-4 w-4 text-[var(--color-foreground)]" />
              <p className="text-sm font-semibold text-[var(--color-foreground)]">Photo Evidence</p>
              <span className="text-xs text-[var(--color-muted-foreground)]">
                ({report.mediaUrls.length} image{report.mediaUrls.length !== 1 ? 's' : ''})
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {report.mediaUrls.map((imageUrl: string, index: number) => (
                <div key={index} className="relative aspect-square group">
                  <img
                    src={imageUrl}
                    alt={`Evidence ${index + 1}`}
                    className="w-full h-full object-cover rounded-lg border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => window.open(imageUrl, '_blank')}
                  />
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-black/70 text-white text-[10px] font-semibold">
                    {index + 1}
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg" />
                </div>
              ))}
            </div>
            <p className="text-[10px] text-[var(--color-muted-foreground)] mt-2 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
              <span>Click on any image to view full size</span>
            </p>
          </div>
        )}

        {report.status === "resolved" && (
          <div className="border-t border-[var(--color-border)] pt-4 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 rounded-xl space-y-2">
            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              Officer Resolution Notes
            </p>
            <p className="text-xs text-[var(--color-muted-foreground)] leading-relaxed">
              {report.resolutionNotes || "This issue has been resolved. No notes provided."}
            </p>
          </div>
        )}
      </div>

      {/* History Timeline */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm">
        <h2 className="text-base font-bold text-[var(--color-foreground)] mb-5">Status History & Timeline</h2>
        <div className="relative border-l border-indigo-100 dark:border-indigo-900 ml-3 space-y-6">
          {report.history && report.history.map((h: any, idx: number) => (
            <div key={h.id} className="relative pl-6">
              <div className={cn(
                "absolute -left-1.5 top-1 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 shadow-sm",
                idx === 0 ? "bg-indigo-600 animate-pulse" : "bg-indigo-300"
              )} />
              <div>
                <span className="text-[10px] text-[var(--color-muted-foreground)]">{formatDate(h.createdAt)}</span>
                <p className="text-sm font-bold text-[var(--color-foreground)] capitalize mt-0.5">
                  {h.toStatus.replace("_", " ")}
                </p>
                <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
                  {h.notes}
                </p>
                <p className="text-[10px] text-[var(--color-muted-foreground)] mt-0.5">
                  Action by: {h.changedByName} ({h.changedByRole})
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Citizen Feedback / Reopen box */}
      {report.status === "resolved" && !feedbackSubmitted && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-[var(--color-foreground)]">Resolution Feedback</h3>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            Are you satisfied with the resolution of this issue? Let us know or rate your experience.
          </p>

          <div className="flex gap-1.5 items-center">
            <span className="text-sm font-medium mr-2">Rating:</span>
            {[1, 2, 3, 4, 5].map(star => (
              <button key={star} onClick={() => setRating(star)} className="p-0.5">
                <Star className={cn("h-6 w-6 transition-colors", star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
              </button>
            ))}
          </div>

          <div>
            <textarea
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
              placeholder="Your comments or feedback (optional)..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={submitFeedback}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow hover:bg-emerald-700 transition-colors"
            >
              Confirm & Close Issue
            </button>
            <button
              onClick={reopenReport}
              className="px-4 py-2 rounded-lg border border-red-200 text-red-600 dark:border-red-900 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              Reopen Issue
            </button>
          </div>
        </div>
      )}

      {feedbackSubmitted && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900 p-4 text-center">
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
            Thank you for your feedback! This report has been fully archived.
          </p>
        </div>
      )}
    </div>
  );
}

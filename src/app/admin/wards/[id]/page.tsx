"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Shield,
  Accessibility,
  Lightbulb,
  Building,
  AlertTriangle,
  Users,
  Compass,
  CheckCircle,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

function indexColor(score: number) {
  if (score >= 70) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

export default function WardDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const [ward, setWard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWardData() {
      try {
        const res = await fetch(`/api/wards/${id}`);
        const json = await res.json();
        if (json.success) {
          setWard(json.data);
        } else {
          router.push("/admin");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchWardData();
  }, [id, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto" />
        <p className="text-sm text-slate-500 mt-2">Loading ward metrics...</p>
      </div>
    );
  }

  if (!ward) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Back Link */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>

      {/* Header */}
      <div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold uppercase tracking-wider">
          Digital Twin Zone: {ward.zone}
        </span>
        <h1 className="text-2xl font-bold text-[var(--color-foreground)] mt-1.5">
          Ward Details: {ward.name}
        </h1>
        <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
          Detailed infrastructure diagnostics, active citizen reports, and automated recommendations.
        </p>
      </div>

      {/* Diagnostics Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Safety Index", value: `${ward.safetyIndex}%`, desc: "Aggregate score", icon: Shield, color: indexColor(ward.safetyIndex) },
          { label: "Accessibility Index", value: `${ward.accessibilityIndex}%`, desc: "Barrier-free rate", icon: Accessibility, color: indexColor(ward.accessibilityIndex) },
          { label: "Streetlight Coverage", value: `${ward.lightingCoverage}%`, desc: "Night illumination", icon: Lightbulb, color: "text-amber-500" },
          { label: "CCTV Surveillance", value: `${ward.cctvCoverage}%`, desc: "Active feeds", icon: Compass, color: "text-indigo-500" },
        ].map((item, i) => (
          <div key={i} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-[var(--color-muted-foreground)] font-semibold uppercase tracking-wider">{item.label}</span>
              <item.icon className={cn("h-4 w-4", item.color)} />
            </div>
            <p className={cn("text-2xl font-extrabold", item.color)}>{item.value}</p>
            <p className="text-[10px] text-[var(--color-muted-foreground)] mt-0.5">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Ward Demographics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-[var(--color-foreground)] flex items-center gap-1.5">
            <Building className="h-4.5 w-4.5 text-indigo-500" />
            Ward Demographics
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-muted-foreground)]">Estimated Population</span>
              <span className="font-bold">{ward.population?.toLocaleString() ?? "N/A"}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-muted-foreground)]">Area Density</span>
              <span className="font-bold">{ward.area ? `${ward.area} sq km` : "N/A"}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-muted-foreground)]">Active Reports Count</span>
              <span className="font-bold text-red-600">{ward.reports?.length ?? 0}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-[var(--color-muted-foreground)]">Resolved Interventions</span>
              <span className="font-bold text-emerald-600">{ward.recommendations?.filter((r: any) => r.status === 'completed').length ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Active Proposed Interventions list */}
        <div className="lg:col-span-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-[var(--color-foreground)] flex items-center gap-1.5">
            <Lightbulb className="h-4.5 w-4.5 text-indigo-500" />
            Infrastructure Upgrades Proposed
          </h3>
          {ward.recommendations?.length === 0 ? (
            <p className="text-xs text-[var(--color-muted-foreground)] italic">No upgrades currently proposed for this ward.</p>
          ) : (
            <div className="space-y-3">
              {ward.recommendations?.map((rec: any) => (
                <div key={rec.id} className="p-3 bg-[var(--color-muted)] rounded-lg flex justify-between items-start gap-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 capitalize">{rec.priority}</span>
                      <span className="text-[9px] font-semibold text-slate-400 capitalize">Status: {rec.status}</span>
                    </div>
                    <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">{rec.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{rec.description}</p>
                  </div>
                  <span className="font-bold text-slate-600 shrink-0">₹{(rec.costBandLow / 100000).toFixed(1)}L</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reports Queue for this ward */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)]">
          <h3 className="font-bold text-sm text-[var(--color-foreground)] flex items-center gap-1.5">
            <AlertTriangle className="h-4.5 w-4.5 text-indigo-500" />
            Citizen Reports List
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-left bg-[var(--color-muted)] text-xs">
                <th className="py-2.5 px-4 font-semibold text-[var(--color-muted-foreground)]">Report Description</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--color-muted-foreground)]">Category</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--color-muted-foreground)]">Severity</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--color-muted-foreground)]">Status</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--color-muted-foreground)]">Date</th>
              </tr>
            </thead>
            <tbody>
              {ward.reports?.map((report: any) => (
                <tr key={report.id} className="border-b border-[var(--color-border)] last:border-0 text-xs">
                  <td className="py-3 px-4 font-semibold text-[var(--color-foreground)]">{report.title}</td>
                  <td className="py-3 px-4 text-[var(--color-muted-foreground)] capitalize">{report.category.split('_').join(' ')}</td>
                  <td className="py-3 px-4 capitalize">{report.severity}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-indigo-600 capitalize">{report.status}</span>
                  </td>
                  <td className="py-3 px-4 text-[var(--color-muted-foreground)]">{formatDate(report.createdAt)}</td>
                </tr>
              ))}
              {ward.reports?.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">No active reports for this ward.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

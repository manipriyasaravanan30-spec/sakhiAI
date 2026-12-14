"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Lightbulb,
  MapPin,
  DollarSign,
  Users,
  AlertCircle,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  Award,
  Construction,
  Accessibility,
  TrafficCone,
  Video,
  Shield,
  Bus,
  Droplets,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";

function getRecommendationTypeIcon(type: string) {
  switch (type) {
    case "streetlight_repair":
      return <Lightbulb className="h-5 w-5 text-amber-500 shrink-0" />;
    case "footpath_repair":
      return <Construction className="h-5 w-5 text-amber-600 shrink-0" />;
    case "ramp_installation":
      return <Accessibility className="h-5 w-5 text-indigo-500 shrink-0" />;
    case "crossing_improvement":
      return <TrafficCone className="h-5 w-5 text-orange-500 shrink-0" />;
    case "cctv_installation":
      return <Video className="h-5 w-5 text-purple-500 shrink-0" />;
    case "patrol_increase":
      return <Shield className="h-5 w-5 text-blue-500 shrink-0" />;
    case "bus_stop_improvement":
      return <Bus className="h-5 w-5 text-cyan-600 shrink-0" />;
    case "drainage_fix":
      return <Droplets className="h-5 w-5 text-blue-500 shrink-0" />;
    default:
      return <Lightbulb className="h-5 w-5 text-indigo-500 shrink-0" />;
  }
}

const RECOMMENDATION_TYPES = [
  { value: "bus_stop_improvement", label: "Bus Stop Weather Canopy & Shading", sdg: "SDG 11", description: "Install shaded roofs, seats & heat protection for waiting commuters" },
  { value: "ramp_installation", label: "Mother & Child Ramps & Curb Cuts", sdg: "SDG 5", description: "Install wheelchair & pram accessibility ramps at intersections" },
  { value: "streetlight_repair", label: "Pink Corridor High-Lux LED Lighting", sdg: "SDG 16", description: "Install or repair smart city street lighting to eliminate dark spots" },
  { value: "cctv_installation", label: "CCTV Surveillance Node Installation", sdg: "SDG 16", description: "Install smart security cameras connected to Police ICCC" },
  { value: "footpath_repair", label: "Continuous Paved Footpath Repair", sdg: "SDG 5", description: "Widen and level walkways (>1.5m) for mothers with strollers" },
  { value: "crossing_improvement", label: "Safe Pedestrian Crossing Improvement", sdg: "SDG 11", description: "Zebra crossings, pedestrian signals, and traffic calming" },
  { value: "patrol_increase", label: "AWPS Women Police Patrol Increase", sdg: "SDG 16", description: "Request frequent police vehicle & foot patrolling" },
  { value: "drainage_fix", label: "Drainage Fix & Flood Prevention", sdg: "SDG 11", description: "Fix monsoon waterlogging and open storm drains" },
];

const WARDS = [
  { id: "ward_01", name: "Sivaganga Town", nameTa: "சிவகங்கை நகரம்" },
  { id: "ward_02", name: "Karaikudi", nameTa: "காரைக்குடி" },
  { id: "ward_03", name: "Devakottai & Kalayarkoil", nameTa: "தேவகோட்டை & காளையார்கோவில்" },
  { id: "ward_04", name: "Manamadurai & Thiruppuvanam", nameTa: "மானாமதுரை & திருப்புவனம்" },
];

const PRIORITIES = [
  { value: "critical", label: "Critical", labelKey: "sev_critical" as const, color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" },
  { value: "high", label: "High", labelKey: "sev_high" as const, color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300" },
  { value: "medium", label: "Medium", labelKey: "sev_medium" as const, color: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300" },
  { value: "low", label: "Low", labelKey: "sev_low" as const, color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
];

export default function SubmitRecommendationPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "",
    wardId: "",
    priority: "medium",
    expectedImpact: "",
    location: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [userRecommendations, setUserRecommendations] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  useEffect(() => {
    async function fetchUserRecommendations() {
      try {
        const response = await fetch("/api/recommendations");
        const data = await response.json();
        if (data.success) {
          // Filter recommendations by current user
          const activeUserId = user?.id || "usr_citizen1";
          const userRecs = data.data.filter((rec: any) => rec.reporterId === activeUserId);
          setUserRecommendations(userRecs);
        }
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      } finally {
        setLoadingHistory(false);
      }
    }
    fetchUserRecommendations();
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (!formData.type) newErrors.type = "Please select a recommendation type";
    if (!formData.wardId) newErrors.wardId = "Please select a ward";
    if (!formData.priority) newErrors.priority = "Please select a priority level";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          source: "citizen_proposal",
          reporterId: user?.id || "usr_citizen1",
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert("Thank you for your recommendation! Your idea will be reviewed by the ward officer.");
        // Refresh recommendations history
        const response = await fetch("/api/recommendations");
        const recsData = await response.json();
        if (recsData.success) {
          const activeUserId = user?.id || "usr_citizen1";
          const userRecs = recsData.data.filter((rec: any) => rec.reporterId === activeUserId);
          setUserRecommendations(userRecs);
        }
        // Reset form
        setFormData({
          title: "",
          description: "",
          type: "",
          wardId: "",
          priority: "medium",
          expectedImpact: "",
          location: "",
        });
        // Scroll to history section
        window.scrollTo({ top: 400, behavior: 'smooth' });
      } else {
        alert("Failed to submit recommendation: " + data.error);
      }
    } catch (error) {
      console.error("Error submitting recommendation:", error);
      alert("Failed to submit recommendation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
          {t("rec_new_title")}
        </h1>
        <p className="text-sm text-[var(--color-muted-foreground)] mt-2">
          {t("rec_new_subtitle")}
        </p>
      </div>

      {/* Info Card */}
      <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:bg-blue-950/20 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="text-sm text-blue-900 dark:text-blue-100">
            <p className="font-semibold mb-1">{t("rec_how_it_works")}</p>
            <ul className="mt-1 space-y-0.5 text-blue-800 dark:text-blue-200">
              <li>• {t("rec_step1")}</li>
              <li>• {t("rec_step2")}</li>
              <li>• {t("rec_step3")}</li>
              <li>• {t("rec_step4")}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recommendation History */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-[var(--color-foreground)] mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-indigo-500" />
          {t("rec_history_title")}
        </h2>

        {loadingHistory ? (
          <div className="animate-pulse">
            <div className="h-24 bg-gray-200 rounded-lg mb-2"></div>
            <div className="h-24 bg-gray-200 rounded-lg"></div>
          </div>
        ) : userRecommendations.length > 0 ? (
          <div className="space-y-3">
            {userRecommendations.map((rec) => {
              const statusConfig = {
                proposed: {
                  icon: Clock,
                  color: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
                  textColor: "text-amber-700 dark:text-amber-300"
                },
                approved: {
                  icon: CheckCircle,
                  color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
                  textColor: "text-emerald-700 dark:text-emerald-300"
                },
                rejected: {
                  icon: XCircle,
                  color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
                  textColor: "text-red-700 dark:text-red-300"
                },
                in_progress: {
                  icon: Clock,
                  color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
                  textColor: "text-blue-700 dark:text-blue-300"
                },
                completed: {
                  icon: Award,
                  color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
                  textColor: "text-purple-700 dark:text-purple-300"
                },
              };

              const status = rec.status as keyof typeof statusConfig;
              const config = statusConfig[status] || statusConfig.proposed;
              const StatusIcon = config.icon;
              const recommendationType = RECOMMENDATION_TYPES.find(t => t.value === rec.type);
              const ward = WARDS.find(w => w.id === rec.wardId);

              return (
                <div key={rec.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getRecommendationTypeIcon(rec.type)}
                        <h3 className="font-semibold text-[var(--color-foreground)]">{rec.title}</h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {recommendationType?.label || rec.type}
                        </span>
                        <span className="text-xs text-[var(--color-muted-foreground)]">•</span>
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {ward ? (lang === "ta" ? ward.nameTa : ward.name) : rec.wardId}
                        </span>
                        <span className="text-xs text-[var(--color-muted-foreground)]">•</span>
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {new Date(rec.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {rec.description && (
                        <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-2">
                          {rec.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2 ml-4">
                      <span className={cn("px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1", config.color)}>
                        <StatusIcon className="h-3 w-3" />
                        {rec.status.charAt(0).toUpperCase() + rec.status.slice(1)}
                      </span>

                      {rec.status === 'approved' && (
                        <div className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <Award className="h-3 w-3" />
                          +1000 pts
                        </div>
                      )}
                    </div>
                  </div>

                  {rec.evidenceSummary && (
                    <div className="mt-3 pt-3 border-t border-[var(--color-border)]">
                      <p className="text-xs text-[var(--color-muted-foreground)]">
                        <MapPin className="h-3 w-3 inline mr-1" />
                        {rec.evidenceSummary}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-card)] p-8 text-center">
            <Lightbulb className="h-12 w-12 text-[var(--color-muted-foreground)] mx-auto mb-3" />
            <p className="text-sm text-[var(--color-muted-foreground)]">
              {t("rec_none")}
            </p>
          </div>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
            {t("rec_field_title")}
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder={t("rec_field_title_ph")}
            className={cn(
              "w-full px-4 py-3 rounded-lg border bg-[var(--color-card)] text-[var(--color-foreground)] text-sm",
              "focus:ring-2 focus:ring-indigo-500 outline-none transition-all",
              errors.title ? "border-red-500 focus:ring-red-500" : "border-[var(--color-border)] focus:border-indigo-500"
            )}
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
            {t("rec_field_type")}
          </label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className={cn(
              "w-full px-4 py-3 rounded-lg border bg-[var(--color-card)] text-[var(--color-foreground)] text-sm",
              "focus:ring-2 focus:ring-indigo-500 outline-none transition-all",
              errors.type ? "border-red-500 focus:ring-red-500" : "border-[var(--color-border)] focus:border-indigo-500"
            )}
          >
            <option value="">Select type...</option>
            {RECOMMENDATION_TYPES.map(type => (
              <option key={type.value} value={type.value}>
                {type.label} ({type.sdg})
              </option>
            ))}
          </select>
          {errors.type && <p className="mt-1 text-xs text-red-600">{errors.type}</p>}
        </div>

        {/* Ward */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
            {t("rec_field_ward")}
          </label>
          <select
            name="wardId"
            value={formData.wardId}
            onChange={handleChange}
            className={cn(
              "w-full px-4 py-3 rounded-lg border bg-[var(--color-card)] text-[var(--color-foreground)] text-sm",
              "focus:ring-2 focus:ring-indigo-500 outline-none transition-all",
              errors.wardId ? "border-red-500 focus:ring-red-500" : "border-[var(--color-border)] focus:border-indigo-500"
            )}
          >
            <option value="">Select ward...</option>
            {WARDS.map(ward => (
              <option key={ward.id} value={ward.id}>{lang === "ta" ? ward.nameTa : ward.name}</option>
            ))}
          </select>
          {errors.wardId && <p className="mt-1 text-xs text-red-600">{errors.wardId}</p>}
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
            {t("rec_field_priority")}
          </label>
          <div className="flex flex-wrap gap-2">
            {PRIORITIES.map(priority => (
              <button
                key={priority.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, priority: priority.value }))}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium border transition-all",
                  formData.priority === priority.value
                    ? priority.color + " border-current"
                    : "border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]"
                )}
              >
                {t(priority.labelKey)}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
            {t("rec_field_desc")}
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={5}
            placeholder="Describe your recommendation in detail. What specific improvement do you suggest? Why is it needed? How will it help improve safety and accessibility?"
            className={cn(
              "w-full px-4 py-3 rounded-lg border bg-[var(--color-card)] text-[var(--color-foreground)] text-sm",
              "focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none",
              errors.description ? "border-red-500 focus:ring-red-500" : "border-[var(--color-border)] focus:border-indigo-500"
            )}
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
        </div>

        {/* Expected Impact */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
            {t("rec_field_impact")}
          </label>
          <input
            type="text"
            name="expectedImpact"
            value={formData.expectedImpact}
            onChange={handleChange}
            placeholder="e.g., Will improve safety for 500+ residents, especially women and elderly"
            className="w-full px-4 py-3 rounded-lg border border-[var(--color-card)] text-[var(--color-foreground)] text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all border-[var(--color-border)] focus:border-indigo-500"
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
            {t("rec_field_location")}
          </label>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[var(--color-muted-foreground)]" />
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Near Sivaganga Bus Stand / Karaikudi 100 Feet Rd"
              className="flex-1 px-4 py-3 rounded-lg border border-[var(--color-card)] text-[var(--color-foreground)] text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all border-[var(--color-border)] focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {t("new_report_submitting")}
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                {t("rec_submit_btn")}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 rounded-lg border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] font-medium transition-all"
          >
            {t("cancel")}
          </button>
        </div>
      </form>

      {/* Additional Info */}
      <div className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
          <div className="text-sm text-[var(--color-muted-foreground)]">
            <p className="font-semibold text-[var(--color-foreground)] mb-1">Important Note:</p>
            <p>All recommendations are reviewed by ward officers within 3-5 working days. Approved recommendations are forwarded to the municipal corporation for implementation consideration. You can track the status of your recommendations in the "My Reports" section.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
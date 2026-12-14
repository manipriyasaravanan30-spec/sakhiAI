"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";
import LocationPicker from "@/components/map/location-picker";
import LocationSearch from "@/components/location-search";
import { extractVisualMetrics, type ClientVisualMetrics } from "@/lib/image-visual-client";
import type { ImageAnalysisResult } from "@/lib/image-ai";
import {
  MapPin,
  Camera,
  AlertTriangle,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  ChevronRight,
  CheckCircle2,
  Info,
  X,
  Upload,
  Image as ImageIcon,
  LightbulbOff,
  ShieldAlert,
  TrafficCone,
  AlertOctagon,
  Trash2,
  Construction,
  Droplets,
  CircleParking,
  Ban,
  Car,
  Moon,
  CameraOff,
  Bus,
  Signpost,
  Trees,
  Dog,
  Accessibility,
  Waves,
  FileText,
  Lock,
  Unlock,
  Pencil,
  Crosshair,
  User,
  Sun,
  Baby,
  Heart,
} from "lucide-react";

const SIVAGANGA_QUICK_AREAS = [
  { label: "Sivaganga Town", lat: 9.8483, lng: 78.4894 },
  { label: "Karaikudi", lat: 10.0737, lng: 78.7814 },
  { label: "Devakottai", lat: 9.9475, lng: 78.8209 },
  { label: "Manamadurai", lat: 9.6822, lng: 78.4541 },
  { label: "Kalayarkoil", lat: 9.8457, lng: 78.6314 },
  { label: "Thiruppuvanam", lat: 9.8256, lng: 78.2579 },
];

const CATEGORIES = [
  { value: "unshaded_bus_stop", label: "Unshaded Bus Stop (Sunny Weather)", Icon: Sun, sdg: "SDG 11", description: "No roof/canopy or shade; dangerous high heat exposure for waiting women" },
  { value: "caregiver_barrier", label: "Stroller / Caregiver Mobility Barrier", Icon: Baby, sdg: "SDG 5", description: "Inaccessible curbs, steep stairs, or broken pathways blocking mothers with children" },
  { value: "last_mile_gap", label: "Last-Mile Transit Gap / Overcharging", Icon: Bus, sdg: "SDG 11", description: "Dark unmonitored last-mile walk or auto drivers refusing fair meter rates" },
  { value: "broken_streetlight", label: "Broken Streetlight", Icon: LightbulbOff, sdg: "SDG 16", description: "Non-functioning or damaged streetlight" },
  { value: "harassment_report", label: "Harassment Incident", Icon: ShieldAlert, sdg: "SDG 16", description: "Verbal, physical, or night harassment hotspots" },
  { value: "damaged_footpath", label: "Damaged Footpath", Icon: Construction, sdg: "SDG 5", description: "Cracked sidewalk or missing pavement tiles" },
  { value: "missing_ramp", label: "Missing Ramp", Icon: Accessibility, sdg: "SDG 5", description: "Location lacks curb cuts or boarding ramps" },
  { value: "unsafe_crossing", label: "Unsafe Crossing", Icon: TrafficCone, sdg: "SDG 11", description: "Dangerous pedestrian zebra crossings or intersections" },
  { value: "pothole", label: "Pothole / Road Damage", Icon: AlertOctagon, description: "Deep road potholes or severe surface cracks" },
  { value: "garbage", label: "Garbage Pile-up", Icon: Trash2, description: "Trash accumulation obstructing paths" },
  { value: "flooding", label: "Flooding / Waterlogging", Icon: Droplets, description: "Rainwater clogging the walking space" },
  { value: "illegal_parking", label: "Illegal Parking", Icon: CircleParking, description: "Vehicles blocking access or sightlines" },
  { value: "blocked_path", label: "Blocked Pathway", Icon: Ban, description: "Temporary barriers, vendors, or construction gates" },
  { value: "abandoned_vehicle", label: "Abandoned Vehicle", Icon: Car, description: "Rusting cars or bikes left on paths" },
  { value: "poor_lighting", label: "Poor Lighting Area", Icon: Moon, sdg: "SDG 16", description: "Walking zone with no lights, high dark coverage" },
  { value: "broken_cctv", label: "Broken CCTV Camera", Icon: CameraOff, sdg: "SDG 16", description: "Municipal cameras damaged or missing" },
  { value: "bus_delay", label: "Bus Schedule Delay", Icon: Bus, sdg: "SDG 11", description: "Severe delays at specific bus stands" },
  { value: "missing_signboard", label: "Missing Safety Signage", Icon: Signpost, description: "No pedestrian warnings or labels" },
  { value: "tree_blockage", label: "Fallen Tree Blockage", Icon: Trees, description: "Fallen limbs blocking pathways" },
  { value: "animal_hazard", label: "Stray Animal Hazard", Icon: Dog, description: "Packs of stray dogs or aggressive cattle" },
  { value: "poor_drainage", label: "Poor Sewer Drainage", Icon: Waves, description: "Exposed sewer or broken grates" },
  { value: "obstruction", label: "Obstruction", Icon: AlertTriangle, description: "General walking route obstacles" },
  { value: "other", label: "Other Incident", Icon: FileText, description: "Other general safety or infrastructure concern" },
];

const SEVERITIES = [
  { value: "critical", label: "Critical", description: "Immediate danger to safety", color: "border-red-300 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950 dark:text-red-300" },
  { value: "high", label: "High", description: "Significant safety concern", color: "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-700 dark:bg-orange-950 dark:text-orange-300" },
  { value: "medium", label: "Medium", description: "Moderate infrastructure issue", color: "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  { value: "low", label: "Low", description: "Minor issue, non-urgent", color: "border-green-300 bg-green-50 text-green-700 dark:border-green-700 dark:bg-green-950 dark:text-green-300" },
];

export default function NewReportPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [submittedId, setSubmittedId] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [visualMetrics, setVisualMetrics] = useState<ClientVisualMetrics | null>(null);
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [analyzedSignature, setAnalyzedSignature] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Interactive Location Pin state (Sivaganga District default)
  const [latitude, setLatitude] = useState(9.8483);
  const [longitude, setLongitude] = useState(78.4894);
  const [locationLabel, setLocationLabel] = useState("Sivaganga Bus Stand, Sivaganga Town");
  const [isLocationLocked, setIsLocationLocked] = useState(true);
  const [locatingGPS, setLocatingGPS] = useState(false);

  const updatePinnedLocation = async (lat: number, lng: number, explicitLabel?: string) => {
    setLatitude(lat);
    setLongitude(lng);
    if (explicitLabel) {
      setLocationLabel(explicitLabel);
      return;
    }
    try {
      const res = await fetch(`/api/locations/reverse?lat=${lat}&lng=${lng}`);
      const json = await res.json();
      if (json.success && json.data?.address) {
        setLocationLabel(json.data.address);
      } else {
        setLocationLabel(`Sivaganga District (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`);
      }
    } catch {
      setLocationLabel(`Sivaganga District (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`);
    }
  };

  const handleUseMyGPS = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg("Browser geolocation is not available on this device.");
      return;
    }
    setLocatingGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setIsLocationLocked(false);
        await updatePinnedLocation(lat, lng);
        setLocatingGPS(false);
      },
      () => {
        setLocatingGPS(false);
        setErrorMsg("Unable to fetch GPS location. Please drag the pin on the map instead.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const buildAnalysisSignature = (imgs: string[]) =>
    `${category}|${title.trim()}|${description.trim()}|${imgs.join(",")}`;

  const mismatchScore = aiAnalysis
    ? (aiAnalysis.mismatchScore ?? 100 - aiAnalysis.confidence)
    : 0;
  const isMismatchBlocked = Boolean(
    aiAnalysis && (aiAnalysis.verdict === "false_report" || mismatchScore > 50)
  );

  const runImageAnalysis = async (
    imgs: string[],
    metricsOverride?: ClientVisualMetrics | null
  ): Promise<ImageAnalysisResult | null> => {
    if (imgs.length === 0) {
      setAiAnalysis(null);
      setAnalyzedSignature("");
      return null;
    }
    setAnalyzingImage(true);
    try {
      const metrics = metricsOverride !== undefined
        ? metricsOverride
        : visualMetrics ?? (await extractVisualMetrics(imgs[0]));
      if (metrics && metrics !== visualMetrics) {
        setVisualMetrics(metrics);
      }
      const res = await fetch("/api/reports/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category: category || "other",
          imageUrls: imgs,
          visualMetrics: metrics,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAiAnalysis(json.data);
        setAnalyzedSignature(buildAnalysisSignature(imgs));
        return json.data as ImageAnalysisResult;
      }
    } catch (err) {
      console.error("Image analysis error:", err);
    } finally {
      setAnalyzingImage(false);
    }
    return null;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Check if adding these files would exceed the limit
    if (uploadedImages.length + files.length > 5) {
      setErrorMsg("Maximum 5 images allowed per report");
      return;
    }

    setUploading(true);
    setErrorMsg("");

    try {
      const firstFile = files[0];
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();
        if (result.success) {
          return result.url;
        } else {
          throw new Error(result.error || 'Upload failed');
        }
      });

      const urls = await Promise.all(uploadPromises);
      const nextImages = [...uploadedImages, ...urls];
      setUploadedImages(nextImages);

      const metrics = await extractVisualMetrics(nextImages[0], {
        name: firstFile.name,
        size: firstFile.size,
      });
      setVisualMetrics(metrics);
      await runImageAnalysis(nextImages, metrics);
    } catch (error: any) {
      console.error('Upload error:', error);
      setErrorMsg(error.message || 'Failed to upload images');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (index: number) => {
    const nextImages = uploadedImages.filter((_, i) => i !== index);
    setUploadedImages(nextImages);
    if (nextImages.length === 0) {
      setVisualMetrics(null);
      setAiAnalysis(null);
      setAnalyzedSignature("");
    } else if (index === 0) {
      void runImageAnalysis(nextImages, null);
    }
  };

  const handleContinueToReview = async () => {
    setErrorMsg("");
    if (uploadedImages.length === 0) {
      setErrorMsg(t("new_report_ai_require_photo"));
      return;
    }
    const currentSig = buildAnalysisSignature(uploadedImages);
    let latestAnalysis = aiAnalysis;
    if (!latestAnalysis || analyzedSignature !== currentSig) {
      latestAnalysis = await runImageAnalysis(uploadedImages);
    }
    const latestMismatch = latestAnalysis
      ? (latestAnalysis.mismatchScore ?? 100 - latestAnalysis.confidence)
      : 0;
    if (latestAnalysis && (latestAnalysis.verdict === "false_report" || latestMismatch > 50)) {
      setErrorMsg(t("new_report_ai_blocked_hint"));
      return;
    }
    setStep(3);
  };

  const handleSubmit = async () => {
    if (isMismatchBlocked) {
      setErrorMsg(t("new_report_ai_blocked_hint"));
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          severity,
          latitude,
          longitude,
          reporterId: isAnonymous ? undefined : (user?.id || "usr_citizen1"),
          isAnonymous: isAnonymous,
          mediaUrls: uploadedImages,
          aiVerification: aiAnalysis
            ? {
                verdict: aiAnalysis.verdict,
                confidence: aiAnalysis.confidence,
                mismatchScore,
                detectedScene: aiAnalysis.detectedScene,
                summary: aiAnalysis.summary,
              }
            : undefined,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setSubmittedId(json.data.id);
      } else {
        setErrorMsg(json.error || "Failed to submit report. Please try again.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submittedId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-6">
        <div className="inline-flex p-4 rounded-full bg-emerald-50 dark:bg-emerald-950/30">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--color-foreground)]">{t("new_report_success_title")}</h2>
        <p className="text-[var(--color-muted-foreground)] max-w-md mx-auto">
          {t("new_report_success_desc")}
        </p>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 max-w-sm mx-auto">
          <p className="text-sm text-[var(--color-muted-foreground)]">{t("new_report_tracking_id")}</p>
          <p className="text-lg font-bold text-[var(--color-foreground)] font-mono">{submittedId}</p>
          <p className="text-xs text-[var(--color-muted-foreground)] mt-2">{t("new_report_tracking_hint")}</p>
        </div>
        <div className="flex justify-center gap-3 mt-4">
          <button
            onClick={() => router.push("/reports")}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all"
          >
            {t("new_report_view_btn")}
          </button>
          <button
            onClick={() => {
              setSubmittedId("");
              setStep(1);
              setCategory("");
              setSeverity("");
              setTitle("");
              setDescription("");
              setLatitude(9.8483);
              setLongitude(78.4894);
              setLocationLabel("Sivaganga Bus Stand, Sivaganga Town");
              setIsLocationLocked(true);
              setUploadedImages([]);
              setVisualMetrics(null);
              setAiAnalysis(null);
              setAnalyzedSignature("");
            }}
            className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm font-semibold hover:bg-[var(--color-muted)] transition-all"
          >
            {t("new_report_another_btn")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-foreground)]">{t("new_report_title")}</h1>
        <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
          {t("new_report_subtitle")}
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Progress steps */}
      <div className="flex items-center gap-2">
        {[
          { num: 1, label: t("new_report_step_cat") },
          { num: 2, label: t("new_report_step_details") },
          { num: 3, label: t("new_report_step_review") },
        ].map((s, i) => (
          <div key={s.num} className="flex items-center gap-2 flex-1">
            <div className={cn(
              "flex items-center justify-center h-8 w-8 rounded-full text-sm font-bold transition-all shrink-0",
              step >= s.num
                ? "bg-indigo-600 text-white"
                : "bg-[var(--color-muted)] text-[var(--color-muted-foreground)]"
            )}>
              {step > s.num ? <CheckCircle2 className="h-4 w-4" /> : s.num}
            </div>
            <span className={cn("text-sm font-semibold hidden sm:block", step >= s.num ? "text-[var(--color-foreground)]" : "text-[var(--color-muted-foreground)]")}>
              {s.label}
            </span>
            {i < 2 && <ChevronRight className="h-4 w-4 text-[var(--color-muted-foreground)] shrink-0 ml-auto" />}
          </div>
        ))}
      </div>

      {/* Step 1: Category & Severity */}
      {step === 1 && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h2 className="text-base font-bold text-[var(--color-foreground)] mb-3">{t("new_report_select_cat")}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-xl border text-left transition-all",
                    category === cat.value
                      ? "bg-indigo-50 border-indigo-500 dark:bg-indigo-950/30 dark:border-indigo-400"
                      : "border-[var(--color-border)] hover:bg-[var(--color-muted)]"
                  )}
                >
                  <span className="p-2 rounded-lg bg-[var(--color-muted)] text-indigo-600 dark:text-indigo-400 shrink-0">
                    <cat.Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">{cat.label}</p>
                      {cat.sdg && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                          {cat.sdg}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">{cat.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {category && (
            <div className="animate-fade-in">
              <h2 className="text-base font-bold text-[var(--color-foreground)] mb-3">{t("new_report_select_urg")}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SEVERITIES.map(sev => (
                  <button
                    key={sev.value}
                    onClick={() => setSeverity(sev.value)}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all",
                      severity === sev.value
                        ? sev.color
                        : "border-[var(--color-border)] hover:bg-[var(--color-muted)]"
                    )}
                  >
                    <p className="text-sm font-bold capitalize">{sev.label}</p>
                    <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">{sev.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {category && severity && (
            <button
              onClick={() => setStep(2)}
              className="w-full px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              {t("new_report_continue_details")}
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <label className="block text-sm font-semibold text-[var(--color-foreground)] mb-1.5">
              {t("new_report_field_title")}
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={t("new_report_field_title_ph")}
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[var(--color-foreground)] mb-1.5">
              {t("new_report_field_desc")}
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={t("new_report_field_desc_ph")}
              rows={4}
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-y"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-sm font-semibold text-[var(--color-foreground)] flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-indigo-500" />
                <span>{t("new_report_location_pin")}</span>
              </label>
              <button
                type="button"
                onClick={() => setIsLocationLocked((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
                  isLocationLocked
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800"
                    : "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 shadow-sm"
                )}
              >
                {isLocationLocked ? (
                  <>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t("new_report_edit_pin")}</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    <span>{t("new_report_lock_pin")}</span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3.5 space-y-3">
              {!isLocationLocked && (
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="flex-1">
                      <LocationSearch
                        placeholder={t("new_report_search_place")}
                        value={locationLabel}
                        onChange={(loc) => {
                          if (loc) {
                            updatePinnedLocation(loc.latitude, loc.longitude, loc.name);
                          }
                        }}
                        onCoordinatesChange={(lat, lng) => updatePinnedLocation(lat, lng)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleUseMyGPS}
                      disabled={locatingGPS}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-semibold text-[var(--color-foreground)] transition-colors shrink-0"
                    >
                      <Crosshair className={cn("h-3.5 w-3.5 text-indigo-500", locatingGPS && "animate-spin")} />
                      <span>{locatingGPS ? t("new_report_locating") : t("new_report_use_gps")}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {SIVAGANGA_QUICK_AREAS.map((area) => (
                      <button
                        key={area.label}
                        type="button"
                        onClick={() => updatePinnedLocation(area.lat, area.lng, area.label)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-[var(--color-border)] bg-[var(--color-muted)]/70 hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-indigo-950/40 text-[var(--color-foreground)] transition-colors"
                      >
                        {area.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <LocationPicker
                latitude={latitude}
                longitude={longitude}
                locked={isLocationLocked}
                onChange={(lat, lng) => updatePinnedLocation(lat, lng)}
                dragHint={t("new_report_location_editing")}
                lockedHint={t("new_report_location_locked")}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--color-muted)] px-3 py-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--color-foreground)] flex items-center gap-1.5 truncate">
                    {isLocationLocked ? (
                      <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                    )}
                    <span className="truncate">{locationLabel}</span>
                  </p>
                  <p className="text-[10px] text-[var(--color-muted-foreground)] mt-0.5 font-mono">
                    {t("new_report_coords_label")}: {latitude.toFixed(5)}° N, {longitude.toFixed(5)}° E
                  </p>
                </div>
                <span
                  className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0",
                    isLocationLocked
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                  )}
                >
                  {isLocationLocked ? t("new_report_location_locked") : "Editing"}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-[var(--color-foreground)] mb-1.5 flex items-center gap-1.5">
              <Camera className="h-4 w-4 text-indigo-500" />
              <span>{t("new_report_photo_ev")}</span>
            </label>
            <div className="space-y-3">
              <div className="flex gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  disabled={uploading || uploadedImages.length >= 5}
                />
                <label
                  htmlFor="image-upload"
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed transition-all cursor-pointer",
                    uploading || uploadedImages.length >= 5
                      ? "border-[var(--color-border)] bg-[var(--color-muted)] opacity-50 cursor-not-allowed"
                      : "border-indigo-300 hover:border-indigo-500 hover:bg-indigo-50 dark:border-indigo-700 dark:hover:bg-indigo-950/30"
                  )}
                >
                  {uploading ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
                      <span className="text-sm font-semibold text-[var(--color-foreground)]">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 text-indigo-600" />
                      <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                        {uploadedImages.length >= 5 ? 'Max 5 images reached' : 'Upload Images'}
                      </span>
                    </>
                  )}
                </label>
              </div>

              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {uploadedImages.map((imageUrl, index) => (
                    <div key={index} className="relative group aspect-square">
                      <img
                        src={imageUrl}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg border border-[var(--color-border)]"
                      />
                      <button
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        type="button"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
                        {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[10px] text-[var(--color-muted-foreground)]">
                Required: Upload hazard photo evidence (JPEG, PNG, GIF, WebP · max 5 images, 5MB each).
              </p>

              {/* AI Image Verification Result */}
              {(analyzingImage || aiAnalysis) && (
                <div
                  className={cn(
                    "rounded-xl border p-3.5 space-y-2.5",
                    analyzingImage
                      ? "border-indigo-200 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/30"
                      : isMismatchBlocked
                        ? "border-red-500 bg-red-50 dark:border-red-700 dark:bg-red-950/50 shadow-sm"
                        : aiAnalysis?.verdict === "matched"
                          ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30"
                          : "border-amber-200 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className={cn("h-4 w-4 shrink-0", isMismatchBlocked ? "text-red-600 dark:text-red-400" : "text-indigo-600 dark:text-indigo-400")} />
                      <span className={cn("text-xs font-bold", isMismatchBlocked ? "text-red-800 dark:text-red-200" : "text-[var(--color-foreground)]")}>
                        {t("new_report_ai_title")}
                      </span>
                      {!analyzingImage && aiAnalysis && (
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                            isMismatchBlocked
                              ? "bg-red-600 text-white"
                              : aiAnalysis.verdict === "matched"
                                ? "bg-emerald-600 text-white"
                                : "bg-amber-500 text-white"
                          )}
                        >
                          {isMismatchBlocked
                            ? `${t("new_report_ai_false")} · ${mismatchScore}%`
                            : aiAnalysis.verdict === "matched"
                              ? `${t("new_report_ai_matched")} · ${aiAnalysis.confidence}%`
                              : `${t("new_report_ai_uncertain")} · ${aiAnalysis.confidence}%`}
                        </span>
                      )}
                    </div>

                    {uploadedImages.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        {isMismatchBlocked && (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold transition-colors"
                          >
                            <Upload className="h-3 w-3" />
                            <span>{t("new_report_ai_reupload")}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void runImageAnalysis(uploadedImages)}
                          disabled={analyzingImage}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[11px] font-semibold hover:bg-[var(--color-muted)] transition-colors disabled:opacity-50"
                        >
                          <RefreshCw className={cn("h-3 w-3", analyzingImage && "animate-spin")} />
                          <span>{t("new_report_ai_recheck")}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {analyzingImage ? (
                    <p className="text-xs text-indigo-700 dark:text-indigo-300">
                      {t("new_report_ai_analyzing")}
                    </p>
                  ) : (
                    aiAnalysis && (
                      <div className="space-y-2">
                        <p className={cn("text-xs font-medium", isMismatchBlocked ? "text-red-800 dark:text-red-200" : "text-[var(--color-foreground)]")}>
                          {aiAnalysis.summary}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted-foreground)]">
                          Detected scene: <span className="font-semibold text-[var(--color-foreground)]">{aiAnalysis.detectedScene}</span> · Engine: <span className="font-mono">{aiAnalysis.engine}</span>
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                          {aiAnalysis.checks.map((chk, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-1.5 text-[11px] rounded-lg bg-[var(--color-card)]/80 px-2.5 py-1.5 border border-[var(--color-border)]"
                            >
                              {chk.passed ? (
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0 mt-0.5" />
                              )}
                              <div>
                                <p className="font-semibold text-[var(--color-foreground)]">{chk.label}</p>
                                <p className="text-[10px] text-[var(--color-muted-foreground)]">{chk.detail}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                        {isMismatchBlocked && (
                          <div className="rounded-lg bg-red-100/90 dark:bg-red-900/40 border border-red-300 dark:border-red-700 px-3 py-2 text-xs font-semibold text-red-800 dark:text-red-200 flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                            <span>{t("new_report_ai_blocked_hint")}</span>
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-4">
            <input
              type="checkbox"
              id="anonymous"
              checked={isAnonymous}
              onChange={e => setIsAnonymous(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[var(--color-border)] text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <label htmlFor="anonymous" className="text-sm font-semibold text-[var(--color-foreground)] cursor-pointer">
                {t("new_report_anon_toggle")}
              </label>
              <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
                {t("new_report_anon_desc")}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm font-semibold hover:bg-[var(--color-muted)] transition-all"
            >
              {t("back")}
            </button>
            <button
              onClick={() => void handleContinueToReview()}
              disabled={!title || !description || uploadedImages.length === 0 || uploading || analyzingImage || (isMismatchBlocked && analyzedSignature === buildAnalysisSignature(uploadedImages))}
              className="flex-1 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {analyzingImage ? t("new_report_ai_analyzing") : t("new_report_continue_review")}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div className="space-y-5 animate-fade-in">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[var(--color-border)] bg-[var(--color-muted)]">
              <h2 className="text-sm font-bold text-[var(--color-foreground)]">{t("new_report_review_title")}</h2>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Category</p>
                  <p className="text-sm font-semibold text-[var(--color-foreground)] mt-1">
                    {(() => {
                      const selectedCat = CATEGORIES.find(c => c.value === category);
                      const CatIcon = selectedCat?.Icon;
                      return (
                        <span className="inline-flex items-center gap-1.5">
                          {CatIcon && <CatIcon className="h-4 w-4 text-indigo-500" />}
                          {selectedCat?.label}
                        </span>
                      );
                    })()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Severity</p>
                  <p className="text-sm font-semibold text-[var(--color-foreground)] mt-1 capitalize">{severity}</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Title</p>
                <p className="text-sm text-[var(--color-foreground)] mt-1 font-semibold">{title}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Description</p>
                <p className="text-sm text-[var(--color-foreground)] mt-1">{description}</p>
              </div>

              {uploadedImages.length > 0 && (
                <div>
                  <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Photo Evidence</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                    {uploadedImages.map((imageUrl, index) => (
                      <div key={index} className="relative aspect-square">
                        <img
                          src={imageUrl}
                          alt={`Evidence ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg border border-[var(--color-border)]"
                        />
                        <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
                          {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-[var(--color-muted-foreground)] mt-1.5">
                    {uploadedImages.length} image{uploadedImages.length !== 1 ? 's' : ''} attached as evidence
                  </p>
                  {aiAnalysis && (
                    <div className="mt-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)]/60 p-3 flex items-start gap-2">
                      <ShieldCheck className={cn(
                        "h-4 w-4 shrink-0 mt-0.5",
                        aiAnalysis.verdict === "matched" ? "text-emerald-600" : "text-amber-500"
                      )} />
                      <div className="text-xs">
                        <p className="font-semibold text-[var(--color-foreground)]">
                          {t("new_report_ai_title")}:{" "}
                          {aiAnalysis.verdict === "matched"
                            ? t("new_report_ai_matched")
                            : t("new_report_ai_uncertain")}{" "}
                          ({aiAnalysis.confidence}%)
                        </p>
                        <p className="text-[var(--color-muted-foreground)] mt-0.5">{aiAnalysis.summary}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">{t("new_report_location_pin")}</p>
                <p className="text-sm text-[var(--color-foreground)] mt-1 font-semibold flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{locationLabel}</span>
                </p>
                <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5 font-mono">
                  {latitude.toFixed(5)}° N, {longitude.toFixed(5)}° E
                </p>
              </div>

              <div>
                <p className="text-[10px] text-[var(--color-muted-foreground)] uppercase tracking-wider font-bold">Privacy Settings</p>
                <p className="text-sm text-[var(--color-foreground)] mt-1 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    {isAnonymous ? (
                      <>
                        <Lock className="h-4 w-4 text-amber-500" />
                        Anonymous Submission
                      </>
                    ) : (
                      <>
                        <User className="h-4 w-4 text-emerald-500" />
                        Public Identified Submission
                      </>
                    )}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-4">
            <div className="flex gap-2">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                {t("new_report_submitting_notice")}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm font-semibold hover:bg-[var(--color-muted)] transition-all"
            >
              {t("back")}
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || isMismatchBlocked || uploadedImages.length === 0}
              className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  {t("new_report_submitting")}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  {t("new_report_submit_btn")}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Mail, Lock, User, MapPin, CheckCircle, Flower2, Heart, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "citizen",
    wardId: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const WARDS = [
    { id: "ward_01", name: "Sivaganga Town" },
    { id: "ward_02", name: "Karaikudi" },
    { id: "ward_03", name: "Devakottai & Kalayarkoil" },
    { id: "ward_04", name: "Manamadurai & Thiruppuvanam" },
  ];

  const validateStep = () => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.name.trim()) newErrors.name = "Name is required";
      if (!formData.email.trim()) newErrors.email = "Email is required";
      if (!formData.password) newErrors.password = "Password is required";
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
      if (formData.password.length < 8) {
        newErrors.password = "Password must be at least 8 characters";
      }
    }

    if (step === 2) {
      if (!formData.role) newErrors.role = "Please select your role";
      if (!formData.wardId) newErrors.wardId = "Please select your ward";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep()) return;

    setLoading(true);
    setErrors({});

    const result = await register({
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      role: formData.role === "officer" ? "officer" : "citizen",
      wardId: formData.wardId,
    });

    setLoading(false);

    if (!result.success) {
      setErrors({ submit: result.error || "Registration failed. Please try again." });
      return;
    }

    router.push(`/login?registered=true&email=${encodeURIComponent(formData.email.trim().toLowerCase())}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      {/* Hero Section with Women Safety Theme */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob dark:bg-pink-900"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000 dark:bg-purple-900"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000 dark:bg-indigo-900"></div>
      </div>

      <div className="relative z-10 min-h-screen flex">
        {/* Left Side - Branding & Message */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-pink-600 via-purple-600 to-indigo-700 p-12 flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
              <span className="text-white text-2xl font-bold">{t("brand_name")}</span>
            </div>

            <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
              Join Our Safety<br/>
              Community
            </h1>

            <p className="text-pink-100 text-lg mb-8 leading-relaxed">
              Be part of Sivaganga District's civic safety initiative. Pin hazards, submit improvement ideas,
              and help create streets where everyone feels confident and secure.
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-pink-600" />
                </div>
                <div>
                  <p className="text-white font-semibold">Report Hazards</p>
                  <p className="text-pink-200 text-sm">Quickly flag safety concerns</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Heart className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-white font-semibold">Submit Civic Ideas</p>
                  <p className="text-pink-200 text-sm">Propose streetlighting, CCTV &amp; ramp upgrades</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-white font-semibold">Earn Recognition</p>
                  <p className="text-pink-200 text-sm">Rewards for making communities safer</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-white/80 text-sm">
            <p className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-pink-300 shrink-0" />
              <span>Empowering women through technology and community</span>
            </p>
          </div>
        </div>

        {/* Right Side - Registration Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
          <div className="absolute top-5 right-5 inline-flex items-center rounded-lg border border-pink-200 dark:border-purple-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-semibold transition-all",
                lang === "en"
                  ? "bg-purple-600 text-white shadow-xs"
                  : "text-gray-600 dark:text-gray-300"
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("ta")}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-semibold transition-all",
                lang === "ta"
                  ? "bg-purple-600 text-white shadow-xs"
                  : "text-gray-600 dark:text-gray-300"
              )}
            >
              தமிழ்
            </button>
          </div>
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <span className="text-purple-600 dark:text-purple-400 text-2xl font-bold">{t("brand_name")}</span>
            </div>

            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-pink-100 dark:border-purple-800">
              {/* Progress Indicator */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                    step >= 1 ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  )}>
                    {step > 1 ? <CheckCircle className="w-6 h-6" /> : "1"}
                  </div>
                  <div className={cn(
                    "flex-1 h-1 mx-2 rounded-full transition-all",
                    step > 1 ? "bg-gradient-to-r from-pink-500 to-purple-600" : "bg-gray-200 dark:bg-gray-700"
                  )}></div>
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                    step >= 2 ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  )}>
                    {step > 2 ? <CheckCircle className="w-6 h-6" /> : "2"}
                  </div>
                </div>
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {step === 1 ? "Create Account" : "Complete Profile"}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {step === 1 ? "Join our safety community" : "Help us personalize your experience"}
                  </p>
                </div>
              </div>

              {/* Step 1: Basic Information */}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900 dark:to-purple-900 rounded-full flex items-center justify-center">
                      <Flower2 className="w-12 h-12 text-pink-600 dark:text-pink-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your full name"
                        className={cn(
                          "w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all",
                          errors.name ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                        )}
                      />
                    </div>
                    {errors.name && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="your@email.com"
                        className={cn(
                          "w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all",
                          errors.email ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                        )}
                      />
                    </div>
                    {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="••••••••"
                        className={cn(
                          "w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all",
                          errors.password ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                        )}
                      />
                    </div>
                    {errors.password && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                        className={cn(
                          "w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all",
                          errors.confirmPassword ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                        )}
                      />
                    </div>
                    {errors.confirmPassword && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.confirmPassword}</p>}
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full py-4 px-6 rounded-xl font-semibold text-white shadow-lg transition-all bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Continue
                  </button>
                </div>
              )}

              {/* Step 2: Role and Location */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900 dark:to-purple-900 rounded-full flex items-center justify-center mx-auto">
                      <ShieldCheck className="w-10 h-10 text-pink-600 dark:text-pink-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      I want to join as:
                    </label>
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: "citizen" })}
                        className={cn(
                          "w-full p-4 rounded-xl border-2 transition-all text-left",
                          formData.role === "citizen"
                            ? "border-pink-500 bg-pink-50 dark:bg-pink-900/20"
                            : "border-gray-200 dark:border-gray-700 hover:border-pink-300"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-pink-100 dark:bg-pink-900 rounded-full flex items-center justify-center">
                            <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">Citizen</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Report hazards & plan safer routes</p>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: "officer" })}
                        className={cn(
                          "w-full p-4 rounded-xl border-2 transition-all text-left",
                          formData.role === "officer"
                            ? "border-pink-500 bg-pink-50 dark:bg-pink-900/20"
                            : "border-gray-200 dark:border-gray-700 hover:border-pink-300"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                            <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">Municipal Officer</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Review reports & coordinate safety improvements</p>
                          </div>
                        </div>
                      </button>
                    </div>
                    {errors.role && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.role}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Your Ward
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        value={formData.wardId}
                        onChange={(e) => setFormData({ ...formData, wardId: e.target.value })}
                        className={cn(
                          "w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all appearance-none",
                          errors.wardId ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                        )}
                      >
                        <option value="">Select your ward</option>
                        {WARDS.map(ward => (
                          <option key={ward.id} value={ward.id}>{ward.name}</option>
                        ))}
                      </select>
                    </div>
                    {errors.wardId && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.wardId}</p>}
                  </div>

                  {errors.submit && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-xs text-red-700 dark:text-red-300 font-medium">{errors.submit}</p>
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button
                      onClick={handleBack}
                      className="flex-1 py-4 px-6 rounded-xl font-semibold border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className={cn(
                        "flex-1 py-4 px-6 rounded-xl font-semibold text-white shadow-lg transition-all",
                        "bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500",
                        "hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]",
                        "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                      )}
                    >
                      {loading ? (
                        <div className="flex items-center justify-center gap-3">
                          <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                          Creating account...
                        </div>
                      ) : (
                        "Create Account"
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 text-center">
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Already have an account?{" "}
                  <Link href="/login" className="text-pink-600 dark:text-pink-400 font-semibold hover:text-pink-700 dark:hover:text-pink-300">
                    Sign in safely
                  </Link>
                </p>
              </div>
            </div>

            {/* Mobile Safety Message */}
            <div className="lg:hidden mt-8 text-center">
              <p className="text-purple-600 dark:text-purple-400 text-sm flex items-center justify-center gap-1.5">
                <Shield className="h-4 w-4 text-purple-500 shrink-0" />
                <span>Your safety matters to us</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

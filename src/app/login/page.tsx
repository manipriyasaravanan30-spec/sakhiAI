"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";
import { Shield, Mail, Lock, Flower2, Heart, Users, Sparkles, Zap } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [registeredNotice, setRegisteredNotice] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "true") {
      setRegisteredNotice(true);
    }
    const emailParam = params.get("email");
    if (emailParam) {
      setFormData((prev) => ({ ...prev, email: emailParam }));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(formData.email.trim(), formData.password);
      if (user) {
        if (user.role === "officer") {
          router.push("/admin");
        } else {
          router.push("/");
        }
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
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
              Safe Streets,<br />
              Stronger Community
            </h1>

            <p className="text-pink-100 text-lg mb-8 leading-relaxed">
              Join citizens across Sivaganga District who are making our streets safer together.
              Pin street hazards, submit infrastructure ideas, track resolution, and earn rewards.
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Heart className="w-6 h-6 text-pink-600" />
                </div>
                <div>
                  <p className="text-white font-semibold">Civic Safety First</p>
                  <p className="text-pink-200 text-sm">Pin exact hazard locations &amp; stay protected</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-white font-semibold">Community Powered</p>
                  <p className="text-pink-200 text-sm">Women helping women stay safe</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-white font-semibold">Earn Rewards</p>
                  <p className="text-pink-200 text-sm">Get recognized for making a difference</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-white/80 text-sm">
            <p className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-pink-300 shrink-0" />
              <span>Built with love for women's safety and empowerment</span>
            </p>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
          {/* Language Switcher on Auth page */}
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
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Flower2 className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {t("login_title")}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {t("login_subtitle")}
                </p>
              </div>

              {/* Quick Demo Access Bar */}
              <div className="mb-6 p-3 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 border border-purple-100 dark:border-purple-800/50">
                <p className="text-xs font-semibold text-purple-900 dark:text-purple-300 mb-2 text-center flex items-center justify-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>Instant Demo Credentials</span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setFormData({ email: "priya@gmail.com", password: "12345678" });
                      const user = await login("priya@gmail.com", "12345678");
                      if (user) router.push("/");
                    }}
                    className="flex flex-col items-center p-2 rounded-xl bg-white dark:bg-gray-700 border border-pink-200 dark:border-pink-800 text-left hover:border-pink-500 hover:shadow-xs transition-all cursor-pointer"
                  >
                    <span className="text-xs font-bold text-pink-700 dark:text-pink-300">Priya</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400">Citizen</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setFormData({ email: "rajesh@gmail.com", password: "12345678" });
                      const user = await login("rajesh@gmail.com", "12345678");
                      if (user) router.push("/admin");
                    }}
                    className="flex flex-col items-center p-2 rounded-xl bg-white dark:bg-gray-700 border border-indigo-200 dark:border-indigo-800 text-left hover:border-indigo-500 hover:shadow-xs transition-all cursor-pointer"
                  >
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Rajesh Kumar</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400">Ward Officer</span>
                  </button>
                </div>
              </div>

              {registeredNotice && (
                <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                  <p className="text-sm text-emerald-800 dark:text-emerald-200 font-medium">
                    Account created successfully! Please sign in with your email and password.
                  </p>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t("login_email")}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="your@email.com"
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t("login_password")}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={cn(
                    "w-full py-4 px-6 rounded-xl font-semibold text-white shadow-lg transition-all",
                    "bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500",
                    "hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  )}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      Signing in...
                    </div>
                  ) : (
                    t("login_submit")
                  )}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {t("login_no_account")}{" "}
                  <Link href="/register" className="text-pink-600 dark:text-pink-400 font-semibold hover:text-pink-700 dark:hover:text-pink-300">
                    {t("login_register_link")}
                  </Link>
                </p>
              </div>
            </div>

            {/* Mobile Safety Message */}
            <div className="lg:hidden mt-8 text-center">
              <p className="text-purple-600 dark:text-purple-400 text-sm flex items-center justify-center gap-1.5">
                <Shield className="h-4 w-4 text-purple-500 shrink-0" />
                <span>Your safety is our priority</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

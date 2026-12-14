"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useLanguage, type TranslationKey } from "@/lib/i18n";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import {
  Home,
  FileText,
  AlertTriangle,
  LayoutDashboard,
  ClipboardList,
  Lightbulb,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Shield,
  Users,
  Gift,
  LogIn,
  LogOut,
  Check,
  RefreshCw,
  Languages,
} from "lucide-react";

const citizenNavItems: Array<{ href: string; labelKey: TranslationKey; icon: typeof Home }> = [
  { href: "/", labelKey: "nav_home", icon: Home },
  { href: "/reports", labelKey: "nav_my_reports", icon: FileText },
  { href: "/reports/new", labelKey: "nav_report_issue", icon: AlertTriangle },
  { href: "/recommendations/new", labelKey: "nav_submit_idea", icon: Lightbulb },
  { href: "/rewards", labelKey: "nav_rewards", icon: Gift },
];

const adminNavItems: Array<{ href: string; labelKey: TranslationKey; icon: typeof Home }> = [
  { href: "/admin", labelKey: "nav_dashboard", icon: LayoutDashboard },
  { href: "/admin/reports", labelKey: "nav_reports_queue", icon: ClipboardList },
  {
    href: "/admin/recommendations",
    labelKey: "nav_recommendations",
    icon: Lightbulb,
  },
];

export function AppNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isOfficer, isAuthenticated, switchRole } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();

  // Hide navbar on full-screen login and register pages
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  // Navigation items based on user role
  const navItems = isOfficer ? adminNavItems : citizenNavItems;

  const roleLabel = user?.role === "officer" ? t("nav_role_officer") : t("nav_role_citizen");

  const handleDemoSwitch = (role: "citizen" | "officer") => {
    switchRole(role);
    setUserMenuOpen(false);
    setDemoMenuOpen(false);
    setMobileMenuOpen(false);
    if (role === "officer") {
      router.push("/admin");
    } else {
      router.push("/");
    }
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    router.push("/login");
  };

  return (
    <>
      {/* Accessibility Skip Link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 glass border-b border-[var(--color-border)] backdrop-blur-md bg-[var(--color-card)]/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 shadow-md group-hover:shadow-lg transition-shadow">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent leading-none">
                    {t("brand_name")}
                  </h1>
                  <p className="text-[10px] leading-none text-[var(--color-muted-foreground)] mt-0.5">
                    {t("brand_tagline")}
                  </p>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    target={item.href.endsWith(".html") ? "_blank" : undefined}
                    rel={item.href.endsWith(".html") ? "noopener noreferrer" : undefined}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 font-semibold shadow-xs"
                        : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {t(item.labelKey)}
                  </Link>
                );
              })}
            </nav>

            {/* Right Side Controls */}
            <div className="flex items-center gap-2">
              {/* Language Toggle (English <-> Tamil) */}
              <div
                className="inline-flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)]/60 p-0.5"
                role="group"
                aria-label="Language switch"
              >
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={cn(
                    "px-2 py-1 rounded-md text-xs font-semibold transition-all",
                    lang === "en"
                      ? "bg-[var(--color-card)] text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                  )}
                  title={t("switch_to_english")}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang("ta")}
                  className={cn(
                    "px-2 py-1 rounded-md text-xs font-semibold transition-all",
                    lang === "ta"
                      ? "bg-[var(--color-card)] text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                  )}
                  title={t("switch_to_tamil")}
                >
                  தமிழ்
                </button>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 rounded-lg text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-muted)] transition-all"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>

              {/* Unauthenticated Controls */}
              {!isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {/* Quick Demo Switcher Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted)] transition-all shadow-xs"
                      aria-expanded={demoMenuOpen}
                      aria-haspopup="true"
                    >
                      <Users className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>{t("nav_demo_login")}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-[var(--color-muted-foreground)]" />
                    </button>

                    {demoMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setDemoMenuOpen(false)}
                        />
                        <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-xl z-50 animate-in fade-in-50 zoom-in-95 p-2">
                          <div className="px-3 py-1.5 border-b border-[var(--color-border)] mb-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                              {t("nav_instant_demo_roles")}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDemoSwitch("citizen")}
                            className="w-full flex items-start gap-3 p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-left transition-all group"
                          >
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 shadow-xs">
                              P
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-[var(--color-foreground)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                Priya
                              </p>
                              <p className="text-[10px] text-[var(--color-muted-foreground)]">
                                {t("nav_citizen_profile")}
                              </p>
                            </div>
                          </button>
                          <button
                            onClick={() => handleDemoSwitch("officer")}
                            className="w-full flex items-start gap-3 p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-left transition-all group"
                          >
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 shadow-xs">
                              RK
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-[var(--color-foreground)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                Rajesh Kumar
                              </p>
                              <p className="text-[10px] text-[var(--color-muted-foreground)]">
                                {t("nav_officer_profile")}
                              </p>
                            </div>
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Prominent Sign In Link */}
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white text-xs font-semibold shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>{t("nav_sign_in")}</span>
                  </Link>
                </div>
              ) : (
                /* Authenticated User Menu */
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--color-muted)] transition-all border border-[var(--color-border)]/60"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                  >
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-xs">
                      {user?.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("") || "U"}
                    </div>
                    <div className="hidden sm:block text-left">
                      <p className="text-xs font-semibold leading-none text-[var(--color-foreground)]">
                        {user?.name || "User"}
                      </p>
                      <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                        {roleLabel}
                      </p>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-[var(--color-muted-foreground)]" />
                  </button>

                  {/* Dropdown Menu */}
                  {userMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-xl z-50 animate-in fade-in-50 zoom-in-95 overflow-hidden">
                        {/* Current User Header */}
                        <div className="p-3 border-b border-[var(--color-border)] bg-[var(--color-muted)]/30">
                          <p className="text-xs font-bold text-[var(--color-foreground)]">
                            {user?.name}
                          </p>
                          <p className="text-[11px] text-[var(--color-muted-foreground)] truncate">
                            {user?.email}
                          </p>
                          <div className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {roleLabel}
                          </div>
                        </div>

                        {/* Role Switcher */}
                        <div className="p-2 border-b border-[var(--color-border)]">
                          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] flex items-center gap-1">
                            <RefreshCw className="h-3 w-3" />
                            {t("nav_switch_role")}
                          </p>
                          <button
                            onClick={() => handleDemoSwitch("citizen")}
                            className={cn(
                              "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all",
                              user?.role === "citizen"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold"
                                : "text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                            )}
                          >
                            <span>Priya ({t("nav_role_citizen")})</span>
                            {user?.role === "citizen" && <Check className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            onClick={() => handleDemoSwitch("officer")}
                            className={cn(
                              "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all",
                              user?.role === "officer"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold"
                                : "text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                            )}
                          >
                            <span>Rajesh Kumar ({t("nav_role_officer")})</span>
                            {user?.role === "officer" && <Check className="h-3.5 w-3.5" />}
                          </button>
                        </div>

                        {/* Actions */}
                        <div className="p-1">
                          <Link
                            href="/login"
                            onClick={() => setUserMenuOpen(false)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[var(--color-foreground)] hover:bg-[var(--color-muted)] transition-all"
                          >
                            <LogIn className="h-3.5 w-3.5 text-[var(--color-muted-foreground)]" />
                            <span>{t("nav_switch_account")}</span>
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all text-left"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            <span>{t("nav_logout")}</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Mobile Menu Toggle Button */}
              <button
                className="md:hidden p-2 rounded-lg hover:bg-[var(--color-muted)] text-[var(--color-foreground)]"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-card)] animate-in fade-in-50">
            <nav className="px-4 py-3 space-y-1" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    target={item.href.endsWith(".html") ? "_blank" : undefined}
                    rel={item.href.endsWith(".html") ? "noopener noreferrer" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                      isActive
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold"
                        : "text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {t(item.labelKey)}
                  </Link>
                );
              })}

              {/* Mobile Language Switcher */}
              <div className="pt-2 pb-1 flex items-center justify-between px-3">
                <span className="text-xs font-medium text-[var(--color-muted-foreground)] flex items-center gap-1.5">
                  <Languages className="h-3.5 w-3.5" />
                  EN / தமிழ்
                </span>
                <div className="inline-flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)]/60 p-0.5">
                  <button
                    type="button"
                    onClick={() => setLang("en")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-semibold transition-all",
                      lang === "en"
                        ? "bg-[var(--color-card)] text-indigo-600 dark:text-indigo-400 shadow-xs"
                        : "text-[var(--color-muted-foreground)]"
                    )}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang("ta")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-semibold transition-all",
                      lang === "ta"
                        ? "bg-[var(--color-card)] text-indigo-600 dark:text-indigo-400 shadow-xs"
                        : "text-[var(--color-muted-foreground)]"
                    )}
                  >
                    தமிழ்
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--color-border)] space-y-2">
                {!isAuthenticated ? (
                  <>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDemoSwitch("citizen")}
                        className="flex-1 text-center py-2 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-xs font-semibold"
                      >
                        {t("nav_citizen_demo")}
                      </button>
                      <button
                        onClick={() => handleDemoSwitch("officer")}
                        className="flex-1 text-center py-2 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-xs font-semibold"
                      >
                        {t("nav_officer_demo")}
                      </button>
                    </div>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white text-sm font-semibold shadow-sm"
                    >
                      <LogIn className="h-4 w-4" />
                      <span>{t("nav_sign_in")}</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <div className="px-3 py-1 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-[var(--color-foreground)]">{user?.name}</p>
                        <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">{roleLabel}</p>
                      </div>
                      <button
                        onClick={() => handleDemoSwitch(user?.role === "officer" ? "citizen" : "officer")}
                        className="text-[11px] px-2 py-1 rounded-md border border-[var(--color-border)] bg-[var(--color-muted)] font-medium text-[var(--color-foreground)]"
                      >
                        {user?.role === "officer" ? t("nav_switch_to_citizen") : t("nav_switch_to_officer")}
                      </button>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t("nav_logout")}</span>
                    </button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

export function RoleBasedRedirect({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isAuthReady } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthReady) {
      return;
    }

    const isPublicRoute =
      pathname === "/login" ||
      pathname === "/register";

    // 1. If not authenticated, require login for all application routes
    if (!isAuthenticated) {
      if (!isPublicRoute) {
        router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      }
      return;
    }

    // 2. If authenticated and visiting login or register, route into the application
    if (pathname === "/login" || pathname === "/register") {
      if (user?.role === "officer") {
        router.replace("/admin");
      } else {
        router.replace("/");
      }
      return;
    }

    // 3. Citizens cannot access /admin
    if (user?.role === "citizen" && pathname.startsWith("/admin")) {
      router.replace("/");
      return;
    }
  }, [user, isAuthenticated, isAuthReady, pathname, router]);

  const isPublicRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/presentation";

  // Public routes (like /login) render immediately on SSR and client without waiting
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // For protected internal routes, wait until auth state is resolved before rendering
  if (!isAuthReady || !isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
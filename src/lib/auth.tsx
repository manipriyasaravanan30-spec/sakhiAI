"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { UserRole } from "@/lib/schemas";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  wardId?: string;
  departmentId?: string;
  mobilityProfile: string;
  avatarUrl?: string;
}

const DEMO_USERS: Record<string, DemoUser> = {
  citizen: {
    id: "usr_citizen1",
    name: "Priya",
    email: "priya@gmail.com",
    role: "citizen",
    mobilityProfile: "standard",
  },
  officer: {
    id: "usr_officer1",
    name: "Rajesh Kumar",
    email: "rajesh@gmail.com",
    role: "officer",
    wardId: "ward_02",
    departmentId: "dept_elec",
    mobilityProfile: "standard",
  },
};

// Mock credentials storage
const MOCK_CREDENTIALS: Record<string, { password: string; userKey: string }> = {
  "priya@gmail.com": { password: "12345678", userKey: "citizen" },
  "rajesh@gmail.com": { password: "12345678", userKey: "officer" },
};

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: "citizen" | "officer";
  wardId: string;
}

interface AuthContextType {
  user: DemoUser | null;
  login: (email: string, password: string) => Promise<DemoUser | null>;
  register: (input: RegisterInput) => Promise<{ success: boolean; error?: string; user?: DemoUser }>;
  loginAsDemoUser: (role: "citizen" | "officer") => DemoUser;
  switchRole: (role: "citizen" | "officer") => DemoUser;
  logout: () => void;
  isAuthenticated: boolean;
  isOfficer: boolean;
  isCitizen: boolean;
  isAuthReady: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Check for existing session on mount
  React.useEffect(() => {
    try {
      const storedUser = localStorage.getItem("sakihai_user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed && (parsed.role === "citizen" || parsed.role === "officer")) {
          setCurrentUser(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to parse stored user from localStorage", e);
    } finally {
      setIsAuthReady(true);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<DemoUser | null> => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        const user: DemoUser = json.data;
        setCurrentUser(user);
        localStorage.setItem("sakihai_user", JSON.stringify(user));
        return user;
      }
      if (res.status === 401 || res.status === 400 || res.status === 404) {
        return null;
      }
    } catch {
      // Fallback to offline demo credentials only if API is unreachable
    }

    const credentials = MOCK_CREDENTIALS[cleanEmail];
    if (credentials && credentials.password === password) {
      const user = DEMO_USERS[credentials.userKey];
      setCurrentUser(user);
      localStorage.setItem("sakihai_user", JSON.stringify(user));
      return user;
    }
    return null;
  }, []);

  const register = useCallback(
    async (input: RegisterInput): Promise<{ success: boolean; error?: string; user?: DemoUser }> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          return { success: false, error: json.error || "Registration failed" };
        }
        return { success: true, user: json.data };
      } catch {
        return { success: false, error: "Network error during registration" };
      }
    },
    []
  );

  const loginAsDemoUser = useCallback((role: "citizen" | "officer"): DemoUser => {
    const user = DEMO_USERS[role];
    setCurrentUser(user);
    localStorage.setItem("sakihai_user", JSON.stringify(user));
    return user;
  }, []);

  const switchRole = useCallback((role: "citizen" | "officer"): DemoUser => {
    const user = DEMO_USERS[role];
    setCurrentUser(user);
    localStorage.setItem("sakihai_user", JSON.stringify(user));
    return user;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem("sakihai_user");
  }, []);

  const value: AuthContextType = {
    user: currentUser,
    login,
    register,
    loginAsDemoUser,
    switchRole,
    logout,
    isAuthenticated: !!currentUser,
    isOfficer: currentUser?.role === "officer",
    isCitizen: currentUser?.role === "citizen",
    isAuthReady,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export { DEMO_USERS, MOCK_CREDENTIALS };

"use client";

import { usePathname } from "next/navigation";
import { EmergencyPanel } from "./emergency-panel";

export function CitizenSOSPanel() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  return <EmergencyPanel />;
}

"use client";

import dynamic from "next/dynamic";
import type { LocationPickerMapProps } from "./location-picker-map";

const DynamicLocationPickerMap = dynamic(() => import("./location-picker-map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 sm:h-72 rounded-xl border border-[var(--color-border)] bg-slate-100 dark:bg-slate-900 flex flex-col items-center justify-center gap-2 text-xs text-[var(--color-muted-foreground)]">
      <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      <span>Loading Map...</span>
    </div>
  ),
});

export default function LocationPicker(props: LocationPickerMapProps) {
  return <DynamicLocationPickerMap {...props} />;
}

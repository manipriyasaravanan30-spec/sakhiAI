"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import "leaflet/dist/leaflet.css";

function createPinIcon(L: any, isLockedState: boolean) {
  return L.divIcon({
    className: "custom-location-picker-pin",
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-14px);cursor:${isLockedState ? "default" : "grab"};">
        <div style="
          width:34px;
          height:34px;
          border-radius:9999px;
          background:${isLockedState ? "#059669" : "#4f46e5"};
          border:3px solid #ffffff;
          box-shadow:0 6px 16px rgba(0,0,0,0.35), 0 0 0 4px ${isLockedState ? "rgba(5,150,105,0.28)" : "rgba(79,70,229,0.32)"};
          display:flex;
          align-items:center;
          justify-content:center;
          color:#ffffff;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
        <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${isLockedState ? "#059669" : "#4f46e5"};margin-top:-2px;"></div>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 36],
  });
}

export interface LocationPickerMapProps {
  latitude: number;
  longitude: number;
  locked: boolean;
  onChange: (lat: number, lng: number) => void;
  dragHint?: string;
  lockedHint?: string;
}

export default function LocationPickerMap({
  latitude,
  longitude,
  locked,
  onChange,
  dragHint = "Drag pin or click map to set location",
  lockedHint = "Location locked",
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const onChangeRef = useRef(onChange);
  const lockedRef = useRef(locked);

  const { theme } = useTheme();
  const [leafletReady, setLeafletReady] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    lockedRef.current = locked;
  }, [locked]);

  // 1. Dynamically load Leaflet on client
  useEffect(() => {
    if (typeof window !== "undefined") {
      import("leaflet").then((leaflet) => {
        LRef.current = leaflet;
        setLeafletReady(true);
      });
    }
  }, []);

  // 2. Initialize map and draggable pin marker
  useEffect(() => {
    if (!leafletReady || !containerRef.current || mapRef.current) return;
    const L = LRef.current;

    const cartoKey = process.env.NEXT_PUBLIC_CARTO_API_KEY;
    const isDark = theme === "dark";
    const tileUrl = cartoKey
      ? isDark
        ? `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${cartoKey}`
        : `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${cartoKey}`
      : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

    const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 15,
      zoomControl: true,
    });

    L.tileLayer(tileUrl, { attribution, maxZoom: 19 }).addTo(map);

    const marker = L.marker([latitude, longitude], {
      draggable: !locked,
      icon: createPinIcon(L, locked),
    }).addTo(map);

    marker.on("dragend", () => {
      if (lockedRef.current) return;
      const pos = marker.getLatLng();
      onChangeRef.current(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    map.on("click", (e: any) => {
      if (lockedRef.current) return;
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      marker.setLatLng([lat, lng]);
      onChangeRef.current(lat, lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      try {
        map.off();
        map.remove();
      } catch {
        // Ignore cleanup errors
      }
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [leafletReady]);

  // 3. Sync coordinates & lock state changes to marker and map
  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !LRef.current) return;
    const L = LRef.current;
    const map = mapRef.current;
    const marker = markerRef.current;

    const current = marker.getLatLng();
    if (Math.abs(current.lat - latitude) > 0.00001 || Math.abs(current.lng - longitude) > 0.00001) {
      marker.setLatLng([latitude, longitude]);
      map.panTo([latitude, longitude], { animate: true });
    }

    if (marker.dragging) {
      if (locked) {
        marker.dragging.disable();
      } else {
        marker.dragging.enable();
      }
    }

    marker.setIcon(createPinIcon(L, locked));
  }, [latitude, longitude, locked]);

  return (
    <div className="relative w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-[var(--color-border)] bg-slate-100 dark:bg-slate-900">
      {!leafletReady && (
        <div className="absolute inset-0 flex items-center justify-center z-20 text-xs text-[var(--color-muted-foreground)]">
          Loading Leaflet map...
        </div>
      )}
      <div
        className={`absolute top-2.5 left-2.5 z-[500] px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm backdrop-blur-md border ${
          locked
            ? "bg-emerald-600/90 text-white border-emerald-400"
            : "bg-white/95 dark:bg-slate-900/95 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
        }`}
      >
        {locked ? `✓ ${lockedHint}` : dragHint}
      </div>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}

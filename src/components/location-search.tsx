"use client";

import { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LocationSuggestion {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

interface LocationSearchProps {
  placeholder?: string;
  label?: string;
  value?: string;
  onChange?: (location: LocationSuggestion | null) => void;
  onCoordinatesChange?: (lat: number, lng: number) => void;
  className?: string;
  disabled?: boolean;
  debounceMs?: number;
  recentLocations?: LocationSuggestion[];
}

export default function LocationSearch({
  placeholder = "Search location...",
  label,
  value,
  onChange,
  onCoordinatesChange,
  className,
  disabled = false,
  debounceMs = 300,
  recentLocations = []
}: LocationSearchProps) {
  const [query, setQuery] = useState(value || "");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false); // Track if user has interacted

  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Handle input change with debouncing
  useEffect(() => {
    // Don't auto-search on initial render or when value is set programmatically
    if (!hasInteracted) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setLoading(true);
    setError(null);

    debounceRef.current = setTimeout(async () => {
      try {
        // First try Google Maps search
        const googleResponse = await fetch(`/api/locations/google?q=${encodeURIComponent(query)}`);
        const googleJson = await googleResponse.json();

        let apiSuggestions: LocationSuggestion[] = [];

        if (googleJson.success && googleJson.data.length > 0) {
          apiSuggestions = googleJson.data;
        } else {
          // Fallback to database search if Nominatim fails
          const dbResponse = await fetch(`/api/locations?q=${encodeURIComponent(query)}`);
          const dbJson = await dbResponse.json();

          if (dbJson.success && dbJson.data.length > 0) {
            apiSuggestions = dbJson.data;
          }
        }

        // Combine with recent locations, removing duplicates
        const allSuggestions = [
          ...recentLocations.filter(loc =>
            loc.name.toLowerCase().includes(query.toLowerCase()) ||
            loc.address.toLowerCase().includes(query.toLowerCase())
          ),
          ...apiSuggestions.filter((loc: LocationSuggestion) =>
            !recentLocations.some(recent => recent.id === loc.id)
          )
        ];

        setSuggestions(allSuggestions.slice(0, 5));
        setShowSuggestions(true);
        // Close other dropdowns
        window.dispatchEvent(new CustomEvent('close-location-dropdowns'));
      } catch (err) {
        console.error('Location search error:', err);

        // Try database as ultimate fallback
        try {
          const dbResponse = await fetch(`/api/locations?q=${encodeURIComponent(query)}`);
          const dbJson = await dbResponse.json();

          if (dbJson.success && dbJson.data.length > 0) {
            const allSuggestions = [
              ...recentLocations.filter(loc =>
                loc.name.toLowerCase().includes(query.toLowerCase()) ||
                loc.address.toLowerCase().includes(query.toLowerCase())
              ),
              ...dbJson.data.filter((loc: LocationSuggestion) =>
                !recentLocations.some(recent => recent.id === loc.id)
              )
            ];

            setSuggestions(allSuggestions.slice(0, 5));
            setShowSuggestions(true);
          } else {
            setError('Failed to search locations');
            setSuggestions([]);
          }
        } catch (dbErr) {
          setError('Failed to search locations');
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, debounceMs, recentLocations, hasInteracted]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    // Close all other location dropdowns when this one opens
    const closeOtherDropdowns = (event: Event) => {
      if (showSuggestions && searchRef.current && !searchRef.current.contains(event.target as Node)) {
        // Dispatch custom event to close other dropdowns
        window.dispatchEvent(new CustomEvent('close-location-dropdowns'));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('close-location-dropdowns', closeOtherDropdowns as any);

    // Listen for close events from other dropdowns
    const handleCloseEvent = () => {
      setShowSuggestions(false);
    };
    document.addEventListener('close-location-dropdowns', handleCloseEvent);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('close-location-dropdowns', closeOtherDropdowns as any);
      document.removeEventListener('close-location-dropdowns', handleCloseEvent);
    };
  }, []);

  const handleSelectLocation = (location: LocationSuggestion) => {
    setQuery(location.name);
    setShowSuggestions(false);
    onChange?.(location);
    onCoordinatesChange?.(location.latitude, location.longitude);
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    onChange?.(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div ref={searchRef} className={cn("relative", className)}>
      {label && (
        <label className="block text-sm font-medium text-[var(--color-foreground)] mb-1.5">
          {label}
        </label>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted-foreground)]" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHasInteracted(true); // Mark as user interaction
          }}
          onFocus={() => {
            setHasInteracted(true); // Mark as user interaction
            // Only show suggestions on focus if user has typed something
            if (query.length >= 3 && hasInteracted) {
              setShowSuggestions(true);
            }
          }}
          onBlur={() => {
            // Delay hiding to allow clicking on suggestions
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            "w-full pl-10 pr-10 py-2.5 rounded-lg border border-[var(--color-border)]",
            "bg-[var(--color-card)] text-[var(--color-foreground)] text-sm",
            "focus:ring-2 focus:ring-indigo-500 outline-none transition-all",
            "placeholder:text-[var(--color-muted-foreground)]",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error && "border-red-500 focus:ring-red-500"
          )}
        />

        {query && !disabled && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {loading && (
          <div className="absolute right-10 top-1/2 -translate-y-1/2">
            <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              onClick={() => handleSelectLocation(suggestion)}
              className="w-full px-4 py-3 text-left hover:bg-[var(--color-muted)] transition-colors border-b border-[var(--color-border)] last:border-b-0"
            >
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-indigo-500 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-foreground)] truncate">
                    {suggestion.name}
                  </p>
                  <p className="text-xs text-[var(--color-muted-foreground)] truncate mt-0.5">
                    {suggestion.address}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
 )}

      {/* Recent Locations */}
      {showSuggestions && suggestions.length === 0 && query.length >= 3 && !loading && recentLocations.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg shadow-lg">
          <div className="px-4 py-2 text-xs font-medium text-[var(--color-muted-foreground)] bg-[var(--color-muted)]">
            Recent Locations
          </div>
          {recentLocations.slice(0, 3).map((location) => (
            <button
              key={location.id}
              onClick={() => handleSelectLocation(location)}
              className="w-full px-4 py-3 text-left hover:bg-[var(--color-muted)] transition-colors border-b border-[var(--color-border)] last:border-b-0"
            >
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-indigo-500 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-foreground)] truncate">
                    {location.name}
                  </p>
                  <p className="text-xs text-[var(--color-muted-foreground)] truncate mt-0.5">
                    {location.address}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
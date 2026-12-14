interface NominatimSearchResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address: {
    city?: string;
    town?: string;
    village?: string;
    state_district?: string;
    state: string;
    country: string;
    postcode?: string;
    road?: string;
    [key: string]: any;
  };
  boundingbox: [string, string, string, string]; // [minLat, maxLat, minLon, maxLon]
}

export interface LocationSuggestion {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  boundingbox?: {
    minLat: number;
    maxLat: number;
    minLon: number;
    maxLon: number;
  };
}

// Sivaganga District approximate bounding box to filter search results
const SIVAGANGA_BOUNDS = {
  minLat: 9.55,
  maxLat: 10.28,
  minLon: 78.12,
  maxLon: 78.95,
};

/**
 * Search for locations using Nominatim (OpenStreetMap) geocoding API
 * Results are filtered to Sivaganga District areas for relevance
 */
export async function searchLocations(query: string): Promise<LocationSuggestion[]> {
  if (!query || query.length < 3) {
    return [];
  }

  try {
    // Try multiple search strategies for better Sivaganga District coverage
    const searchQueries = [
      query, // Original query
      query + ' Sivaganga District', // Add district context
      query + ' Sivaganga', // Add district HQ context
      query + ' Karaikudi', // Add major municipal hub context
      query + ' Tamil Nadu', // Add state context
    ];

    let allResults: LocationSuggestion[] = [];

    // Try each query variation until we get results
    for (const searchQuery of searchQueries) {
      if (allResults.length >= 5) break; // Already have enough results

      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=10&addressdetails=1&countrycodes=in`;

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'SAKHIAI-Route-Planner',
          'Accept-Language': 'en-IN,en',
        },
      });

      if (!response.ok) continue; // Try next query variation

      const results: NominatimSearchResult[] = await response.json();

      // Filter and transform results
      const suggestions: LocationSuggestion[] = results
        .filter(result => {
          const lat = parseFloat(result.lat);
          const lon = parseFloat(result.lon);

          // Filter to Sivaganga District area (with generous padding)
          const inSivagangaArea = lat >= SIVAGANGA_BOUNDS.minLat - 0.1 && lat <= SIVAGANGA_BOUNDS.maxLat + 0.1 &&
                             lon >= SIVAGANGA_BOUNDS.minLon - 0.1 && lon <= SIVAGANGA_BOUNDS.maxLon + 0.1;

          // Also include if the query matches important Sivaganga District location names
          const displayLower = result.display_name.toLowerCase();
          const hasImportantKeyword =
            displayLower.includes('sivaganga') ||
            displayLower.includes('sivagangai') ||
            displayLower.includes('karaikudi') ||
            displayLower.includes('devakottai') ||
            displayLower.includes('manamadurai') ||
            displayLower.includes('kalayarkoil') ||
            displayLower.includes('thiruppathur') ||
            displayLower.includes('tirupattur') ||
            displayLower.includes('ilayangudi') ||
            displayLower.includes('singampunari') ||
            displayLower.includes('thiruppuvanam') ||
            displayLower.includes('keezhadi');

          return inSivagangaArea || hasImportantKeyword;
        })
        .map(result => ({
          id: `nominatim-${result.place_id}`,
          name: extractLocationName(result),
          address: formatAddress(result),
          latitude: parseFloat(result.lat),
          longitude: parseFloat(result.lon),
          boundingbox: {
            minLat: parseFloat(result.boundingbox[0]),
            maxLat: parseFloat(result.boundingbox[1]),
            minLon: parseFloat(result.boundingbox[2]),
            maxLon: parseFloat(result.boundingbox[3]),
          },
        }));

      // Add unique results
      for (const suggestion of suggestions) {
        if (!allResults.some(existing => existing.id === suggestion.id)) {
          allResults.push(suggestion);
        }
      }

      // If we got good results, don't try other query variations
      if (allResults.length >= 3) break;
    }

    return allResults.slice(0, 5); // Return top 5 results
  } catch (error: any) {
    console.error('Error searching locations:', error);
    // Return empty array on error to avoid breaking UI
    return [];
  }
}

/**
 * Reverse geocode coordinates to get address
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en-IN`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'SAKHIAI-Route-Planner',
      },
    });

    if (!response.ok) {
      throw new Error(`Nominatim reverse geocode error: ${response.status}`);
    }

    const result: any = await response.json();

    if (result.error) {
      return `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    }

    return extractLocationName(result);
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    return `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  }
}

/**
 * Extract a concise location name from Nominatim result
 */
function extractLocationName(result: NominatimSearchResult): string {
  const address = result.address;

  // Try to find the most specific meaningful name
  if (address.road) {
    const parts = [address.road];
    if (address.shop || address.building) {
      parts.unshift(address.shop || address.building);
    }
    if (address.city || address.town || address.village) {
      parts.push(address.city || address.town || address.village || 'Sivaganga');
    }
    return parts.join(', ');
  }

  if (address.shop) {
    return `${address.shop}, ${address.city || address.town || 'Sivaganga'}`;
  }

  if (address.building) {
    return `${address.building}, ${address.city || address.town || 'Sivaganga'}`;
  }

  if (address.town || address.village) {
    return address.town || address.village || 'Unknown Location';
  }

  if (address.city) {
    return address.city;
  }

  // Fallback to display name
  const displayNameParts = result.display_name.split(',');
  if (displayNameParts.length > 0) {
    return displayNameParts[0].trim();
  }

  return 'Unknown Location';
}

/**
 * Format address for display
 */
function formatAddress(result: NominatimSearchResult): string {
  const address = result.address;
  const parts: string[] = [];

  if (address.road) parts.push(address.road);
  if (address.shop) parts.push(address.shop);
  if (address.building) parts.push(address.building);
  if (address.town || address.village) {
    parts.push(address.town || address.village || '');
  } else if (address.city) {
    parts.push(address.city);
  }
  if (address.state) parts.push(address.state);

  return parts.join(', ') || result.display_name;
}

/**
 * Get distance from coordinates to Sivaganga District center
 * Used for filtering and ranking search results
 */
function distanceToSivagangaCenter(lat: number, lon: number): number {
  const SIVAGANGA_CENTER = { lat: 9.8483, lon: 78.4894 }; // Sivaganga Town center

  const R = 6371e3; // Earth's radius in meters
  const φ1 = (SIVAGANGA_CENTER.lat * Math.PI) / 180;
  const φ2 = (lat * Math.PI) / 180;
  const Δφ = ((lat - SIVAGANGA_CENTER.lat) * Math.PI) / 180;
  const Δλ = ((lon - SIVAGANGA_CENTER.lon) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}
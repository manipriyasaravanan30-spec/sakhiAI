// Google Maps API configuration
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
const GOOGLE_MAPS_BASE_URL = 'https://maps.googleapis.com/maps/api';

export interface LocationSuggestion {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

/**
 * Search for locations using Google Places Autocomplete API
 */
export async function searchGoogleLocations(query: string): Promise<LocationSuggestion[]> {
  if (!GOOGLE_MAPS_API_KEY) {
    console.warn('Google Maps API key not configured');
    return [];
  }

  if (!query || query.length < 2) {
    return [];
  }

  try {
    // Focus on Sivaganga District, Tamil Nadu, India
    const url = `${GOOGLE_MAPS_BASE_URL}/place/autocomplete/json?input=${encodeURIComponent(query)}&location=9.9600,78.6200&radius=55000&key=${GOOGLE_MAPS_API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK' || !data.predictions) {
      console.warn('Google Places search failed:', data.status);
      return [];
    }

    // Convert predictions to our format
    const suggestions: LocationSuggestion[] = data.predictions
      .filter((pred: any) => pred.types && !pred.types.includes('route'))
      .map((pred: any) => ({
        id: pred.place_id,
        name: pred.description,
        address: pred.description,
        latitude: 0, // Will be populated from place details
        longitude: 0,
      }));

    // Get coordinates for each suggestion
    const suggestionsWithCoords = await Promise.all(
      suggestions.slice(0, 5).map(async (suggestion) => {
        try {
          const detailsUrl = `${GOOGLE_MAPS_BASE_URL}/place/details/json?place_id=${suggestion.id}&fields=geometry&key=${GOOGLE_MAPS_API_KEY}`;
          const detailsResponse = await fetch(detailsUrl);
          const detailsData = await detailsResponse.json();

          if (detailsData.status === 'OK' && detailsData.result?.geometry) {
            return {
              ...suggestion,
              latitude: detailsData.result.geometry.location.lat,
              longitude: detailsData.result.geometry.location.lng,
            };
          }
        } catch (err) {
          console.error('Error getting place details:', err);
        }
        return suggestion;
      })
    );

    return suggestionsWithCoords.filter((s): s is LocationSuggestion => s.latitude !== 0);
  } catch (error) {
    console.error('Google Places search error:', error);
    return [];
  }
}
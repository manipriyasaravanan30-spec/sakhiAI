import { NextResponse } from 'next/server';
import { searchGoogleLocations } from '@/lib/google-maps';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.length < 2) {
      return NextResponse.json({
        success: true,
        data: [],
        count: 0,
        source: 'google-maps'
      });
    }

    // Search locations using Google Places API
    const results = await searchGoogleLocations(query);

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length,
      source: 'google-maps'
    });

  } catch (error: any) {
    console.error('Google Maps location search error:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to search locations',
      data: [],
      source: 'google-maps'
    }, { status: 500 });
  }
}
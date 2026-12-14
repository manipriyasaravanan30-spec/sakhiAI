import { NextResponse } from 'next/server';
import { searchLocations } from '@/lib/geocoding';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.length < 3) {
      return NextResponse.json({
        success: false,
        error: 'Query too short. Please enter at least 3 characters.',
        data: []
      });
    }

    // Search for locations using Nominatim
    const results = await searchLocations(query);

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length
    });

  } catch (error: any) {
    console.error('Location search API error:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to search locations',
      data: []
    }, { status: 500 });
  }
}
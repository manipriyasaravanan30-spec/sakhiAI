import { NextResponse } from 'next/server';
import { reverseGeocode } from '@/lib/geocoding';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lon') || searchParams.get('lng');

    if (!lat || (!lng && !searchParams.get('lon'))) {
      return NextResponse.json({
        success: false,
        error: 'Missing latitude or longitude parameter'
      }, { status: 400 });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng || searchParams.get('lon') || '0');

    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid latitude or longitude values'
      }, { status: 400 });
    }

    // Reverse geocode coordinates to get address
    const address = await reverseGeocode(latitude, longitude);

    return NextResponse.json({
      success: true,
      data: {
        address,
        latitude,
        longitude
      }
    });

  } catch (error: any) {
    console.error('Reverse geocoding API error:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to reverse geocode location'
    }, { status: 500 });
  }
}
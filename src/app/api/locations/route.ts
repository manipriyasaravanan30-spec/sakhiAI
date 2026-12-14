import { NextResponse } from 'next/server';
import { db } from '@/db';
import { locations } from '@/db/schema';
import { like, or } from 'drizzle-orm';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.length < 2) {
      return NextResponse.json({
        success: true,
        data: [],
        count: 0,
        source: 'database'
      });
    }

    // Search locations in the database
    const searchPattern = `%${query}%`;
    const results = await db.select()
      .from(locations)
      .where(
        or(
          like(locations.name, searchPattern),
          like(locations.address, searchPattern)
        )
      )
      .limit(10);

    const suggestions = results.map(loc => ({
      id: loc.id,
      name: loc.name,
      address: loc.address || '',
      latitude: loc.latitude,
      longitude: loc.longitude,
      type: loc.type || 'popular'
    }));

    return NextResponse.json({
      success: true,
      data: suggestions,
      count: suggestions.length,
      source: 'database'
    });

  } catch (error: any) {
    console.error('Location database search error:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to search locations',
      data: [],
      source: 'database'
    }, { status: 500 });
  }
}
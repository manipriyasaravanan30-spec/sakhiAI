import { NextResponse } from 'next/server';
import { db } from '@/db';
import { recommendations as recsTable, wards } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

export async function GET() {
  try {
    const list = await db.select().from(recsTable).orderBy(desc(recsTable.priority));
    const formatted = list.map(rec => ({
      ...rec,
      supportingReportIds: JSON.parse(rec.supportingReportIds || '[]'),
    }));
    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error('API Recommendations GET error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, type, wardId, priority, expectedImpact, location, source, reporterId } = body;

    // Validate required fields
    if (!title || !description || !type || !wardId || !priority) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: title, description, type, wardId, priority',
      }, { status: 400 });
    }

    // Check if ward exists
    const wardList = await db
      .select()
      .from(wards)
      .where(eq(wards.id, wardId))
      .limit(1);

    if (wardList.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Invalid ward ID',
      }, { status: 400 });
    }

    const now = Date.now();
    const newRecommendation = {
      id: `rec_${nanoid(10)}`,
      title,
      description,
      type,
      wardId,
      priority,
      reporterId: reporterId || 'usr_citizen1',
      expectedImpact: expectedImpact || null,
      confidence: 'medium',
      status: 'proposed',
      costBandLow: null,
      costBandHigh: null,
      affectedUsers: null,
      supportingReportIds: null,
      evidenceSummary: location ? `Location: ${location}` : null,
      approvedBy: null,
      approvedAt: null,
      completedAt: null,
      baselineMeasure: null,
      followupMeasure: null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(recsTable).values(newRecommendation);

    return NextResponse.json({
      success: true,
      message: 'Recommendation submitted successfully',
      data: newRecommendation,
    });

  } catch (error: any) {
    console.error('Error creating recommendation:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to submit recommendation',
    }, { status: 500 });
  }
}

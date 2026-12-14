import { NextResponse } from 'next/server';
import { db } from '@/db';
import { recommendations as recsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { recalculateUserPoints, RECOMMENDATION_APPROVED_POINTS } from '@/lib/rewards';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (status !== 'approved' && status !== 'rejected') {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
    }

    // Get the recommendation to check current status and reporter
    const recList = await db
      .select()
      .from(recsTable)
      .where(eq(recsTable.id, id))
      .limit(1);

    if (recList.length === 0) {
      return NextResponse.json({ success: false, error: 'Recommendation not found' }, { status: 404 });
    }

    const rec = recList[0];
    const oldStatus = rec.status;

    const now = Date.now();
    await db.update(recsTable)
      .set({
        status,
        approvedBy: 'usr_officer1', // Demo officer ID
        approvedAt: now,
        updatedAt: now,
      })
      .where(eq(recsTable.id, id));

    // Award points and sync user_points + transactions for approved recommendations
    let pointsAwarded = 0;
    if (status === 'approved' && oldStatus !== 'approved') {
      if (rec.reporterId && rec.reporterId !== 'anonymous') {
        try {
          await recalculateUserPoints(rec.reporterId);
          pointsAwarded = RECOMMENDATION_APPROVED_POINTS;
        } catch (pointsError) {
          console.error('Error awarding points for recommendation:', pointsError);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Recommendation ${status} successfully`,
      pointsAwarded,
    });
  } catch (error: any) {
    console.error('API Recommendation PATCH error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

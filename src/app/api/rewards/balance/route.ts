import { NextResponse } from 'next/server';
import { db } from '@/db';
import { userPoints, pointsTransactions } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { recalculateUserPoints } from '@/lib/rewards';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'usr_citizen1';

    const summary = await recalculateUserPoints(userId);

    return NextResponse.json({
      success: true,
      data: summary,
    });
  } catch (error: any) {
    console.error('Error fetching user points balance:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch points balance',
    }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { points, description, sourceType, sourceId, userId: requestedUserId } = body;

    if (!points || !description || !sourceType) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: points, description, sourceType',
      }, { status: 400 });
    }

    const userId = requestedUserId || 'usr_citizen1';
    const now = Date.now();

    // Ensure up-to-date balance before applying adjustment
    const currentSummary = await recalculateUserPoints(userId);
    const newBalance = currentSummary.balance + points;

    if (newBalance < 0) {
      return NextResponse.json({
        success: false,
        error: 'Insufficient points balance',
      }, { status: 400 });
    }

    // Create transaction record
    const transaction = {
      id: `pt_${nanoid(10)}`,
      userId,
      type: points > 0 ? 'bonus' : 'redeemed',
      points,
      description,
      sourceType,
      sourceId: sourceId || null,
      balanceAfter: newBalance,
      createdAt: now,
    };

    await db.insert(pointsTransactions).values(transaction);

    // Update user_points
    await db
      .update(userPoints)
      .set({
        balance: newBalance,
        totalEarned: currentSummary.totalEarned + Math.max(0, points),
        totalRedeemed: currentSummary.totalRedeemed + Math.max(0, -points),
        updatedAt: now,
      })
      .where(eq(userPoints.userId, userId));

    const updatedSummary = await recalculateUserPoints(userId);

    return NextResponse.json({
      success: true,
      data: {
        ...updatedSummary,
        transaction,
      },
    });
  } catch (error: any) {
    console.error('Error updating user points:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to update points',
    }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/db';
import { challanRedemptions, pointsTransactions } from '@/db/schema';
import { nanoid } from 'nanoid';
import { recalculateUserPoints } from '@/lib/rewards';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { challanNumber, pointsToUse, userId: requestedUserId } = body;

    if (!challanNumber || !pointsToUse || pointsToUse <= 0) {
      return NextResponse.json({
        success: false,
        error: 'Invalid request. Please provide challan number and points to redeem.',
      }, { status: 400 });
    }

    const userId = requestedUserId || 'usr_citizen1';
    const now = Date.now();

    // Recalculate live points balance from database
    const summary = await recalculateUserPoints(userId);

    if (summary.balance < pointsToUse) {
      return NextResponse.json({
        success: false,
        error: 'Insufficient points balance',
        currentBalance: summary.balance,
        requiredPoints: pointsToUse,
      }, { status: 400 });
    }

    // Lookup challan on the same server origin
    const origin = new URL(request.url).origin;
    const challanLookup = await fetch(
      `${origin}/api/challan/lookup?challanNumber=${encodeURIComponent(challanNumber)}`
    );
    const challanResponse = await challanLookup.json();

    if (!challanResponse.success) {
      return NextResponse.json({
        success: false,
        error: 'Invalid challan number or challan not found',
      }, { status: 404 });
    }

    const challan = challanResponse.data;
    const originalAmount = challan.fineAmount;

    if (pointsToUse > originalAmount) {
      return NextResponse.json({
        success: false,
        error: 'Points used cannot exceed challan amount',
        originalAmount,
        maxPointsAllowed: originalAmount,
      }, { status: 400 });
    }

    const discountAmount = pointsToUse; // 1 point = ₹1
    const finalAmount = Math.max(0, originalAmount - discountAmount);
    const newBalance = Math.max(0, summary.balance - pointsToUse);

    const redemptionId = `cr_${nanoid(10)}`;
    const governmentReference = `TN-CITIZEN-${now}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const transactionId = `TXN-${now}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const redemption = {
      id: redemptionId,
      userId,
      challanNumber,
      vehicleNumber: challan.vehicleNumber,
      originalAmount,
      pointsUsed: pointsToUse,
      discountAmount,
      finalAmount,
      status: 'completed',
      transactionId,
      governmentReference,
      paymentGatewayResponse: JSON.stringify({
        status: 'SUCCESS',
        gateway: 'TN-TREASURY-2.0',
        timestamp: new Date().toISOString(),
        processingTime: '0.8s',
      }),
      createdAt: now,
      completedAt: now,
    };

    // Persist redemption and points transaction
    await db.insert(challanRedemptions).values(redemption);
    await db.insert(pointsTransactions).values({
      id: `pt_red_${nanoid(8)}`,
      userId,
      type: 'redeemed',
      points: -pointsToUse,
      description: `E-Challan discount applied (${challanNumber})`,
      sourceType: 'challan_redemption',
      sourceId: redemptionId,
      balanceAfter: newBalance,
      createdAt: now,
    });

    // Re-sync user_points record
    const updatedSummary = await recalculateUserPoints(userId);

    const governmentResponse = {
      success: true,
      governmentPortal: 'TN E-Challan Services Portal v2.1',
      citizenPortal: 'CivicSafe Citizen Rewards System',
      data: {
        redemption,
        challan,
        updatedBalance: updatedSummary.balance,
        paymentDetails: {
          originalAmount: `₹${originalAmount}`,
          citizenPointsDiscount: `₹${discountAmount}`,
          pointsUsed: pointsToUse,
          finalPayableAmount: `₹${finalAmount}`,
          savingsPercentage: ((discountAmount / originalAmount) * 100).toFixed(1),
        },
        transactionDetails: {
          transactionId,
          governmentReference,
          paymentGateway: 'TN-TREASURY-2.0',
          timestamp: new Date().toISOString(),
          status: 'DISCOUNT_APPLIED',
        },
        nextSteps: finalAmount > 0 ? [
          `Pay remaining ₹${finalAmount} through official TN Treasury portal`,
          `Use reference: ${governmentReference}`,
          'Payment link valid for 24 hours',
        ] : [
          'Challan fully paid with citizen points',
          'No additional payment required',
          'Receipt sent to registered email',
        ],
        disclaimer: 'Discount applied through Citizen Safety Rewards Program. All terms and conditions of TN Motor Vehicles Act apply.',
      }
    };

    return NextResponse.json(governmentResponse);
  } catch (error: any) {
    console.error('Challan redemption error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to process redemption. Please try again.',
      details: error.message,
    }, { status: 500 });
  }
}

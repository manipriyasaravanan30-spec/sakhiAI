import { db } from '@/db';
import {
  userPoints,
  pointsTransactions,
  challanRedemptions,
  reports as reportsTable,
  recommendations as recommendationsTable,
} from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export const REPORT_VERIFIED_POINTS = 10;
export const RECOMMENDATION_APPROVED_POINTS = 1000;

export interface PendingRewardItem {
  id: string;
  title: string;
  category: string;
  status: string;
  expectedPoints: number;
  type: 'report' | 'recommendation';
  createdAt: number;
}

export interface PointsSummary {
  balance: number;
  totalEarned: number;
  totalRedeemed: number;
  valueInINR: number;
  userId: string;
  expectedPoints: number;
  pendingReportCount: number;
  pendingRecommendationCount: number;
  verifiedReportCount: number;
  approvedRecommendationCount: number;
  pointsBreakdown: {
    fromReports: number;
    fromRecommendations: number;
    bonus: number;
  };
  pendingItems: PendingRewardItem[];
  transactions: Array<{
    id: string;
    type: string;
    points: number;
    description: string;
    sourceType: string;
    sourceId: string | null;
    balanceAfter: number;
    createdAt: number;
  }>;
}

/**
 * Recalculates a user's real points balance, earned total, redeemed total,
 * pending expected points, and transaction history directly from the database.
 */
export async function recalculateUserPoints(userId: string = 'usr_citizen1'): Promise<PointsSummary> {
  const now = Date.now();

  // 1. Fetch reports submitted by this user
  const userReports = await db
    .select()
    .from(reportsTable)
    .where(eq(reportsTable.reporterId, userId));

  const verifiedReports = userReports.filter((r) =>
    r.status === 'verified' || r.status === 'resolved'
  );
  const pendingReports = userReports.filter((r) =>
    ['submitted', 'acknowledged', 'assigned', 'in_progress', 'reopened'].includes(r.status)
  );

  // 2. Fetch recommendations submitted by this user
  const userRecs = await db
    .select()
    .from(recommendationsTable)
    .where(eq(recommendationsTable.reporterId, userId));

  const approvedRecommendations = userRecs.filter((r) =>
    r.status === 'approved' || r.status === 'completed'
  );
  const pendingRecommendations = userRecs.filter((r) =>
    r.status === 'proposed' || r.status === 'in_progress'
  );

  // 3. Calculate earned points from reports & recommendations
  const pointsFromReports = verifiedReports.length * REPORT_VERIFIED_POINTS;
  const pointsFromRecommendations = approvedRecommendations.length * RECOMMENDATION_APPROVED_POINTS;

  // 4. Read existing transactions & challan redemptions
  let existingTransactions = await db
    .select()
    .from(pointsTransactions)
    .where(eq(pointsTransactions.userId, userId))
    .orderBy(desc(pointsTransactions.createdAt));

  const completedRedemptions = await db
    .select()
    .from(challanRedemptions)
    .where(and(eq(challanRedemptions.userId, userId), eq(challanRedemptions.status, 'completed')));

  // Backfill missing earned transactions for verified reports / approved recommendations
  // so activity history is always accurate and matches the calculated points total.
  const recordedSourceIds = new Set(
    existingTransactions.filter((t) => t.sourceId).map((t) => t.sourceId as string)
  );

  let insertedMissing = false;
  for (const rep of verifiedReports) {
    if (!recordedSourceIds.has(rep.id)) {
      await db.insert(pointsTransactions).values({
        id: `pt_rep_${rep.id}`,
        userId,
        type: 'earned',
        points: REPORT_VERIFIED_POINTS,
        description: `Report ${rep.status}: ${rep.title}`,
        sourceType: 'report_verified',
        sourceId: rep.id,
        balanceAfter: 0, // updated below if needed
        createdAt: rep.resolvedAt || rep.updatedAt || rep.createdAt,
      });
      recordedSourceIds.add(rep.id);
      insertedMissing = true;
    }
  }

  for (const rec of approvedRecommendations) {
    if (!recordedSourceIds.has(rec.id)) {
      await db.insert(pointsTransactions).values({
        id: `pt_rec_${rec.id}`,
        userId,
        type: 'earned',
        points: RECOMMENDATION_APPROVED_POINTS,
        description: `Idea approved: ${rec.title}`,
        sourceType: 'recommendation_approved',
        sourceId: rec.id,
        balanceAfter: 0,
        createdAt: rec.approvedAt || rec.updatedAt || rec.createdAt,
      });
      recordedSourceIds.add(rec.id);
      insertedMissing = true;
    }
  }

  if (insertedMissing) {
    existingTransactions = await db
      .select()
      .from(pointsTransactions)
      .where(eq(pointsTransactions.userId, userId))
      .orderBy(desc(pointsTransactions.createdAt));
  }

  const bonusPoints = existingTransactions
    .filter((t) => t.type === 'bonus' || (t.type === 'earned' && t.sourceType === 'admin_bonus'))
    .reduce((sum, t) => sum + Math.max(0, t.points), 0);

  const redeemedFromChallans = completedRedemptions.reduce((sum, r) => sum + (r.pointsUsed || 0), 0);
  const redeemedFromTx = existingTransactions
    .filter((t) => t.type === 'redeemed')
    .reduce((sum, t) => sum + Math.abs(t.points), 0);

  const totalEarned = pointsFromReports + pointsFromRecommendations + bonusPoints;
  const totalRedeemed = Math.max(redeemedFromChallans, redeemedFromTx);
  const balance = Math.max(0, totalEarned - totalRedeemed);

  // 5. Sync user_points table
  const userPointsRecord = await db
    .select()
    .from(userPoints)
    .where(eq(userPoints.userId, userId))
    .limit(1);

  if (userPointsRecord.length === 0) {
    await db.insert(userPoints).values({
      id: `up_${userId}_${now.toString(36)}`,
      userId,
      balance,
      totalEarned,
      totalRedeemed,
      createdAt: now,
      updatedAt: now,
    });
  } else if (
    userPointsRecord[0].balance !== balance ||
    userPointsRecord[0].totalEarned !== totalEarned ||
    userPointsRecord[0].totalRedeemed !== totalRedeemed
  ) {
    await db
      .update(userPoints)
      .set({
        balance,
        totalEarned,
        totalRedeemed,
        updatedAt: now,
      })
      .where(eq(userPoints.userId, userId));
  }

  // 6. Build pending items list (reports + recommendations)
  const pendingItems: PendingRewardItem[] = [
    ...pendingReports.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      status: r.status,
      expectedPoints: REPORT_VERIFIED_POINTS,
      type: 'report' as const,
      createdAt: r.createdAt,
    })),
    ...pendingRecommendations.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.type,
      status: r.status,
      expectedPoints: RECOMMENDATION_APPROVED_POINTS,
      type: 'recommendation' as const,
      createdAt: r.createdAt,
    })),
  ].sort((a, b) => b.createdAt - a.createdAt);

  const expectedPoints =
    pendingReports.length * REPORT_VERIFIED_POINTS +
    pendingRecommendations.length * RECOMMENDATION_APPROVED_POINTS;

  return {
    balance,
    totalEarned,
    totalRedeemed,
    valueInINR: balance,
    userId,
    expectedPoints,
    pendingReportCount: pendingReports.length,
    pendingRecommendationCount: pendingRecommendations.length,
    verifiedReportCount: verifiedReports.length,
    approvedRecommendationCount: approvedRecommendations.length,
    pointsBreakdown: {
      fromReports: pointsFromReports,
      fromRecommendations: pointsFromRecommendations,
      bonus: bonusPoints,
    },
    pendingItems,
    transactions: existingTransactions.map((tx) => ({
      id: tx.id,
      type: tx.type,
      points: tx.points,
      description: tx.description,
      sourceType: tx.sourceType,
      sourceId: tx.sourceId,
      balanceAfter: tx.balanceAfter || balance,
      createdAt: tx.createdAt,
    })),
  };
}

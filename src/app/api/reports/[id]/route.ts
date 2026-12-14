import { NextResponse } from 'next/server';
import { db } from '@/db';
import { reports as reportsTable, reportStatusHistory, users } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { UpdateReportStatusSchema } from '@/lib/schemas';
import { recalculateUserPoints, REPORT_VERIFIED_POINTS } from '@/lib/rewards';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // 1. Fetch report details
    const reportList = await db.select().from(reportsTable).where(eq(reportsTable.id, id));
    if (reportList.length === 0) {
      return NextResponse.json({ success: false, error: 'Report not found' }, { status: 404 });
    }
    const report = reportList[0];

    // 2. Fetch report history
    const history = await db.select()
      .from(reportStatusHistory)
      .where(eq(reportStatusHistory.reportId, id))
      .orderBy(desc(reportStatusHistory.createdAt));

    // 3. Resolve user details for history entries
    const historyWithUsers = [];
    for (const h of history) {
      const userList = await db.select().from(users).where(eq(users.id, h.changedBy));
      historyWithUsers.push({
        ...h,
        changedByName: userList.length > 0 ? userList[0].name : 'System',
        changedByRole: userList.length > 0 ? userList[0].role : 'system',
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...report,
        mediaUrls: JSON.parse(report.mediaUrls || '[]'),
        history: historyWithUsers,
      }
    });
  } catch (error: any) {
    console.error('API Report GET detail error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validation = UpdateReportStatusSchema.safeParse({ ...body, reportId: id });
    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        details: validation.error.format()
      }, { status: 400 });
    }

    const { status, notes, resolutionEvidence, resolutionNotes, rejectionReason, assignedOfficerId } = validation.data;

    // Fetch existing report to know status change
    const reportList = await db.select().from(reportsTable).where(eq(reportsTable.id, id));
    if (reportList.length === 0) {
      return NextResponse.json({ success: false, error: 'Report not found' }, { status: 404 });
    }
    const report = reportList[0];
    const oldStatus = report.status;

    const now = Date.now();
    const updateData: Partial<typeof report> = {
      status,
      updatedAt: now,
    };

    if (resolutionNotes) updateData.resolutionNotes = resolutionNotes;
    if (resolutionEvidence) updateData.resolutionEvidence = resolutionEvidence;
    if (rejectionReason) updateData.rejectionReason = rejectionReason;
    if (assignedOfficerId) updateData.assignedOfficerId = assignedOfficerId;

    if (status === 'acknowledged' && !report.acknowledgedAt) updateData.acknowledgedAt = now;
    if (status === 'assigned' && !report.assignedAt) updateData.assignedAt = now;
    if (status === 'resolved' && !report.resolvedAt) updateData.resolvedAt = now;
    if (status === 'reopened') updateData.reopenedAt = now;

    // Update DB
    await db.update(reportsTable).set(updateData).where(eq(reportsTable.id, id));

    // Insert history
    await db.insert(reportStatusHistory).values({
      id: `hist_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
      reportId: id,
      fromStatus: oldStatus,
      toStatus: status,
      changedBy: 'usr_officer1', // Demo officer user
      notes: notes || `Status updated from ${oldStatus} to ${status}`,
      createdAt: now,
    });

    // Award points and sync user_points + transactions when report is verified/resolved
    let pointsAwarded = 0;
    if ((status === 'verified' || status === 'resolved') && oldStatus !== 'verified' && oldStatus !== 'resolved') {
      if (report.reporterId && report.reporterId !== 'anonymous') {
        try {
          await recalculateUserPoints(report.reporterId);
          pointsAwarded = REPORT_VERIFIED_POINTS;
        } catch (pointsError) {
          console.error('Error awarding points:', pointsError);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Report updated successfully',
      pointsAwarded,
    });
  } catch (error: any) {
    console.error('API Report PATCH error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

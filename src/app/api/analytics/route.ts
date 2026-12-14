import { NextResponse } from 'next/server';
import { db } from '@/db';
import { reports as reportsTable, wards as wardsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    // 1. Fetch all reports to aggregate
    const reports = await db.select().from(reportsTable);
    const wards = await db.select().from(wardsTable);

    const totalReports = reports.length;
    const resolvedReports = reports.filter(r => r.status === 'resolved').length;
    const pendingReports = reports.filter(r => r.status !== 'resolved' && r.status !== 'rejected').length;

    // Calculate average resolution time (mock + real DB data)
    let totalResolutionTimeMs = 0;
    let resolvedWithTimes = 0;

    reports.forEach(r => {
      if (r.status === 'resolved' && r.resolvedAt) {
        totalResolutionTimeMs += (r.resolvedAt - r.createdAt);
        resolvedWithTimes++;
      }
    });

    const avgResolutionDays = resolvedWithTimes > 0 
      ? parseFloat((totalResolutionTimeMs / (1000 * 60 * 60 * 24 * resolvedWithTimes)).toFixed(1))
      : 3.2; // fallback to baseline average

    // 2. Aggregate by Wards
    const wardComparison = [];
    for (const ward of wards) {
      const wardReports = reports.filter(r => r.wardId === ward.id);
      const wardResolved = wardReports.filter(r => r.status === 'resolved').length;
      const wardPending = wardReports.length - wardResolved;

      wardComparison.push({
        id: ward.id,
        name: ward.name,
        safetyIndex: ward.safetyIndex || 60,
        reports: wardReports.length,
        resolved: wardResolved,
        pending: wardPending,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        totalReports,
        pendingReports,
        resolvedReports,
        avgResolutionDays: `${avgResolutionDays}d`,
        wardComparison
      }
    });
  } catch (error: any) {
    console.error('API Analytics error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/db';
import { wards as wardsTable, reports as reportsTable, recommendations as recsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // 1. Fetch Ward info
    const wardList = await db.select().from(wardsTable).where(eq(wardsTable.id, id));
    if (wardList.length === 0) {
      return NextResponse.json({ success: false, error: 'Ward not found' }, { status: 404 });
    }
    const ward = wardList[0];

    // 2. Fetch Reports for this ward
    const reportsList = await db.select().from(reportsTable).where(eq(reportsTable.wardId, id));

    // 3. Fetch Recommendations for this ward
    const recsList = await db.select().from(recsTable).where(eq(recsTable.wardId, id));

    return NextResponse.json({
      success: true,
      data: {
        ...ward,
        reports: reportsList,
        recommendations: recsList.map(r => ({
          ...r,
          supportingReportIds: JSON.parse(r.supportingReportIds || '[]'),
        })),
      }
    });
  } catch (error: any) {
    console.error('API Ward Detail GET error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

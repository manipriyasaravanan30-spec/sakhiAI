import { NextResponse } from 'next/server';
import { db } from '@/db';
import { reports as reportsTable, reportStatusHistory } from '@/db/schema';
import { CreateReportSchema } from '@/lib/schemas';
import { desc, eq } from 'drizzle-orm';

export async function GET() {
  try {
    const list = await db.select().from(reportsTable).orderBy(desc(reportsTable.createdAt));
    // Parse mediaUrls for each report
    const reportsWithMedia = list.map(report => ({
      ...report,
      mediaUrls: report.mediaUrls ? JSON.parse(report.mediaUrls) : [],
    }));
    return NextResponse.json({ success: true, data: reportsWithMedia });
  } catch (error: any) {
    console.error('API Reports GET error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate with Zod schema
    const validation = CreateReportSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        details: validation.error.format()
      }, { status: 400 });
    }

    const {
      title,
      description,
      category,
      severity,
      latitude,
      longitude,
      wardId,
      reporterId,
      isAnonymous,
      mediaUrls,
      aiVerification,
    } = validation.data;

    const mismatchRisk =
      aiVerification?.mismatchScore ??
      (aiVerification ? 100 - aiVerification.confidence : 0);

    if (aiVerification?.verdict === 'false_report' || mismatchRisk > 50) {
      return NextResponse.json(
        {
          success: false,
          error:
            aiVerification?.summary ||
            'AI image verification flagged mismatch risk over 50%. Please re-upload a matching photo or update the title/category.',
        },
        { status: 400 }
      );
    }

    const reportId = `rpt_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const now = Date.now();

    const newReport = {
      id: reportId,
      title,
      description,
      category,
      severity,
      status: 'submitted',
      latitude,
      longitude,
      wardId: wardId || 'ward_01', // default Sivaganga Town
      reporterId: isAnonymous ? null : (reporterId || 'usr_citizen1'),
      isAnonymous: isAnonymous ? 1 : 0,
      mediaUrls: mediaUrls ? JSON.stringify(mediaUrls) : null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(reportsTable).values(newReport);

    const aiNote = aiVerification
      ? ` [AI Image Verification: ${aiVerification.verdict.toUpperCase()} (${aiVerification.confidence}%)${aiVerification.detectedScene ? ` · Scene: ${aiVerification.detectedScene}` : ''}]`
      : '';

    // Create history entry
    await db.insert(reportStatusHistory).values({
      id: `hist_${Date.now().toString(36)}`,
      reportId: reportId,
      fromStatus: null,
      toStatus: 'submitted',
      changedBy: 'usr_citizen1', // Seeded demo user
      notes: `Initial report submission${aiNote}`,
      createdAt: now,
    });

    return NextResponse.json({ success: true, data: newReport });
  } catch (error: any) {
    console.error('API Reports POST error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

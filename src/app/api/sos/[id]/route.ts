import { NextResponse } from 'next/server';
import { db } from '@/db';
import { sosAlerts } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, officerId, responseNotes } = body;

    if (!status || !['responding', 'resolved', 'false_alarm'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
    }

    const now = Date.now();
    const updateData: any = {
      status,
      updatedAt: now,
    };

    if (status === 'resolved' || status === 'false_alarm') {
      updateData.resolvedAt = now;
    }

    if (officerId) {
      updateData.officerId = officerId;
    }

    if (responseNotes) {
      updateData.responseNotes = responseNotes;
    }

    await db
      .update(sosAlerts)
      .set(updateData)
      .where(eq(sosAlerts.id, id));

    return NextResponse.json({
      success: true,
      message: `SOS alert ${status} successfully`,
    });
  } catch (error: any) {
    console.error('Error updating SOS alert:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

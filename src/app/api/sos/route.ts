import { NextResponse } from 'next/server';
import { db } from '@/db';
import { sosAlerts, users } from '@/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { nanoid } from 'nanoid';

const validStatuses = ['active', 'responding', 'resolved', 'false_alarm'] as const;

function parseStatuses(value: string | null): Array<(typeof validStatuses)[number]> {
  if (!value) {
    return ['active', 'responding'];
  }

  const statuses = value
    .split(',')
    .map((status) => status.trim())
    .filter((status): status is (typeof validStatuses)[number] =>
      (validStatuses as readonly string[]).includes(status)
    );

  return statuses.length > 0 ? statuses : ['active', 'responding'];
}

// GET - Fetch active SOS alerts for officers
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statuses = parseStatuses(searchParams.get('status'));

    const alerts = await db
      .select({
        id: sosAlerts.id,
        status: sosAlerts.status,
        urgency: sosAlerts.urgency,
        type: sosAlerts.type,
        latitude: sosAlerts.latitude,
        longitude: sosAlerts.longitude,
        accuracy: sosAlerts.accuracy,
        address: sosAlerts.address,
        description: sosAlerts.description,
        mobileNumber: sosAlerts.mobileNumber,
        officerId: sosAlerts.officerId,
        responseNotes: sosAlerts.responseNotes,
        resolvedAt: sosAlerts.resolvedAt,
        createdAt: sosAlerts.createdAt,
        updatedAt: sosAlerts.updatedAt,
        userId: sosAlerts.userId,
        userName: users.name,
        userEmail: users.email,
        userPhone: users.phone,
        userWardId: users.wardId,
      })
      .from(sosAlerts)
      .leftJoin(users, eq(sosAlerts.userId, users.id))
      .where(inArray(sosAlerts.status, statuses as any))
      .orderBy(sosAlerts.createdAt);

    return NextResponse.json({ success: true, data: alerts });
  } catch (error: any) {
    console.error('Error fetching SOS alerts:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST - Create new SOS alert
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, urgency, type, latitude, longitude, accuracy, address, description, mobileNumber } = body;

    if (!userId || !latitude || !longitude || !type) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: userId, latitude, longitude, type',
      }, { status: 400 });
    }

    const now = Date.now();
    const newAlert = {
      id: `sos_${nanoid(10)}`,
      userId,
      status: 'active',
      urgency: urgency || 'high',
      type,
      latitude,
      longitude,
      accuracy: accuracy || null,
      address: address || null,
      description: description || null,
      mobileNumber: mobileNumber || null,
      officerId: null,
      responseNotes: null,
      resolvedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(sosAlerts).values(newAlert);

    return NextResponse.json({
      success: true,
      message: 'SOS alert created successfully',
      data: newAlert,
    });
  } catch (error: any) {
    console.error('Error creating SOS alert:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

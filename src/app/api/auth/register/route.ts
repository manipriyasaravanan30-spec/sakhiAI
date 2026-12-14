import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db, client } from '@/db';
import { users, userPoints } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ensureCredentialsTable, hashPassword } from '@/lib/password';

const RegisterSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['citizen', 'officer']).default('citizen'),
  wardId: z.string().trim().min(1, 'Please select your ward'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || 'Invalid registration details';
      return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const { name, password, role, wardId } = parsed.data;

    await ensureCredentialsTable();

    // Check if email is already registered
    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists. Please sign in.' },
        { status: 409 }
      );
    }

    const now = Date.now();
    const userId = `usr_${now.toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const passwordHash = hashPassword(password);

    await db.insert(users).values({
      id: userId,
      name,
      email,
      role,
      wardId,
      departmentId: role === 'officer' ? 'dept_elec' : undefined,
      mobilityProfile: 'standard',
      createdAt: now,
      updatedAt: now,
    });

    await client.execute({
      sql: 'INSERT OR REPLACE INTO user_credentials (email, password_hash, user_id, created_at) VALUES (?, ?, ?, ?)',
      args: [email, passwordHash, userId, now],
    });

    if (role === 'citizen') {
      await db.insert(userPoints).values({
        id: `up_${now.toString(36)}_${Math.random().toString(36).substring(2, 5)}`,
        userId,
        balance: 0,
        totalEarned: 0,
        totalRedeemed: 0,
        createdAt: now,
        updatedAt: now,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: userId,
        name,
        email,
        role,
        wardId,
        mobilityProfile: 'standard',
      },
    });
  } catch (error: any) {
    console.error('Register API error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Registration failed' },
      { status: 500 }
    );
  }
}

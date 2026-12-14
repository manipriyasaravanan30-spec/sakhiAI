import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db, client } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ensureCredentialsTable, verifyPassword } from '@/lib/password';

const LoginSchema = z.object({
  email: z.string().trim().email('Valid email address is required'),
  password: z.string().min(1, 'Password is required'),
});

const DEMO_FALLBACK_PASSWORDS: Record<string, string> = {
  'priya@gmail.com': '12345678',
  'rajesh@gmail.com': '12345678',
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email and password.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    await ensureCredentialsTable();

    const credRes = await client.execute({
      sql: 'SELECT password_hash, user_id FROM user_credentials WHERE email = ? LIMIT 1',
      args: [email],
    });

    let matchedUserId: string | null = null;

    if (credRes.rows.length > 0) {
      const storedHash = String(credRes.rows[0].password_hash || '');
      if (verifyPassword(password, storedHash)) {
        matchedUserId = String(credRes.rows[0].user_id);
      }
    } else if (DEMO_FALLBACK_PASSWORDS[email] === password) {
      // Seeded demo accounts fallback
      const demoRows = await db.select().from(users).where(eq(users.email, email));
      if (demoRows.length > 0) {
        matchedUserId = demoRows[0].id;
      }
    }

    if (!matchedUserId) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const userRows = await db.select().from(users).where(eq(users.id, matchedUserId));
    if (userRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Account record not found.' },
        { status: 404 }
      );
    }

    const u = userRows[0];
    return NextResponse.json({
      success: true,
      data: {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role === 'officer' || u.role === 'commissioner' ? 'officer' : 'citizen',
        wardId: u.wardId || undefined,
        departmentId: u.departmentId || undefined,
        mobilityProfile: u.mobilityProfile || 'standard',
        avatarUrl: u.avatarUrl || undefined,
      },
    });
  } catch (error: any) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Sign in failed' },
      { status: 500 }
    );
  }
}

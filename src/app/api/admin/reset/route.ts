import { NextResponse } from 'next/server';
import { client } from '@/db';
import { runAutoSeed } from '@/db/seed-runner';

export async function POST(request: Request) {
  try {
    console.log('🌱 Received API request to reset database seed...');
    
    // Run the autoseeder which drops existing tables and inserts default data
    await runAutoSeed(client);

    return NextResponse.json({
      success: true,
      message: 'Database has been successfully reset and re-seeded with Sivaganga District pilot datasets.'
    });
  } catch (error: any) {
    console.error('API Admin Reset POST error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

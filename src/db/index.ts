import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';
import { runAutoSeed } from './seed-runner';

const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const client = createClient({
  url: `file:${path.join(dataDir, 'sakihai.db')}`,
});

export const db = drizzle(client, { schema });
export type DB = typeof db;
export * from './schema';

// Auto-migration & auto-seeding check on startup (server-side only)
if (typeof window === 'undefined') {
  try {
    // Check if the wards table exists and has rows.
    // If it fails or returns empty, run the auto-seeder to create and populate tables.
    client.execute("SELECT 1 FROM wards LIMIT 1")
      .then((res) => {
        if (res.rows.length === 0) {
          console.log("⚠️ Database exists but is empty. Running auto-seeder...");
          runAutoSeed(client);
        } else {
          console.log("✅ Database verified. Seed data is present.");
        }
      })
      .catch(() => {
        console.log("⚠️ Database tables not found. Initializing database schema...");
        runAutoSeed(client);
      });
  } catch (e) {
    console.error("Auto-seed verification check failed:", e);
  }
}

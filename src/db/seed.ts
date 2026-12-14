import { createClient } from '@libsql/client';
import path from 'path';
import fs from 'fs';
import { runAutoSeed } from './seed-runner';

async function seed() {
  console.log('🌱 Starting database seeding script...');
  
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbFile = path.join(dataDir, 'sakihai.db');
  const client = createClient({
    url: `file:${dbFile}`,
  });

  await runAutoSeed(client);
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seeding failed with error:');
  console.error(err);
  process.exit(1);
});

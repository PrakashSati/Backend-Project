// Explicit CLI seed. Run while the dev server is stopped (both share the local
// in-process Mongo port). Usually unnecessary — the server auto-seeds an empty DB.
//   npm run seed
import { connectDB, disconnectDB } from '../db.js';
import { seedAll } from './seedCore.js';

async function run() {
  await connectDB();
  await seedAll({ log: true });
  await disconnectDB();
  console.log('\n🌱 Seed complete\n');
  process.exit(0);
}

run().catch((e) => {
  console.error('Seed failed:', e);
  process.exit(1);
});

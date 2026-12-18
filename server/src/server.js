import app from './app.js';
import env from './config/env.js';
import { connectDB } from './db.js';
import { seedIfEmpty } from './seed/seedCore.js';
import { gatewayMode } from './services/payment.service.js';

async function start() {
  await connectDB();
  await seedIfEmpty();
  app.listen(env.port, () => {
    console.log(`\n🚀 Arogya Bachat API`);
    console.log(`   → http://localhost:${env.port}/api/v1/health`);
    console.log(`   → payment gateway: ${gatewayMode.toUpperCase()}${gatewayMode === 'mock' ? ' (no real money — add Razorpay keys to switch)' : ''}`);
    console.log(`   → env: ${env.nodeEnv}\n`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

process.on('unhandledRejection', (e) => console.error('unhandledRejection', e));

import dotenv from 'dotenv';
dotenv.config();

const bool = (v) => v === 'true' || v === '1';

export const env = {
  port: Number(process.env.PORT || 8000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',

  mongoUri: process.env.MONGODB_URI || '', // blank → auto in-process Mongo

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
    accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
    refreshTtl: process.env.REFRESH_TOKEN_TTL || '30d',
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    // No keys → mock gateway: the full purchase flow runs locally without real money.
    get enabled() {
      return Boolean(this.keyId && this.keySecret);
    },
  },

  seedAdmin: {
    email: process.env.SEED_ADMIN_EMAIL || 'admin@arogyabachat.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
    name: process.env.SEED_ADMIN_NAME || 'Platform Admin',
  },

  verbose: bool(process.env.VERBOSE),
};

export default env;

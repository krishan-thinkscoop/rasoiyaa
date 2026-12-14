import 'dotenv/config';

const requiredSecret = (name: string, fallback: string) => {
  const value = process.env[name] || fallback;
  if (process.env.NODE_ENV === 'production' && value === fallback) throw new Error(`${name} must be configured`);
  return value;
};

export const config = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rasoiyaa',
  clientUrl: process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
  accessSecret: requiredSecret('JWT_ACCESS_SECRET', 'dev-access-secret-change-before-production-32'),
  refreshSecret: requiredSecret('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-before-production-32'),
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || `${process.env.RENDER_EXTERNAL_URL || 'http://localhost:4000'}/api/auth/google/callback`,
  adminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@rasoiyaa.local',
  adminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!',
  superadminEmail: process.env.SEED_SUPERADMIN_EMAIL || 'superadmin@rasoiyaa.local',
  superadminPassword: process.env.SEED_SUPERADMIN_PASSWORD || 'SuperChangeMe123!'
};

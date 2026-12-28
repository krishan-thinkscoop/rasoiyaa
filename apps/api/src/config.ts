import 'dotenv/config';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// The API is started from apps/api, but the server keeps its settings in one .env at the project root.
// Read that one too. Values already set (by the line above or by the process manager) are never overridden.
dotenv.config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)), quiet: true });

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ghar-ke-swaad';

/**
 * True only when NODE_ENV says so in words: "development" (the dev scripts set it) or "test".
 * A server that forgot to set NODE_ENV is treated as production, so every development shortcut fails safe,
 * even when its database runs on the same machine.
 */
export const devMode = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';

const requiredSecret = (name: string, fallback: string) => {
  const value = process.env[name] || fallback;
  if (!devMode && value === fallback) throw new Error(`${name} must be configured. On your own computer, start the API with "npm run dev" or set NODE_ENV=development.`);
  return value;
};

export const config = {
  port: Number(process.env.PORT || 4000),
  mongoUri,
  devMode,
  clientUrl: process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
  accessSecret: requiredSecret('JWT_ACCESS_SECRET', 'dev-access-secret-change-before-production-32'),
  refreshSecret: requiredSecret('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-before-production-32'),
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || `${process.env.RENDER_EXTERNAL_URL || 'http://localhost:4000'}/api/auth/google/callback`,
  appUrl: process.env.APP_URL || process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
  /** Folder for product photos uploaded from the admin panel. On a server this must be a folder that survives a new release. */
  uploadDir: process.env.UPLOAD_DIR || fileURLToPath(new URL('../uploads', import.meta.url)),
  resendApiKey: process.env.RESEND_API_KEY || '',
  /** Where new-order alerts go. Blank means the storefront support email. */
  orderAlertEmail: process.env.ORDER_ALERT_EMAIL || '',
  emailFrom: process.env.EMAIL_FROM || 'Ghar ke Swaad <orders@gharkeswaad.in>',
  adminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@gharkeswaad.local',
  adminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!',
  superadminEmail: process.env.SEED_SUPERADMIN_EMAIL || 'superadmin@gharkeswaad.local',
  superadminPassword: process.env.SEED_SUPERADMIN_PASSWORD || 'SuperChangeMe123!'
};

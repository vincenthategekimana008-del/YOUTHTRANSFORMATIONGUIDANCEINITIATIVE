// Loads .env once, validates required keys, exports a frozen object.
// Any missing required key => process exits immediately with a clear message.
// This prevents the "it works until 3am because a secret was missing" failure.

import dotenv from 'dotenv';
dotenv.config();

const required = [
  'DATABASE_URL',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'PORT',
  'NODE_ENV',
];

const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`[env] Missing required environment variables: ${missing.join(', ')}`);
  console.error('[env] Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

const int = (v, fallback) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : fallback;
};

export const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV,
  IS_PROD: process.env.NODE_ENV === 'production',
  IS_DEV: process.env.NODE_ENV === 'development',
  IS_TEST: process.env.NODE_ENV === 'test',

  PORT: int(process.env.PORT, 5000),
  API_BASE_PATH: process.env.API_BASE_PATH || '/api/v1',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',

  DATABASE_URL: process.env.DATABASE_URL,

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  BCRYPT_ROUNDS: int(process.env.BCRYPT_ROUNDS, 10),

  EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID || '',
  EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY || '',
  EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY || '',
  EMAILJS_CONTACT_TEMPLATE_ID: process.env.EMAILJS_CONTACT_TEMPLATE_ID || '',
  EMAILJS_PASSWORD_RESET_TEMPLATE_ID: process.env.EMAILJS_PASSWORD_RESET_TEMPLATE_ID || '',
  EMAIL_NOTIFY_PRIMARY: process.env.EMAIL_NOTIFY_PRIMARY || '',
  EMAIL_NOTIFY_BCC: process.env.EMAIL_NOTIFY_BCC || '',

  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
});
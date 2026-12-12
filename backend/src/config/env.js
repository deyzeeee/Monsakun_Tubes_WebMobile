require('dotenv').config();

const DEFAULT_SECRET = 'monsakun-dev-secret-change-in-production';

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  tokenSecret: process.env.TOKEN_SECRET || DEFAULT_SECRET,
  teacherInviteCode: process.env.TEACHER_INVITE_CODE || 'GURU-MONSAKUN-2026',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  // 'auto' uses Supabase if SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY/ANON_KEY are present, otherwise falls back to 'json'
  storageMode: (process.env.STORAGE_MODE || 'auto').toLowerCase(),
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim(),
};

if (
  config.nodeEnv === 'production' &&
  (config.tokenSecret === DEFAULT_SECRET || config.tokenSecret.length < 32)
) {
  console.warn(
    '[SECURITY WARNING] TOKEN_SECRET masih default atau kurang dari 32 karakter pada mode production! Segera ganti di environment variables.'
  );
}

module.exports = config;

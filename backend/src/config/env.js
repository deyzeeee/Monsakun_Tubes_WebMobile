require('dotenv').config();

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  tokenSecret: process.env.TOKEN_SECRET || 'monsakun-dev-secret-change-in-production',
  // 'json' persists changes to backend/storage/db.json; 'memory' keeps data strictly in RAM
  storageMode: process.env.STORAGE_MODE || 'json',
};

module.exports = config;

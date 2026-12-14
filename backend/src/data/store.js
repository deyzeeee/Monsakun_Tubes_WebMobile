const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const { isSupabaseConfigured } = require('../config/supabase');
const { usersSeed } = require('./seed/users.seed');
const { levelsSeed } = require('./seed/levels.seed');
const { questionsSeed } = require('./seed/questions.seed');
const { attemptsSeed } = require('./seed/attempts.seed');

const STORAGE_DIR = path.join(__dirname, '../../storage');
const DB_FILE = path.join(STORAGE_DIR, 'db.json');
const DB_TMP_FILE = path.join(STORAGE_DIR, 'db.json.tmp');
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function buildInitialData() {
  return {
    users: clone(usersSeed),
    levels: clone(levelsSeed),
    questions: clone(questionsSeed),
    attempts: clone(attemptsSeed),
  };
}

class DataStore {
  constructor() {
    this.useDisk =
      !IS_SERVERLESS &&
      (config.storageMode === 'json' ||
        (config.storageMode === 'auto' && !isSupabaseConfigured()));
    this.data = this._load();
  }

  _load() {
    if (this.useDisk && fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed.users && parsed.levels && parsed.questions && parsed.attempts) {
          return parsed;
        }
      } catch (err) {
        console.warn('[DataStore] Gagal membaca db.json, memuat ulang seed data:', err.message);
      }
    }

    const initial = buildInitialData();
    this._persist(initial);
    return initial;
  }

  _persist(data = this.data) {
    if (!this.useDisk) return;
    try {
      if (!fs.existsSync(STORAGE_DIR)) {
        fs.mkdirSync(STORAGE_DIR, { recursive: true });
      }
      // Atomic write: tulis ke file sementara lalu rename agar tidak corrupt bila server mati mendadak
      fs.writeFileSync(DB_TMP_FILE, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(DB_TMP_FILE, DB_FILE);
    } catch (err) {
      console.warn('[DataStore] Penyimpanan disk tidak tersedia, beralih ke in-memory:', err.message);
      this.useDisk = false;
    }
  }

  save() {
    this._persist(this.data);
  }

  reset() {
    this.data = buildInitialData();
    this._persist(this.data);
    return this.data;
  }

  get users() {
    return this.data.users;
  }

  get levels() {
    return this.data.levels;
  }

  get questions() {
    return this.data.questions;
  }

  get attempts() {
    return this.data.attempts;
  }
}

const store = new DataStore();

module.exports = { store };

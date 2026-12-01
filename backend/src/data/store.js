const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const { usersSeed } = require('./seed/users.seed');
const { levelsSeed } = require('./seed/levels.seed');
const { questionsSeed } = require('./seed/questions.seed');
const { attemptsSeed } = require('./seed/attempts.seed');

const STORAGE_DIR = path.join(__dirname, '../../storage');
const DB_FILE = path.join(STORAGE_DIR, 'db.json');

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
    this.data = this._load();
  }

  _load() {
    if (config.storageMode === 'json' && fs.existsSync(DB_FILE)) {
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
    if (config.storageMode !== 'json') return;
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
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

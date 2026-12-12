const { createClient } = require('@supabase/supabase-js');
const config = require('./env');

let cachedClient = null;

function isSupabaseConfigured() {
  return Boolean(config.supabaseUrl && config.supabaseKey);
}

function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(config.supabaseUrl, config.supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedClient;
}

module.exports = {
  isSupabaseConfigured,
  getSupabaseClient,
};

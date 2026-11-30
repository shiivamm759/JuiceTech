import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;
let isConfigured = false;

if (supabaseUrl && supabaseKey && supabaseUrl.startsWith('http')) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    isConfigured = true;
    console.log(`⚡ [Supabase Engine] Client connected to: ${supabaseUrl}`);
  } catch (err) {
    console.warn(`⚠️ [Supabase Engine] Failed to initialize: ${err.message}`);
  }
} else {
  console.log('ℹ️ [Supabase Engine] No credentials in .env. Running in Offline Viva / Fallback Store mode.');
}

/**
 * Check if Supabase client is configured and ready
 */
export const isSupabaseReady = () => isConfigured && supabase !== null;

/**
 * Health check helper for database connection
 */
export const testSupabaseConnection = async () => {
  if (!isSupabaseReady()) return { ready: false, message: 'Supabase credentials not configured' };
  try {
    const { data, error } = await supabase.from('juices').select('id').limit(1);
    if (error) throw error;
    return { ready: true, message: 'Connected to Supabase PostgreSQL database' };
  } catch (error) {
    return { ready: false, message: error.message };
  }
};

export { supabase };
export default supabase;

import { createClient } from '@supabase/supabase-js';

/**
 * UNIT V & VI: ASYNC API & DATA PERSISTENCE WITH SUPABASE
 * Direct client-side Supabase connection using Vite environment variables.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let supabase = null;
export const isSupabaseAvailable = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http')
);

if (isSupabaseAvailable) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    console.log('⚡ [Supabase Frontend] Connected to:', supabaseUrl);
  } catch (error) {
    console.warn('⚠️ [Supabase Frontend] Initialization error:', error.message);
  }
} else {
  console.info('ℹ️ [Supabase Frontend] Running via Express API and Fallback Store mode.');
}

export { supabase };
export default supabase;

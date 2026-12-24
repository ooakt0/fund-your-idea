import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const hasDatabase = Boolean(supabaseUrl && supabaseAnonKey);

// In demo mode visitors pick a sample person instead of signing up, and nothing they type leaves the browser.
export const isDemo = !hasDatabase || import.meta.env.VITE_REAL_ACCOUNTS !== 'true';

export const supabase = (hasDatabase ? createClient(supabaseUrl!, supabaseAnonKey!) : null) as SupabaseClient;

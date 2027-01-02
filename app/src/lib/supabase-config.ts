import config from '@/supabase.json';

// Both values are public by design: access is decided by the database rules in
// supabase/migrations. A key that starts with "sb_secret_" must never go here.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? config.url;
export const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? config.publishableKey;

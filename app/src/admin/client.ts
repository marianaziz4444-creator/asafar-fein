import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/supabase-config';

let client: SupabaseClient | undefined;

/** Undefined when no publishable key is set. */
export function supabase(): SupabaseClient | undefined {
  if (!PUBLISHABLE_KEY) return undefined;
  client ??= createClient(SUPABASE_URL, PUBLISHABLE_KEY);
  return client;
}

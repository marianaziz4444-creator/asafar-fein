import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Both values are public by design: access is decided by the database rules in
// supabase/migrations. A key that starts with "sb_secret_" must never go here.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://opzlaetwdjvpnxhcafwl.supabase.co';
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? 'sb_publishable__287jAxSKYgADc_CcN5Y8A_ScO_85Rt';

let client: SupabaseClient | undefined;

/** Undefined when no publishable key is set. */
export function supabase(): SupabaseClient | undefined {
  if (!PUBLISHABLE_KEY) return undefined;
  client ??= createClient(SUPABASE_URL, PUBLISHABLE_KEY);
  return client;
}

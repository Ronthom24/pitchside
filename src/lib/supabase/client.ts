import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
/** True only when the deployment has a Supabase project attached. Everything degrades to guest mode otherwise. */
export const accountsEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON)

let client: SupabaseClient | null = null
export function getBrowserClient(): SupabaseClient | null {
  if (!accountsEnabled) return null
  client ??= createBrowserClient(SUPABASE_URL!, SUPABASE_ANON!)
  return client
}

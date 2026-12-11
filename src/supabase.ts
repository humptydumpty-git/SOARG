import { createClient } from '@supabase/supabase-js'
import type { Listing } from './data'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const isSupabaseConfigured = Boolean(url && key)
export const supabase = isSupabaseConfigured ? createClient(url!, key!, {
  auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true },
}) : null

export async function loadListings(): Promise<Listing[]> {
  if (!supabase) return []
  const { data, error } = await supabase.from('tlinecars_listings').select('*').eq('is_published', true).order('created_at', { ascending:false })
  if (error) throw error
  return (data ?? []) as Listing[]
}

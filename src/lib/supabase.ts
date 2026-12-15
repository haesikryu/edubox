import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && key)
export const supabase = isSupabaseConfigured ? createClient(url, key) : null

export const localLive = import.meta.env.DEV && !isSupabaseConfigured
export const liveEnabled = localLive || (isSupabaseConfigured && import.meta.env.VITE_LIVE_ENABLED !== 'false')

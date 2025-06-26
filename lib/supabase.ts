import { createClient } from '@supabase/supabase-js'
import type { Database } from '~/types'

export type { Database }

// Server-side client (for server/api routes)
export const supabase = createClient<Database>(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
)

// Service role client (bypasses RLS for server operations)
export const supabaseAdmin = createClient<Database>(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Client-side composable
export const useSupabaseClient = () => {
  const config = useRuntimeConfig()
  return createClient<Database>(
    config.public.supabaseUrl,
    config.public.supabaseAnonKey,
    {
      auth: {
        redirectTo: `${window.location.origin}/`,
        persistSession: true,
      }
    }
  )
}
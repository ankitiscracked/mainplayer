import { createClient } from '@supabase/supabase-js'
import { decrypt } from '~/utils/encryption'

export async function getUserGeminiApiKey(authToken: string): Promise<string> {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase configuration missing')
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    global: {
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    }
  })

  const { data: { user }, error: userError } = await supabase.auth.getUser(authToken)
  
  if (userError || !user) {
    throw new Error('Invalid authentication token')
  }

  const { data: settings, error } = await supabase
    .from('user_settings')
    .select('encrypted_gemini_api_key')
    .eq('user_id', user.id)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw new Error('Failed to retrieve user settings')
  }

  // If user has no API key saved, fall back to environment variable
  if (!settings?.encrypted_gemini_api_key) {
    const fallbackKey = process.env.GEMINI_API_KEY
    if (!fallbackKey) {
      throw new Error('No API key configured. Please add your Gemini API key in settings.')
    }
    return fallbackKey
  }

  try {
    return decrypt(settings.encrypted_gemini_api_key)
  } catch (error) {
    throw new Error('Failed to decrypt API key')
  }
}
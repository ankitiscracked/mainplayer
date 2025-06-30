import { createClient } from '@supabase/supabase-js'
import { encrypt } from '~/utils/encryption'

export default defineEventHandler(async (event) => {
  try {
    // Get user from middleware context
    const user = event.context.user
    const token = event.context.authToken
    
    if (!user || !token) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Authentication required'
      })
    }
    const { apiKey } = await readBody(event)

    if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
      throw createError({
        statusCode: 400,
        statusMessage: 'API key is required'
      })
    }

    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Supabase configuration missing'
      })
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    })

    // User is already validated by middleware

    // Encrypt the API key
    const encryptedApiKey = encrypt(apiKey.trim())

    // Upsert user settings
    const { error } = await supabase
      .from('user_settings')
      .upsert({
        user_id: user.id,
        encrypted_gemini_api_key: encryptedApiKey,
        updated_at: new Date().toISOString()
      })

    if (error) {
      console.error('Database error:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Failed to save settings'
      })
    }

    return { success: true }
  } catch (error) {
    console.error('Settings POST error:', error)
    throw error
  }
})
import { createClient } from '@supabase/supabase-js'
import { encrypt } from '~/utils/encryption'

export default defineEventHandler(async (event) => {
  try {
    const authHeader = getHeader(event, 'authorization')
    if (!authHeader) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Authorization header required'
      })
    }

    const token = authHeader.replace('Bearer ', '')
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

    const { data: { user }, error: userError } = await supabase.auth.getUser(token)
    
    if (userError || !user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid token'
      })
    }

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
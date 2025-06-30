import { createClient } from '@supabase/supabase-js'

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

    // Update user settings to remove the API key
    const { error } = await supabase
      .from('user_settings')
      .update({
        encrypted_gemini_api_key: null,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user.id)

    if (error) {
      console.error('Database error:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Failed to remove API key'
      })
    }

    return { success: true }
  } catch (error) {
    console.error('Settings DELETE error:', error)
    throw error
  }
})
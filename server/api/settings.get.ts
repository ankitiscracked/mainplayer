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

    const { data: settings, error } = await supabase
      .from('user_settings')
      .select('encrypted_gemini_api_key')
      .eq('user_id', user.id)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 is "not found" error
      throw createError({
        statusCode: 500,
        statusMessage: 'Database error'
      })
    }

    return {
      data: {
        hasApiKey: !!settings?.encrypted_gemini_api_key
      }
    }
  } catch (error) {
    console.error('Settings GET error:', error)
    throw error
  }
})
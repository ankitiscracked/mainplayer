import OpenAI from 'openai'
import { GoogleGenAI } from "@google/genai"
import { uploadImageToR2, generateUniqueFileName } from '~/lib/r2'
import { generateAndUploadVoiceover } from '~/lib/voiceover'
import { supabase } from '~/lib/supabase'
import { generateSingleImageWithGemini } from '~/server/utils/gemini-image-generation'
import { getUserGeminiApiKey } from '~/server/utils/user-api-key'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { actId, act, theme, storyContext, storyId, actIndex, model = "openai" } = body

    if (!act || !theme) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Act data and theme are required'
      })
    }

    // Get auth token for user API key lookup
    const authHeader = getHeader(event, 'authorization')
    if (!authHeader) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Authorization header required'
      })
    }
    const authToken = authHeader.replace('Bearer ', '')

    const config = useRuntimeConfig()
    
    const themeStyles: Record<string, string> = {
      anime: 'Japanese anime style with expressive characters, vibrant colors, and dynamic poses',
      cinematic: 'Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition',
      abstract: 'Abstract art style using colors, shapes, and forms to represent emotions and concepts'
    }

    const prompt = `
Regenerate this single comic panel:

Act ${act.actNumber}
Scene: ${act.sceneDescription}
Comic Text: "${act.text}"

${storyContext ? `Story Context: This is part of a larger story - ${storyContext}` : ''}

Style: ${themeStyles[theme]}

Requirements:
- Comic book panel composition
- Space for text overlay: "${act.text}"
- Maintain visual consistency with ${theme} style
- Clear visual storytelling based on the scene description
- Professional comic book quality

Generate exactly 1 image for this act.
`

    let imageBytes: string

    if (model === "openai") {
      const client = new OpenAI({
        apiKey: config.openaiApiKey,
      })

      const response = await client.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: "1024x1024",
        response_format: "b64_json",
      })

      if (response.data && response.data[0] && response.data[0].b64_json) {
        imageBytes = response.data[0].b64_json
      } else {
        throw new Error('No image generated from OpenAI')
      }
    } else {
      // Use Gemini for image generation with user's API key
      const userApiKey = await getUserGeminiApiKey(authToken);
      imageBytes = await generateSingleImageWithGemini(prompt, theme, undefined, userApiKey)
    }
      
    // Upload to R2 and generate voiceover if storyId and actIndex are provided
    let imageUrl = ''
    let voiceoverUrl = ''
    if (storyId && actIndex !== undefined) {
      try {
        const fileName = generateUniqueFileName(storyId, actIndex)
        const base64Data = `data:image/png;base64,${imageBytes}`
        
        // Process image and voiceover concurrently
        const [uploadedImageUrl, uploadedVoiceoverUrl] = await Promise.all([
          uploadImageToR2(base64Data, fileName),
          generateAndUploadVoiceover(act.text, storyId, actIndex)
        ])
        
        imageUrl = uploadedImageUrl
        voiceoverUrl = uploadedVoiceoverUrl
      } catch (uploadError) {
        console.error('Error uploading regenerated content to R2:', uploadError)
        // Continue without R2 URLs
      }
    }

    const imageData = `data:image/png;base64,${imageBytes}`
    
    // Update the story act in database if actId is provided
    if (actId) {
      try {
        await supabase
          .from('story_acts')
          .update({
            image_data: imageData,
            image_url: imageUrl || undefined,
            voiceover_url: voiceoverUrl || undefined
          })
          .eq('id', actId)
      } catch (dbError) {
        console.error('Error updating story act in database:', dbError)
        // Continue without database update
      }
    }
    
    return {
      success: true,
      imageData,
      imageUrl,
      voiceoverUrl
    }

  } catch (error) {
    console.error('Act regeneration error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to regenerate act image'
    })
  }
})
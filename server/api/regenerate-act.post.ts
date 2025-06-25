import OpenAI from 'openai'
import { GoogleGenAI } from "@google/genai"
import { uploadImageToR2, generateUniqueFileName } from '~/lib/r2'
import { supabase } from '~/lib/supabase'
import { generateSingleImageWithGemini } from '~/server/utils/gemini-image-generation'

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
      // Use Gemini for image generation
      imageBytes = await generateSingleImageWithGemini(prompt, theme)
    }
      
    // Upload to R2 if storyId and actIndex are provided
    let imageUrl = ''
    if (storyId && actIndex !== undefined) {
      try {
        const fileName = generateUniqueFileName(storyId, actIndex)
        const base64Data = `data:image/png;base64,${imageBytes}`
        imageUrl = await uploadImageToR2(base64Data, fileName)
      } catch (uploadError) {
        console.error('Error uploading regenerated image to R2:', uploadError)
        // Continue without R2 URL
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
            image_url: imageUrl || undefined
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
      imageUrl
    }

  } catch (error) {
    console.error('Act regeneration error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to regenerate act image'
    })
  }
})
import { GoogleGenAI } from '@google/genai'
import { uploadImageToR2, generateUniqueFileName } from '~/lib/r2'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { act, theme, storyContext, workflowId, actIndex } = body

    if (!act || !theme) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Act data and theme are required'
      })
    }

    const config = useRuntimeConfig()
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey })

    const themeStyles: Record<string, string> = {
      anime: 'Japanese anime style with expressive characters, vibrant colors, and dynamic poses',
      cinematic: 'Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition',
      abstract: 'Abstract art style using colors, shapes, and forms to represent emotions and concepts'
    }

    const prompt = `
Regenerate this single comic panel:

Act ${act.actNumber}: ${act.title}
Scene: ${act.sceneDescription}
Comic Text: "${act.text}"

${storyContext ? `Story Context: This is part of a larger story - ${storyContext}` : ''}

Style: ${themeStyles[theme]}

Requirements:
- Comic book panel composition
- Space for text overlay: "${act.text}"
- Maintain visual consistency with ${theme} style
- Clear visual storytelling
- Professional comic book quality

Generate exactly 1 image for this act.
`

    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: prompt,
      config: {
        numberOfImages: 1,
      },
    })

    if (response.generatedImages && response.generatedImages.length > 0) {
      const generatedImage = response.generatedImages[0]
      const imageBytes = generatedImage.image!.imageBytes!
      
      // Upload to R2 if workflowId and actIndex are provided
      let imageUrl = ''
      if (workflowId && actIndex !== undefined) {
        try {
          const fileName = generateUniqueFileName(workflowId, actIndex)
          const base64Data = `data:image/png;base64,${imageBytes}`
          imageUrl = await uploadImageToR2(base64Data, fileName)
        } catch (uploadError) {
          console.error('Error uploading regenerated image to R2:', uploadError)
          // Continue without R2 URL
        }
      }
      
      return {
        success: true,
        imageData: `data:image/png;base64,${imageBytes}`,
        imageUrl: imageUrl
      }
    }

    throw new Error('No image generated')

  } catch (error) {
    console.error('Act regeneration error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to regenerate act image'
    })
  }
})
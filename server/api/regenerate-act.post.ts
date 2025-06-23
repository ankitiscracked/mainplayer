import { GoogleGenAI } from '@google/genai'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { act, theme, storyContext } = body

    if (!act || !theme) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Act data and theme are required'
      })
    }

    const config = useRuntimeConfig()
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey })

    const themeStyles = {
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
      const imageBytes = generatedImage.image.imageBytes
      
      return {
        success: true,
        imageData: `data:image/png;base64,${imageBytes}`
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
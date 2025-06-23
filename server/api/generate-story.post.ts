import { GoogleGenAI } from '@google/genai'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { theme, input } = body

    if (!theme || !input) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Theme and input are required'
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
Create a cohesive 3-panel visual story based on this emotional input: "${input}"

Style: ${themeStyles[theme]}

Generate exactly 3 images that tell a complete story with these requirements:
1. PANEL 1 (Setup): Establish the emotional state or situation
2. PANEL 2 (Conflict/Tension): Show the peak of the emotional journey
3. PANEL 3 (Resolution): Provide closure or transformation

Maintain consistent visual elements throughout:
- Character appearance (if applicable)
- Color palette that reflects the emotional tone
- Setting/environment consistency
- ${themeStyles[theme]}

Each image should flow naturally to the next, creating a cohesive narrative arc.
`

    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: prompt,
      config: {
        numberOfImages: 3,
      },
    })

    const panels = []
    const panelDescriptions = [
      'The beginning of your emotional journey',
      'The heart of the experience', 
      'Finding resolution and growth'
    ]

    for (let i = 0; i < response.generatedImages.length; i++) {
      const generatedImage = response.generatedImages[i]
      const imageBytes = generatedImage.image.imageBytes
      
      panels.push({
        imageData: `data:image/png;base64,${imageBytes}`,
        description: panelDescriptions[i]
      })
    }

    const story = {
      title: generateTitle(input),
      theme: theme,
      panels: panels,
      generatedAt: new Date().toISOString()
    }

    return story

  } catch (error) {
    console.error('Story generation error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to generate story'
    })
  }
})

function generateTitle(input: string): string {
  const words = input.split(' ').slice(0, 3)
  return words.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') + ' Story'
}
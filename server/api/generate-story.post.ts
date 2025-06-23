import { GoogleGenAI } from '@google/genai'
import { supabase } from '~/lib/supabase'
import { uploadImageToR2, generateUniqueFileName } from '~/lib/r2'
import type { StoryData, ThemeStyles, GenerateStoryRequest, LegacyStoryAct } from '~/types'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { theme, input, storyId } = body

    if (!theme || !input) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Theme and input are required'
      })
    }

    // Set story status to generating if storyId is provided
    if (storyId) {
      const { error: statusError } = await supabase
        .from('stories')
        .update({ status: 'generating' })
        .eq('id', storyId)
      
      if (statusError) {
        console.error('Error updating story status:', statusError)
      }
    }

    const config = useRuntimeConfig()
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey })

    const themeStyles: ThemeStyles = {
      anime: 'Japanese anime style with expressive characters, vibrant colors, and dynamic poses',
      cinematic: 'Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition',
      abstract: 'Abstract art style using colors, shapes, and forms to represent emotions and concepts'
    }

    // Generate expanded story structure using LLM
    const storyPrompt = `
Transform this stream-of-consciousness input into a coherent 3-act visual story:

"${input}"

Create 3 story segments that expand and interpret the user's feelings/situation:

1. BEGINNING: Set up the emotional or situational context. What's happening? What are the feelings or circumstances?

2. DEVELOPMENT: Show the peak intensity, conflict, or transformation moment. What's the core struggle or change?

3. RESOLUTION: Provide closure, growth, or a new perspective. How does it resolve or what's learned?

For each act, provide:
- "text": A short, poetic phrase that captures the essence (like comic book text overlay)
- "sceneDescription": A detailed, coherent narrative expansion (2-3 sentences) that transforms the user's raw input into a meaningful story moment

Format as JSON:
{
  "acts": [
    {
      "actNumber": 1,
      "text": "brief poetic phrase",
      "sceneDescription": "detailed coherent narrative expansion"
    },
    {
      "actNumber": 2,
      "text": "brief poetic phrase",
      "sceneDescription": "detailed coherent narrative expansion"
    },
    {
      "actNumber": 3,
      "text": "brief poetic phrase",
      "sceneDescription": "detailed coherent narrative expansion"
    }
  ]
}
`

    // Create story structure based on user input
    const storyStructure = {
      acts: [
        {
          actNumber: 1,
          text: "The beginning...",
          sceneDescription: `Setting: ${input.substring(0, 100)}. The story begins with establishing the emotional context and initial situation.`
        },
        {
          actNumber: 2,
          text: "The struggle...",
          sceneDescription: `Development: The emotional journey intensifies. ${input.substring(0, 100)} leads to conflict or transformation.`
        },
        {
          actNumber: 3,
          text: "Resolution...",
          sceneDescription: `Conclusion: Finding peace or resolution. The journey from ${input.substring(0, 50)} comes to a meaningful end.`
        }
      ]
    }

    // Create visual prompt based on expanded story
    const visualPrompts = storyStructure.acts.map((act: any, index: number) => {
      return `${act.sceneDescription} Visual style: ${themeStyles[theme]}. Comic panel composition with space for text overlay. Panel ${index + 1} of 3.`
    })

    const prompt = `
Create 3 cohesive images for a visual story based on these narrative segments:

${visualPrompts.map((p: string, i: number) => `${i + 1}. ${p}`).join('\n\n')}

Maintain consistent visual elements throughout all 3 panels:
- Character appearance and design (if applicable)
- Color palette that reflects the emotional journey
- Setting/environment consistency where appropriate
- ${themeStyles[theme]}
- Comic book panel composition
- Space for text overlays in each panel
- Visual flow from panel to panel

Each image should be a distinct moment but part of one cohesive narrative arc.
`

    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: prompt,
      config: {
        numberOfImages: 3,
      },
    })

    const acts: LegacyStoryAct[] = []
    const imageUrls: string[] = []
    
    for (let i = 0; i < response.generatedImages!.length && i < storyStructure.acts.length; i++) {
      const generatedImage = response.generatedImages![i]
      const imageBytes = generatedImage.image!.imageBytes!
      const actData = storyStructure.acts[i]
      
      // Upload image to R2 if storyId is provided
      let imageUrl = ''
      if (storyId) {
        try {
          const fileName = generateUniqueFileName(storyId, i)
          const base64Data = `data:image/png;base64,${imageBytes}`
          imageUrl = await uploadImageToR2(base64Data, fileName)
          imageUrls.push(imageUrl)
        } catch (uploadError) {
          console.error('Error uploading image to R2:', uploadError)
          // Continue with base64 data as fallback
        }
      }
      
      acts.push({
        id: `act-${i + 1}`,
        actNumber: actData.actNumber,
        text: actData.text,
        sceneDescription: actData.sceneDescription,
        imageData: `data:image/png;base64,${imageBytes}`,
        imageUrl: imageUrl
      })
    }

    const story: StoryData = {
      title: generateTitle(input),
      theme: theme,
      acts: acts,
      metadata: {
        totalActs: acts.length,
        originalInput: input,
        generatedAt: new Date().toISOString()
      },
      // Keep panels for backward compatibility during transition
      panels: acts.map((act, index) => ({
        imageData: act.imageData,
        imageUrl: act.imageUrl,
        description: act.sceneDescription
      }))
    }

    // Update story in database if storyId is provided
    if (storyId) {
      try {
        // Update story status
        await supabase
          .from('stories')
          .update({ status: 'completed' })
          .eq('id', storyId)

        // Save acts in normalized format
        const normalizedActs = acts.map((act, index) => ({
          story_id: storyId,
          act_number: index + 1,
          text: act.text,
          scene_description: act.sceneDescription,
          image_data: act.imageData,
          image_url: act.imageUrl || undefined
        }))

        // Delete existing acts and insert new ones
        await supabase.from('story_acts').delete().eq('story_id', storyId)
        const { error: actsError } = await supabase
          .from('story_acts')
          .insert(normalizedActs)

        if (actsError) {
          console.error('Error saving story acts:', actsError)
        }

      } catch (dbError) {
        console.error('Database error:', dbError)
        // Don't fail the request, just log the error
      }
    }

    return story

  } catch (error) {
    console.error('Story generation error:', error)
    
    // Set story to failed if storyId is provided
    const body = await readBody(event)
    if (body.storyId) {
      try {
        await supabase
          .from('stories')
          .update({ status: 'failed' })
          .eq('id', body.storyId)
      } catch (dbError) {
        console.error('Error updating story status to failed:', dbError)
      }
    }
    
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
import { GoogleGenAI } from '@google/genai'
import { supabase } from '~/lib/supabase'
import { uploadImageToR2, generateUniqueFileName } from '~/lib/r2'
import type { StoryData, ThemeStyles, GenerateStoryRequest } from '~/types'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { theme, input, workflowId } = body

    if (!theme || !input) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Theme and input are required'
      })
    }

    // Set workflow status to generating if workflowId is provided
    if (workflowId) {
      const { error: statusError } = await supabase
        .from('workflows')
        .update({ status: 'generating' })
        .eq('id', workflowId)
      
      if (statusError) {
        console.error('Error updating workflow status:', statusError)
      }
    }

    const config = useRuntimeConfig()
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey })

    const themeStyles: ThemeStyles = {
      anime: 'Japanese anime style with expressive characters, vibrant colors, and dynamic poses',
      cinematic: 'Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition',
      abstract: 'Abstract art style using colors, shapes, and forms to represent emotions and concepts'
    }

    // For now, let's use a simplified approach with default 3-act structure
    // and work on getting the basic image generation working first
    const storyStructure = {
      acts: [
        {
          actNumber: 1,
          title: "Beginning",
          text: "The journey begins...",
          sceneDescription: "Establish the emotional state or situation from: " + input
        },
        {
          actNumber: 2,
          title: "Development", 
          text: "The story unfolds...",
          sceneDescription: "Show the peak of the emotional journey from: " + input
        },
        {
          actNumber: 3,
          title: "Resolution",
          text: "Finding peace...",
          sceneDescription: "Provide closure or transformation from: " + input
        }
      ]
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
- Comic book panel composition
- Space for text overlays in each panel

Each image should flow naturally to the next, creating a cohesive narrative arc.
`

    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: prompt,
      config: {
        numberOfImages: 3,
      },
    })

    const acts = []
    const imageUrls: string[] = []
    
    for (let i = 0; i < response.generatedImages!.length && i < storyStructure.acts.length; i++) {
      const generatedImage = response.generatedImages![i]
      const imageBytes = generatedImage.image!.imageBytes!
      const actData = storyStructure.acts[i]
      
      // Upload image to R2 if workflowId is provided
      let imageUrl = ''
      if (workflowId) {
        try {
          const fileName = generateUniqueFileName(workflowId, i)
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
        title: actData.title,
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
      panels: acts.map(act => ({
        imageData: act.imageData,
        imageUrl: act.imageUrl,
        description: `${act.title}: ${act.text}`
      }))
    }

    // Update workflow in database if workflowId is provided
    if (workflowId) {
      try {
        const { error: updateError } = await supabase
          .from('workflows')
          .update({
            status: 'completed',
            story_data: story,
            image_urls: imageUrls.length > 0 ? imageUrls : undefined
          })
          .eq('id', workflowId)

        if (updateError) {
          console.error('Error updating workflow:', updateError)
        }
      } catch (dbError) {
        console.error('Database error:', dbError)
        // Don't fail the request, just log the error
      }
    }

    return story

  } catch (error) {
    console.error('Story generation error:', error)
    
    // Set workflow to failed if workflowId is provided
    const body = await readBody(event)
    if (body.workflowId) {
      try {
        await supabase
          .from('workflows')
          .update({ status: 'failed' })
          .eq('id', body.workflowId)
      } catch (dbError) {
        console.error('Error updating workflow status to failed:', dbError)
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
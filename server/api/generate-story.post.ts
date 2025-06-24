import { GoogleGenAI } from '@google/genai'
import type { GenerateStoryRequest } from '~/types'
import { createStoryStructure, createVisualPrompts } from '~/server/utils/story-generation'
import { processGeneratedImages } from '~/server/utils/image-processing'
import { updateStoryStatus, saveStoryActs, createStoryWithoutActs } from '~/server/utils/database-operations'
import { buildStoryData } from '~/server/utils/story-builder'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { theme, input, storyId } = body
  let currentStoryId = storyId

  try {
    if (!theme || !input) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Theme and input are required'
      })
    }

    // Set story status to generating if storyId is provided
    if (storyId) {
      await updateStoryStatus(storyId, 'generating')
    }

    const config = useRuntimeConfig()
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey })

    // Create story structure and visual prompts
    const storyStructure = createStoryStructure(input)
    const prompt = createVisualPrompts(storyStructure, theme)

    // Generate images
    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: prompt,
      config: {
        numberOfImages: 3,
      },
    })

    // If no storyId provided, create story first to get an ID for R2 uploads
    if (!currentStoryId) {
      const story = buildStoryData(input, theme, []) // Empty acts initially
      currentStoryId = await createStoryWithoutActs(story, theme, input)
    }

    // Process generated images and upload to R2 (now we have a storyId)
    const { acts } = await processGeneratedImages(
      response.generatedImages!,
      storyStructure,
      currentStoryId
    )

    // Build story data structure
    const story = buildStoryData(input, theme, acts)

    // Update story with acts and set to completed
    await updateStoryStatus(currentStoryId, 'completed')
    await saveStoryActs(currentStoryId, acts)

    return story

  } catch (error) {
    console.error('Story generation error:', error)
    
    // Set story to failed if we have a storyId (either provided or created)
    if (currentStoryId) {
      await updateStoryStatus(currentStoryId, 'failed')
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to generate story'
    })
  }
})
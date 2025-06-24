import type { StoryData, LegacyStoryAct } from '~/types'
import { generateTitle } from './story-generation'

export function buildStoryData(
  input: string,
  theme: string,
  acts: LegacyStoryAct[]
): StoryData {
  return {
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
}
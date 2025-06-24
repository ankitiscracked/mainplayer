import type { ThemeStyles } from '~/types'

export const themeStyles: ThemeStyles = {
  anime: 'Japanese anime style with expressive characters, vibrant colors, and dynamic poses',
  cinematic: 'Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition',
  abstract: 'Abstract art style using colors, shapes, and forms to represent emotions and concepts'
}

export function createStoryStructure(input: string) {
  return {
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
}

export function createVisualPrompts(storyStructure: any, theme: string) {
  const visualPrompts = storyStructure.acts.map((act: any, index: number) => {
    return `${act.sceneDescription} Visual style: ${themeStyles[theme]}. Comic panel composition with space for text overlay. Panel ${index + 1} of 3.`
  })

  return `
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
}

export function generateTitle(input: string): string {
  const words = input.split(' ').slice(0, 3)
  return words.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') + ' Story'
}
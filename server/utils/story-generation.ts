import type { StoryAct, StoryStructure, ThemeStyles } from "~/types";

export const themeStyles: ThemeStyles = {
  anime:
    "Japanese anime style with expressive characters, vibrant colors, and dynamic poses",
  cinematic:
    "Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition",
  abstract:
    "Abstract art style using colors, shapes, and forms to represent emotions and concepts",
};

export function createStoryPrompt(input: string, theme: string) {
  const wordCount = input.split(" ").length;
  let suggestedChunks = "";

  if (wordCount < 50) {
    suggestedChunks = "Break this into 2-3 meaningful chunks.";
  } else if (wordCount < 150) {
    suggestedChunks = "Break this into 3-5 meaningful chunks.";
  } else if (wordCount < 300) {
    suggestedChunks = "Break this into 5-7 meaningful chunks.";
  } else {
    suggestedChunks = "Break this into 7-10 meaningful chunks.";
  }

  return `You are a skilled storyteller. Take the following user input and transform it into a coherent, engaging story while preserving the original writing style, tone, and theme.

User Input:
"${input}"

Instructions:
1. Rewrite this input as a compelling story, maintaining the original voice and emotional tone
2. ${suggestedChunks} Each chunk should represent a meaningful moment or scene in the story
3. Each chunk should be substantial enough to stand alone but contribute to the overall narrative
4. Maintain narrative flow and coherence between chunks
5. Preserve any specific details, emotions, or themes from the original input
6. Don't add characters or plot elements that weren't implied in the original input

The sceneDescription for each act should be detailed enough for image generation, focusing on visual elements, setting, mood, and any characters or objects that should be depicted. Make each sceneDescription specific to that particular moment in the story.`;
}

export function createStorySchema() {
  return {
    type: "object" as const,
    properties: {
      acts: {
        type: "array" as const,
        items: {
          type: "object" as const,
          properties: {
            act_number: { type: "integer" as const },
            text: { type: "string" as const },
            scene_description: { type: "string" as const },
          },
          required: ["act_number", "text", "scene_description"],
          propertyOrdering: ["act_number", "text", "scene_description"],
        },
      },
    },
    required: ["acts"],
  };
}

export function createVisualPrompts(
  storyStructure: StoryStructure,
  theme: string
) {
  const totalPanels = storyStructure.acts.length;
  const visualPrompts = storyStructure.acts.map(
    (act: StoryAct, index: number) => {
      return `${act.scene_description} Visual style: ${
        themeStyles[theme]
      }. Comic panel composition with space for text overlay. Panel ${
        index + 1
      } of ${totalPanels}.`;
    }
  );

  return `
Create ${totalPanels} cohesive images for a visual story based on these narrative segments:

${visualPrompts.map((p: string, i: number) => `${i + 1}. ${p}`).join("\n\n")}

Maintain consistent visual elements throughout all ${totalPanels} panels:
- Character appearance and design (if applicable)
- Color palette that reflects the emotional journey
- Setting/environment consistency where appropriate
- ${themeStyles[theme]}
- Comic book panel composition
- Space for text overlays in each panel
- Visual flow from panel to panel

Each image should be a distinct moment but part of one cohesive narrative arc.
`;
}

export function createIndividualVisualPromptsForGemini(
  storyStructure: StoryStructure,
  theme: string
) {
  const totalPanels = storyStructure.acts.length;

  return storyStructure.acts.map((act: StoryAct, index: number) => {
    return `${act.scene_description}

Visual style: ${themeStyles[theme]}
Comic panel composition with space for text overlay.
Panel ${index + 1} of ${totalPanels}.

Maintain visual consistency with other panels:
- Character appearance and design (if applicable)
- Color palette that reflects the emotional journey  
- Setting/environment consistency where appropriate
- Professional comic book quality
- Clear visual storytelling for this specific moment`;
  });
}

export function generateTitle(input: string): string {
  const words = input.split(" ").slice(0, 3);
  return (
    words
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ") + " Story"
  );
}

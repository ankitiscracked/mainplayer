import type {
  StoryAct,
  StoryStructure,
  ThemeStyles,
  CharacterDescriptions,
  TemplateData,
} from "~/types";
import { formatCharacterDescriptionsForPrompt } from "./character-extraction";
import { GoogleGenAI } from "@google/genai";
import { createError } from "h3";

export const themeStyles: ThemeStyles = {
  anime:
    "Japanese anime style with expressive characters, vibrant colors, and dynamic poses",
  cinematic:
    "Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition",
  abstract:
    "Abstract art style using colors, shapes, and forms to represent emotions and concepts",
};

export function createStoryPrompt(input: string) {
  const wordCount = input.split(" ").length;
  let suggestedChunks = "";

  // Break into meaningful story chunks for coherent structure
  if (wordCount < 50) {
    suggestedChunks = "Break this into 4-6 meaningful story chunks.";
  } else if (wordCount < 150) {
    suggestedChunks = "Break this into 6-8 meaningful story chunks.";
  } else if (wordCount < 300) {
    suggestedChunks = "Break this into 8-12 meaningful story chunks.";
  } else {
    suggestedChunks = "Break this into 12-16 meaningful story chunks.";
  }

  return `You are a skilled storyteller. Take the following user input and transform it into a coherent, engaging story while preserving the original writing style, tone, and theme.
  
  User Input:
  "${input}"
  
  Instructions:
  1. Rewrite this input as a compelling story, maintaining the original voice and emotional tone
  2. ${suggestedChunks} Each chunk should represent a meaningful part of the story that maintains coherent structure
  3. Break the story into logical narrative segments that flow naturally from one to the next
  4. Maintain narrative flow and coherence between chunks
  5. Preserve any specific details, emotions, or themes from the original input
  6. Don't add characters or plot elements that weren't implied in the original input
  
  IMPORTANT: The "sceneDescription" should be detailed enough for image generation, focusing on visual elements, setting, mood, and any characters or objects that should be depicted.
  Example sceneDescription: "A young woman with brown curly hair hesitantly reaches for an old wooden door handle, her face showing nervousness and anticipation, warm golden light spilling from behind the door"`;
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

export function createIndividualImagePrompts(
  storyStructure: StoryStructure,
  characterDescriptions: CharacterDescriptions,
  templateData: TemplateData
) {
  const characterPrompt = characterDescriptions
    ? formatCharacterDescriptionsForPrompt(characterDescriptions)
    : "";

  return storyStructure.acts.map((act: StoryAct, index: number) => {
    return `
  Scene Description:
  ${act.scene_description}

  Visual Style:
  ${createVisualStylePrompt(templateData)}

  Character Details:
  ${characterPrompt}`;
  });
}

function createVisualStylePrompt(templateData: TemplateData) {
  let stylePrompt = "";
  const { artisticStyle, mood, setting, description } = templateData;
  if (artisticStyle) {
    stylePrompt = `${artisticStyle} art style`;
  }
  if (mood) {
    stylePrompt += `, ${mood} mood`;
  }
  if (setting) {
    stylePrompt += `, set in ${setting}`;
  }
  if (description) {
    stylePrompt += `\n\n Description: ${description}`;
  }

  return stylePrompt;
}

export function generateTitle(input: string): string {
  const words = input.split(" ").slice(0, 3);
  return (
    words
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ") + " Story"
  );
}

export async function getStoryStructure(input: string, geminiApiKey: string) {
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });

  // Generate story structure using Gemini structured output
  const storyPrompt = createStoryPrompt(input);
  const storySchema = createStorySchema();

  const storyResponse = await ai.models.generateContent({
    model: "gemini-1.5-flash",
    contents: storyPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: storySchema,
    },
  });

  // Parse the structured output
  const storyText = storyResponse.text;
  let storyStructure: StoryStructure;
  try {
    storyStructure = JSON.parse(storyText!);
  } catch (error) {
    console.error("Failed to parse story structure:", storyText);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to generate story structure",
    });
  }
  return storyStructure;
}

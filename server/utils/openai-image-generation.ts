import OpenAI from "openai";
import type { CharacterDescriptions } from "~/types";
import { formatCharacterDescriptionsForPrompt } from './character-extraction';

export async function generateImagesWithOpenAI(
  visualPrompts: string[],
  theme: string
): Promise<string[]> {
  const config = useRuntimeConfig();
  const client = new OpenAI({
    apiKey: config.openaiApiKey,
  });

  const base64Images: string[] = [];

  // Generate images one by one to handle individual prompts
  for (const prompt of visualPrompts) {
    try {
      const response = await client.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: "1024x1024",
        response_format: "b64_json",
      });

      if (response.data && response.data[0] && response.data[0].b64_json) {
        base64Images.push(response.data[0].b64_json);
      } else {
        throw new Error("No image data received from OpenAI");
      }
    } catch (error) {
      console.error(`Error generating image for prompt: ${prompt}`, error);
      throw error;
    }
  }

  return base64Images;
}

export function createIndividualVisualPrompts(
  storyStructure: any,
  theme: string,
  characterDescriptions?: CharacterDescriptions
): string[] {
  const themeStyles = {
    anime:
      "Japanese anime style with expressive characters, vibrant colors, and dynamic poses",
    cinematic:
      "Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition",
    abstract:
      "Abstract art style using colors, shapes, and forms to represent emotions and concepts",
  };

  const characterPrompt = characterDescriptions ? formatCharacterDescriptionsForPrompt(characterDescriptions) : '';

  return storyStructure.acts.map((act: any, index: number) => {
    return `${act.sceneDescription}. Visual style: ${
      themeStyles[theme as keyof typeof themeStyles]
    }. Comic panel composition with space for text overlay. High quality, detailed artwork.${characterPrompt}`;
  });
}

import { GoogleGenAI } from "@google/genai";
import type { CharacterDescriptions } from "~/types";
import { formatCharacterDescriptionsForPrompt } from './character-extraction';

export async function generateImagesWithGemini(
  visualPrompts: string[],
  theme: string,
  characterDescriptions?: CharacterDescriptions,
  apiKey?: string
): Promise<string[]> {
  const geminiApiKey = apiKey || useRuntimeConfig().geminiApiKey;
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });

  const themeStyles: Record<string, string> = {
    anime:
      "Japanese anime style with expressive characters, vibrant colors, and dynamic poses",
    cinematic:
      "Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition",
    abstract:
      "Abstract art style using colors, shapes, and forms to represent emotions and concepts",
  };

  const characterPrompt = characterDescriptions ? formatCharacterDescriptionsForPrompt(characterDescriptions) : '';

  const imageGenerationPromises = visualPrompts.map(async (prompt) => {
    const enhancedPrompt = `
${prompt}

Style: ${themeStyles[theme]}
${characterPrompt}
Requirements:
- Comic book panel composition
- High quality professional illustration
- Clear visual storytelling
- Maintain visual consistency with ${theme} style
- 1024x1024 resolution
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-preview-image-generation",
      contents: enhancedPrompt,
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("No content parts in response");
    }

    // Extract image data from response
    for (const part of response.candidates[0].content.parts) {
      if (part.text) {
        console.log("Generated image prompt:", part.text);
      } else if (part.inlineData) {
        const imageData = part.inlineData.data;
        if (imageData) {
          return imageData;
        } else {
          throw new Error("No image data in response");
        }
      }
    }

    throw new Error("No image generated in response");
  });

  try {
    const base64Images = await Promise.all(imageGenerationPromises);
    return base64Images;
  } catch (error) {
    console.error("Error generating images with Gemini:", error);
    throw error;
  }
}

export async function generateSingleImageWithGemini(
  prompt: string,
  theme: string,
  characterDescriptions?: CharacterDescriptions,
  apiKey?: string
): Promise<string> {
  const geminiApiKey = apiKey || useRuntimeConfig().geminiApiKey;
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });

  const themeStyles: Record<string, string> = {
    anime:
      "Japanese anime style with expressive characters, vibrant colors, and dynamic poses",
    cinematic:
      "Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition",
    abstract:
      "Abstract art style using colors, shapes, and forms to represent emotions and concepts",
  };

  const characterPrompt = characterDescriptions ? formatCharacterDescriptionsForPrompt(characterDescriptions) : '';

  const enhancedPrompt = `
${prompt}

Style: ${themeStyles[theme]}
${characterPrompt}
Requirements:
- Comic book panel composition
- High quality professional illustration
- Clear visual storytelling
- Maintain visual consistency with ${theme} style
- 1024x1024 resolution
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: enhancedPrompt,
            },
          ],
        },
      ],
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    // Extract image data from response
    const imageParts = response.parts?.filter((part) => part.image);
    if (imageParts && imageParts.length > 0) {
      const imageData = imageParts[0].image?.data;
      if (imageData) {
        return imageData;
      } else {
        throw new Error("No image data in response");
      }
    } else {
      throw new Error("No image generated in response");
    }
  } catch (error) {
    console.error("Error generating single image with Gemini:", error);
    throw error;
  }
}

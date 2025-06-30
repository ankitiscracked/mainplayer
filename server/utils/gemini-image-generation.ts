import { GenerateContentResponse, GoogleGenAI } from "@google/genai";
import type { CharacterDescriptions } from "~/types";
import { formatCharacterDescriptionsForPrompt } from "./character-extraction";
import { Modality } from "@google/genai";
import _ from "lodash";

interface ImageGenerationRequest {
  model: string;
  contents: string;
  config: {
    responseModalities: Modality[];
  };
}

function getThemeStyles(): Record<string, string> {
  return {
    anime:
      "Japanese anime style with expressive characters, vibrant colors, and dynamic poses",
    cinematic:
      "Cinematic movie style with dramatic lighting, realistic proportions, and film-like composition",
    abstract:
      "Abstract art style using colors, shapes, and forms to represent emotions and concepts",
  };
}

function buildEnhancedPrompt(
  prompt: string,
  theme: string,
  characterDescriptions?: CharacterDescriptions,
  templateData?: { artisticStyle?: string; mood?: string; setting?: string }
): string {
  const themeStyles = getThemeStyles();
  const characterPrompt = characterDescriptions
    ? formatCharacterDescriptionsForPrompt(characterDescriptions)
    : "";

  // Build style prompt based on template data or theme
  let stylePrompt = themeStyles[theme] || "";
  if (templateData) {
    const { artisticStyle, mood, setting } = templateData;
    if (artisticStyle) {
      stylePrompt = `${artisticStyle} art style`;
    }
    if (mood) {
      stylePrompt += `, ${mood} mood`;
    }
    if (setting) {
      stylePrompt += `, set in ${setting}`;
    }
  }

  return `
${prompt}

Style: ${stylePrompt}
${characterPrompt}
Requirements:
- Comic book panel composition
- High quality professional illustration
- Clear visual storytelling
- Maintain visual consistency with ${stylePrompt}
- 1024x1024 resolution
`;
}

function createImageGenerationRequest(
  enhancedPrompt: string
): ImageGenerationRequest {
  return {
    model: "gemini-2.0-flash-preview-image-generation",
    contents: enhancedPrompt,
    config: {
      responseModalities: [Modality.TEXT, Modality.IMAGE],
    },
  };
}

function extractImageDataFromResponse(
  response: GenerateContentResponse
): string {
  const imageParts = response.candidates?.[0]?.content?.parts?.filter(
    (part) => part.inlineData
  );
  if (imageParts && !_.isEmpty(imageParts)) {
    const imageData = imageParts[0].inlineData?.data;
    if (imageData) {
      return imageData;
    } else {
      throw new Error("No image data in the image part");
    }
  } else {
    throw new Error("No image generated in response");
  }
}

export async function generateSingleImage(
  prompt: string,
  theme: string,
  characterDescriptions?: CharacterDescriptions,
  apiKey?: string,
  templateData?: { artisticStyle?: string; mood?: string; setting?: string }
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: apiKey });

  const enhancedPrompt = buildEnhancedPrompt(
    prompt,
    theme,
    characterDescriptions,
    templateData
  );
  const request = createImageGenerationRequest(enhancedPrompt);

  try {
    const response = await ai.models.generateContent(request);
    return extractImageDataFromResponse(response);
  } catch (error) {
    console.error("Error generating single image with Gemini:", error);
    throw error;
  }
}

export async function generateImages(
  visualPrompts: string[],
  theme: string,
  characterDescriptions?: CharacterDescriptions,
  apiKey?: string,
  templateData?: { artisticStyle?: string; mood?: string; setting?: string }
): Promise<string[]> {
  const imageGenerationPromises = visualPrompts.map(async (prompt) => {
    return generateSingleImage(
      prompt,
      theme,
      characterDescriptions,
      apiKey,
      templateData
    );
  });

  try {
    const base64Images = await Promise.all(imageGenerationPromises);
    return base64Images;
  } catch (error) {
    console.error("Error generating images with Gemini:", error);
    throw error;
  }
}

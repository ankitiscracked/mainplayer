import { GenerateContentResponse, GoogleGenAI } from "@google/genai";
import type { CharacterDescriptions, StoryLayout } from "~/types";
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

export async function generateSingleImageWithWorkersAI(
  prompt: string,
  event: any,
  aspectRatio: string
): Promise<string> {
  console.log("\n\nprompt:\n", prompt);

  const AI = event.context.cloudflare?.env?.AI;
  const response = await AI.run("@cf/black-forest-labs/flux-1-schnell", {
    prompt,
    aspect_ratio: aspectRatio,
  });

  if (!response.image) {
    throw new Error("No image generated in response");
  }

  return response.image;
}

export async function generateSingleImageUsingImagen(
  prompt: string,
  apiKey?: string
): Promise<string> {
  console.log("prompt", prompt);

  const ai = new GoogleGenAI({ apiKey: apiKey });

  const response = await ai.models.generateImages({
    model: "imagen-4.0-generate-preview-06-06",
    prompt: prompt,
  });

  if (!response.generatedImages || _.isEmpty(response.generatedImages)) {
    throw new Error("No image generated in response");
  }

  const generatedImage = response.generatedImages[0];
  const imageBytes = generatedImage.image?.imageBytes;

  if (!imageBytes) {
    throw new Error("No image bytes in generated image");
  }

  return imageBytes;
}

export async function generateSingleImageUsingGemini(
  prompt: string,
  apiKey?: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: apiKey });
  console.log("enhancedPrompt", prompt);

  const request = createImageGenerationRequest(prompt);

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
  event: any,
  aspectRatio: string
): Promise<string[]> {
  const imageGenerationPromises = visualPrompts.map(async (prompt) => {
    return generateSingleImageWithWorkersAI(prompt, event, aspectRatio);
  });

  try {
    const base64Images = await Promise.all(imageGenerationPromises);
    return base64Images;
  } catch (error) {
    console.error("Error generating images with Gemini:", error);
    throw error;
  }
}

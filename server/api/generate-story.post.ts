import { GoogleGenAI } from "@google/genai";
import {
  generateVoiceover,
  generateVoiceoverFileName,
  uploadVoiceoverToR2,
} from "~/lib/voiceover";
import { extractCharacterDescriptions } from "~/server/utils/character-extraction";
import {
  createStoryWithoutActs,
  saveStoryActs,
  updateStoryStatus,
} from "~/server/utils/database-operations";
import { generateImagesWithGemini } from "~/server/utils/gemini-image-generation";
import { processImagesOnly } from "~/server/utils/image-processing";
import { generateVideosWithLuma } from "~/server/utils/luma-video-generation";
import {
  createIndividualVisualPromptsForGemini,
  createStoryPrompt,
  createStorySchema,
  generateTitle,
} from "~/server/utils/story-generation";
import { getUserGeminiApiKey } from "~/server/utils/user-api-key";
import {
  CharacterDescriptions,
  StoryAct,
  StoryRecord,
  StoryStructure,
  StoryWithActs,
} from "~/types";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { theme, input, storyId, model = "gemini", mode = "comic" } = body;
  let currentStoryId = storyId;

  try {
    if (!theme || !input) {
      throw createError({
        statusCode: 400,
        statusMessage: "Theme and input are required",
      });
    }

    // Get auth token for user API key lookup
    const authHeader = getHeader(event, "authorization");
    if (!authHeader) {
      throw createError({
        statusCode: 401,
        statusMessage: "Authorization header required",
      });
    }
    const authToken = authHeader.replace("Bearer ", "");

    // Set story status to generating if storyId is provided
    if (storyId) {
      await updateStoryStatus(storyId, "generating");
    }

    // Extract character descriptions for consistent visuals
    const characterDescriptions: CharacterDescriptions =
      await extractCharacterDescriptions(input, authToken);

    let storyStructure: StoryStructure = await getStoryStructure(
      input,
      theme,
      authToken
    );
    let acts: StoryAct[] = [];

    // If no storyId provided, create story first to get an ID for R2 uploads
    if (!currentStoryId) {
      const story = createStory(input, theme, mode, characterDescriptions);
      currentStoryId = await createStoryWithoutActs(story);
    }

    if (mode === "video") {
      acts = await generateVideoActs(storyStructure, currentStoryId);
    } else {
      acts = await generateImageActs(
        storyStructure,
        theme,
        characterDescriptions,
        model,
        authToken,
        currentStoryId
      );
    }

    // Build story data structure
    const story = createStory(input, theme, mode, characterDescriptions);

    // Update story with acts and set to completed
    await updateStoryStatus(currentStoryId, "completed");
    await saveStoryActs(currentStoryId, acts);

    return {
      ...story,
      acts: acts,
    } as StoryWithActs;
  } catch (error) {
    console.error("Story generation error:", error);

    // Set story to failed if we have a storyId (either provided or created)
    if (currentStoryId) {
      await updateStoryStatus(currentStoryId, "failed");
    }

    throw createError({
      statusCode: 500,
      statusMessage: "Failed to generate story",
    });
  }
});

function createStory(
  input: string,
  theme: string,
  mode: string,
  characterDescriptions: CharacterDescriptions
) {
  return {
    title: generateTitle(input),
    theme: theme,
    user_input: input,
    story_mode: mode,
    character_descriptions: characterDescriptions,
    status: "completed",
  } as StoryRecord;
}

async function getStoryStructure(
  input: string,
  theme: string,
  authToken: string
) {
  const apiKey = await getUserGeminiApiKey(authToken);
  const ai = new GoogleGenAI({ apiKey });

  // Generate story structure using Gemini structured output
  const storyPrompt = createStoryPrompt(input, theme);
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

async function generateVideoActs(
  storyStructure: StoryStructure,
  storyId: string
): Promise<StoryAct[]> {
  // Set up acts with story structure
  const acts = storyStructure.acts.map((act, index) => ({
    ...act,
    story_id: storyId,
    act_number: index + 1,
  }));

  // Generate videos for all acts using Luma AI
  const videoResults = await generateVideosWithLuma(storyId, acts);

  // Update acts with video URLs
  return acts.map((act, index) => ({
    ...act,
    video_url: videoResults[index]?.videoUrl,
  }));
}

async function generateImageActs(
  storyStructure: StoryStructure,
  theme: string,
  characterDescriptions: CharacterDescriptions,
  model: string,
  authToken: string,
  storyId: string
): Promise<StoryAct[]> {
  if (model === "gemini") {
    // Use Gemini for image generation
    const visualPrompts = createIndividualVisualPromptsForGemini(
      storyStructure,
      theme,
      characterDescriptions
    );

    // Get user's API key for image generation
    const userApiKey = await getUserGeminiApiKey(authToken);

    // Generate images using Gemini
    const base64Images = await generateImagesWithGemini(
      visualPrompts,
      theme,
      characterDescriptions,
      userApiKey
    );

    // Process generated images and upload to R2 (images only)
    const imageUrls = await processImagesOnly(
      base64Images,
      storyStructure,
      storyId
    );

    // Generate voiceovers for all acts
    const voiceoverUrls = await generateVoiceoversForActs(
      storyStructure.acts,
      storyId
    );

    return storyStructure.acts.map((act, index) => {
      return {
        ...act,
        image_url: imageUrls.imageUrls[index],
        voiceover_url: voiceoverUrls[index],
      };
    });
  } else {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid model",
    });
  }
}

async function generateVoiceoversForActs(
  acts: StoryAct[],
  storyId: string
): Promise<string[]> {
  // Generate voiceovers for all acts concurrently
  const voiceoverPromises = acts.map(async (act, index) => {
    try {
      const voiceover = await generateVoiceover(act.text);
      const fileName = generateVoiceoverFileName(storyId, index);
      const voiceoverUrl = await uploadVoiceoverToR2(voiceover, fileName);
      return voiceoverUrl;
    } catch (error) {
      console.error(`Error generating voiceover for act ${index}:`, error);
      // Return act without voiceover if generation fails
      return "";
    }
  });

  return (await Promise.all(voiceoverPromises)) as string[];
}

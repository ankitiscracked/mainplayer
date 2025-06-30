import { extractCharacterDescriptions } from "~/server/utils/character-extraction";
import {
  createStoryWithoutActs,
  saveStoryActs,
  updateStoryStatus,
} from "~/server/utils/database-operations";
import {
  generateTitle,
  getStoryStructure,
} from "~/server/utils/story-preparation";
import { getUserGeminiApiKey } from "~/server/utils/user-api-key";
import {
  CharacterDescriptions,
  StoryAct,
  StoryRecord,
  StoryStructure,
  StoryWithActs,
} from "~/types";
import {
  generateVideoActs,
  generateImageActs,
} from "~/server/utils/story-generation";
import { transcribeStoryActs } from "~/server/utils/audio-transcription";
import { storyTemplates } from "~/lib/story-templates";
import { z } from "zod";

const storyMode = z.enum(["comic", "video"]);

const storyPayload = z.object({
  storyTemplateId: z.number().optional(),
  artisticStyle: z.string().optional(),
  mood: z.string().optional(),
  setting: z.string().optional(),
  input: z.string(),
  storyId: z.string().optional(),
  mode: storyMode,
});

export default defineEventHandler(async (event) => {
  const result = await readValidatedBody(event, storyPayload.safeParse);

  if (!result.success) {
    console.log(result.error);
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid request body",
    });
  }

  const {
    storyTemplateId,
    artisticStyle,
    mood,
    setting,
    input,
    storyId,
    mode,
  } = result.data;

  let currentStoryId = storyId;

  try {
    // Set story status to generating if storyId is provided
    if (storyId) {
      await updateStoryStatus(storyId, "generating");
    }

    // Determine theme and template data
    let theme = "anime"; // default theme
    let templateData:
      | { artisticStyle?: string; mood?: string; setting?: string }
      | undefined;

    if (storyTemplateId) {
      const template = storyTemplates.find((t) => t.id === storyTemplateId);
      if (template) {
        theme = template.artisticStyle.toLowerCase();
        templateData = {
          artisticStyle: template.artisticStyle,
          mood: template.mood,
          setting: template.setting,
        };
      }
    } else if (artisticStyle || mood || setting) {
      templateData = { artisticStyle, mood, setting };
      if (artisticStyle) {
        theme = artisticStyle.toLowerCase();
      }
    }

    const geminiApiKey = await getUserGeminiApiKey(event.context.user.id);
    // Extract character descriptions for consistent visuals
    const characterDescriptions: CharacterDescriptions =
      await extractCharacterDescriptions(input, geminiApiKey);

    console.log("fetched character descriptions");

    let storyStructure: StoryStructure = await getStoryStructure(
      input,
      theme,
      geminiApiKey
    );

    console.log("fetched story structure");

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
        geminiApiKey,
        currentStoryId,
        templateData
      );
    }

    console.log("generated acts");

    // Update story with acts and set to completed
    await updateStoryStatus(currentStoryId, "completed");
    const savedActs = await saveStoryActs(currentStoryId, acts);

    // Run transcription in background for acts with voiceover URLs
    event.waitUntil(transcribeStoryActs(savedActs!, event));

    const story = createStory(input, theme, mode, characterDescriptions);
    return {
      ...story,
      acts: savedActs!,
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

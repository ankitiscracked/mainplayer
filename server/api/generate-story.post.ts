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
  TemplateData,
} from "~/types";
import {
  generateVideoActs,
  generateImageActs,
} from "~/server/utils/story-generation";
import { transcribeStoryActs } from "~/server/utils/audio-transcription";
import { storyTemplates } from "~/lib/story-templates";
import { z } from "zod";
import { emitProgress } from "~/server/utils/progress-emitter";
import { artisticStyles } from "~/lib/story-options";
import { moods } from "~/lib/story-options";
import { settings } from "~/lib/story-options";

const storyMode = z.enum(["comic", "video"]);

const storyPayload = z.object({
  storyTemplateId: z.number().optional(),
  artisticStyleId: z.number().optional(),
  moodId: z.number().optional(),
  settingId: z.number().optional(),
  input: z.string(),
  storyId: z.string().optional(),
  storyGenerationId: z.string().optional(),
  mode: storyMode,
  enableVoiceover: z.boolean().optional().default(false),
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
    artisticStyleId,
    moodId,
    settingId,
    input,
    storyId,
    storyGenerationId,
    mode,
    enableVoiceover,
  } = result.data;

  try {
    let currentStoryId = storyId;
    // Set story status to generating if storyId is provided
    if (currentStoryId) {
      await updateStoryStatus(currentStoryId, "generating");
    }

    // Emit initial progress
    await emitProgress(
      storyGenerationId || "",
      "initializing",
      "Starting story generation...",
      0
    );

    // Determine theme and template data
    let templateData: TemplateData = {
      artisticStyle: "",
      mood: "",
      setting: "",
      description: "",
    };

    if (storyTemplateId) {
      const template = storyTemplates.find((t) => t.id === storyTemplateId);
      if (template) {
        templateData = {
          artisticStyle: template.artisticStyle,
          mood: template.mood,
          setting: template.setting,
          description: template.description,
        };
      }
    } else if (artisticStyleId || moodId || settingId) {
      const artisticStyle = artisticStyles.find(
        (s) => s.id === artisticStyleId
      )!;
      const mood = moods.find((m) => m.id === moodId);
      const setting = settings.find((s) => s.id === settingId);

      templateData = {
        artisticStyle: artisticStyle.name,
        mood: mood?.name,
        setting: setting?.name,
        description: artisticStyle.description,
      };
    }

    console.log("templateData", templateData);

    const geminiApiKey = await getUserGeminiApiKey(event.context.user.id);

    // Emit progress for character extraction
    await emitProgress(
      storyGenerationId || "",
      "character_extraction",
      "Extracting character descriptions...",
      20
    );

    // Extract character descriptions for consistent visuals
    const characterDescriptions: CharacterDescriptions =
      await extractCharacterDescriptions(input, geminiApiKey);

    console.log("character descriptions", characterDescriptions);

    // Emit progress for story structure
    await emitProgress(
      storyGenerationId || "",
      "story_structure",
      "Creating story structure...",
      40
    );

    let storyStructure: StoryStructure = await getStoryStructure(
      input,
      geminiApiKey
    );

    console.log("story structure", storyStructure);

    let acts: StoryAct[] = [];

    // If no storyId provided, create story first to get an ID for R2 uploads
    if (!currentStoryId) {
      const story = createStory(
        input,
        mode,
        characterDescriptions,
        enableVoiceover
      );
      currentStoryId = await createStoryWithoutActs(
        story,
        event.context.user.id
      );
    }

    // Emit progress for story generation
    await emitProgress(
      storyGenerationId || "",
      "story_generation",
      "Generating story acts...",
      60
    );

    if (mode === "video") {
      acts = await generateVideoActs(storyStructure, currentStoryId);
    } else {
      acts = await generateImageActs(
        storyStructure,
        characterDescriptions,
        geminiApiKey,
        currentStoryId,
        templateData,
        enableVoiceover
      );
    }

    console.log("generated acts");

    // Emit progress for finalizing
    await emitProgress(
      storyGenerationId || "",
      "finalizing",
      "Finalizing story...",
      90
    );

    // Update story with acts and set to completed
    await updateStoryStatus(currentStoryId, "completed");
    const savedActs = await saveStoryActs(
      currentStoryId,
      acts,
      event.context.user.id
    );

    // Emit completion
    await emitProgress(
      storyGenerationId || "",
      "completed",
      "Story generation completed!",
      100
    );

    // Run transcription in background for acts with voiceover URLs (only if voiceover is enabled)
    if (enableVoiceover) {
      event.waitUntil(transcribeStoryActs(savedActs!, event));
    }

    const story = createStory(
      input,
      mode,
      characterDescriptions,
      enableVoiceover
    );
    return {
      ...story,
      acts: savedActs!,
    } as StoryWithActs;
  } catch (error) {
    console.error("Story generation error:", error);

    // Set story to failed if we have a storyId (either provided or created)
    if (storyId) {
      await updateStoryStatus(storyId, "failed");
    }

    throw createError({
      statusCode: 500,
      statusMessage: "Failed to generate story",
    });
  }
});

function createStory(
  input: string,
  mode: string,
  characterDescriptions: CharacterDescriptions,
  enableVoiceover: boolean = false
) {
  return {
    title: generateTitle(input),
    user_input: input,
    story_mode: mode,
    character_descriptions: characterDescriptions,
    voiceovers_generated: enableVoiceover,
    status: "completed",
  } as StoryRecord;
}

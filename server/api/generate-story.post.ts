import { voiceoverSamples } from "~/lib/voiceover-samples";
import { transcribeStoryActs } from "~/server/utils/audio-transcription";
import { extractCharacterDescriptions } from "~/server/utils/character-extraction";
import {
  createStoryWithoutActs,
  saveStoryActs,
  updateStoryStatus,
} from "~/server/utils/database-operations";
import { emitProgress } from "~/server/utils/progress-emitter";
import {
  generateImageActs,
  generateVideoActs,
} from "~/server/utils/story-generation";
import {
  generateTitle,
  getStoryStructure,
} from "~/server/utils/story-preparation";
import { getUserGeminiApiKey } from "~/server/utils/user-api-key";
import {
  CharacterDescriptions,
  CharacterType,
  StoryAct,
  StoryLayout,
  storyPayload,
  StoryRecord,
  StoryStructure,
  StoryWithActs,
} from "~/types";

export default defineEventHandler(async (event) => {
  const result = await readValidatedBody(event, storyPayload.safeParse);

  if (!result.success) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid request body",
    });
  }

  const {
    input,
    storyId,
    storyGenerationId,
    artformId,
    isRewritingNeeded,
    isVoiceoverNeeded,
    voiceoverName,
    isSubtitleNeeded,
    layout,
    mode,
    characterType,
  } = result.data;

  if (!voiceoverName && !characterType) {
    throw createError({
      statusCode: 400,
      statusMessage: "Voiceover name or character type is required",
    });
  }

  let finalCharacterType = characterType;
  if (voiceoverName) {
    finalCharacterType = getCharacterTypeFromVoiceover(voiceoverName);
  }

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
      await extractCharacterDescriptions(input, geminiApiKey, characterType);

    // Emit progress for story structure
    await emitProgress(
      storyGenerationId || "",
      "story_structure",
      "Creating story structure...",
      40
    );

    let storyStructure: StoryStructure = await getStoryStructure(
      input,
      geminiApiKey,
      isRewritingNeeded
    );

    let acts: StoryAct[] = [];

    // If no storyId provided, create story first to get an ID for R2 uploads
    if (!currentStoryId) {
      const story = createStory(
        input,
        mode,
        characterDescriptions,
        isVoiceoverNeeded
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
      const aspectRatio = getAspectRatio(layout);
      acts = await generateImageActs(
        storyStructure,
        characterDescriptions,
        geminiApiKey,
        currentStoryId,
        artformId,
        isVoiceoverNeeded,
        voiceoverName,
        event,
        aspectRatio,
        finalCharacterType
      );
    }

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
    if (isSubtitleNeeded) {
      event.waitUntil(transcribeStoryActs(savedActs!, event));
    }

    const story = createStory(
      input,
      mode,
      characterDescriptions,
      isVoiceoverNeeded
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

function getAspectRatio(layout: StoryLayout) {
  switch (layout) {
    case "square":
      return "1:1";
    case "landscape":
      return "16:9";
    case "portrait":
      return "9:16";
    default:
      return "1:1";
  }
}

function getCharacterTypeFromVoiceover(voiceoverName: string) {
  const voiceover = voiceoverSamples.find(
    (voiceover) => voiceover.name === voiceoverName
  );
  if (!voiceover) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid voiceover name",
    });
  }
  return voiceover.characterType as CharacterType;
}

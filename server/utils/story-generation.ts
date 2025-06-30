import { createError } from "h3";
import { supabaseAdmin } from "~/lib/supabase";
import { generateVoiceover } from "./voiceover-generation";
import { generateUniqueFileName, uploadImageToR2 } from "~/lib/r2";
import { CharacterDescriptions, StoryAct, StoryStructure } from "~/types";
import { generateImages } from "./gemini-image-generation";
import { generateVideosWithLuma } from "./luma-video-generation";
import { createIndividualImagePrompts } from "./story-preparation";
import { generateVoiceoverFileName, uploadVoiceoverToR2 } from "~/lib/r2";

export async function generateVideoActs(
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

export async function generateImageActs(
  storyStructure: StoryStructure,
  theme: string,
  characterDescriptions: CharacterDescriptions,
  geminiApiKey: string,
  storyId: string,
  templateData?: { artisticStyle?: string; mood?: string; setting?: string }
): Promise<StoryAct[]> {
  // Create image prompts for each act
  const imagePrompts = createIndividualImagePrompts(
    storyStructure,
    theme,
    characterDescriptions
  );

  // Generate images using Gemini
  const base64Images = await generateImages(
    imagePrompts,
    theme,
    characterDescriptions,
    geminiApiKey,
    templateData
  );

  console.log("generated images");

  // Process generated images and upload to R2 (images only)
  const imageUrls = await saveImagesToR2(base64Images, storyStructure, storyId);

  console.log("saved images to R2");

  // Generate voiceovers for all acts
  const voiceoverUrls = await generateAndSaveVoiceovers(
    storyStructure.acts,
    storyId,
    geminiApiKey
  );

  console.log("saved voiceovers to R2");

  return storyStructure.acts.map((act, index) => {
    return {
      ...act,
      image_url: imageUrls.imageUrls[index],
      voiceover_url: voiceoverUrls[index],
    };
  });
}

export async function generateAndSaveVoiceovers(
  acts: StoryAct[],
  storyId: string,
  geminiApiKey: string
): Promise<string[]> {
  // Generate voiceovers for all acts concurrently
  const voiceoverPromises = acts.map(async (act, index) => {
    try {
      const voiceover = await generateVoiceover(act.text, geminiApiKey);
      const fileName = generateVoiceoverFileName(storyId, index);
      const voiceoverUrl = await uploadVoiceoverToR2(voiceover, fileName);
      return voiceoverUrl;
    } catch (error) {
      console.error(`Error generating voiceover for act ${index}:`, error);
      throw error;
    }
  });

  return (await Promise.all(voiceoverPromises)) as string[];
}

async function saveImagesToR2(
  base64Images: string[],
  storyStructure: any,
  storyId: string
): Promise<{ imageUrls: string[] }> {
  // Process all images concurrently
  const uploadPromises = base64Images.map(async (base64Image, i) => {
    if (i >= storyStructure.acts.length) return null;

    try {
      const fileName = generateUniqueFileName(storyId, i);
      const base64Data = `data:image/png;base64,${base64Image}`;

      // Upload image to R2
      return await uploadImageToR2(base64Data, fileName);
    } catch (uploadError) {
      console.error("Error uploading image to R2:", uploadError);
      throw uploadError;
    }
  });

  const imageUrls = await Promise.all(uploadPromises);
  return { imageUrls: imageUrls as string[] };
}

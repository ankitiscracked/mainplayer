import { uploadImageToR2, generateUniqueFileName } from "~/lib/r2";
import { generateAndUploadVoiceover } from "~/lib/voiceover";
import type { StoryAct } from "~/types";

export async function processGeneratedImages(
  generatedImages: any[],
  storyStructure: any,
  storyId?: string
): Promise<{ acts: StoryAct[]; imageUrls: string[] }> {
  const acts: StoryAct[] = [];
  const imageUrls: string[] = [];

  for (
    let i = 0;
    i < generatedImages.length && i < storyStructure.acts.length;
    i++
  ) {
    const generatedImage = generatedImages[i];
    const imageBytes = generatedImage.image!.imageBytes!;
    const actData = storyStructure.acts[i];

    // Upload image to R2 if storyId is provided
    let imageUrl = "";
    let voiceoverUrl = "";
    if (storyId) {
      try {
        const fileName = generateUniqueFileName(storyId, i);
        const base64Data = `data:image/png;base64,${imageBytes}`;
        imageUrl = await uploadImageToR2(base64Data, fileName);
        imageUrls.push(imageUrl);

        // Generate voiceover
        voiceoverUrl = await generateAndUploadVoiceover(
          actData.text,
          storyId,
          i
        );
      } catch (uploadError) {
        console.error("Error uploading image to R2:", uploadError);
        // Continue with base64 data as fallback
      }
    }

    acts.push({
      id: `act-${i + 1}`,
      story_id: storyId!,
      act_number: actData.act_number,
      text: actData.text,
      scene_description: actData.scene_description,
      image_data: `data:image/png;base64,${imageBytes}`,
      image_url: imageUrl,
      voiceover_url: voiceoverUrl,
    });
  }

  return { acts, imageUrls };
}

export async function processOpenAIGeneratedImages(
  base64Images: string[],
  storyStructure: any,
  storyId: string
): Promise<{ acts: StoryAct[]; imageUrls: string[] }> {
  const acts: StoryAct[] = [];
  const imageUrls: string[] = [];

  // Process all images and voiceovers concurrently
  const uploadPromises = base64Images.map(async (base64Image, i) => {
    if (i >= storyStructure.acts.length) return null;

    const actData = storyStructure.acts[i];
    let imageUrl = "";
    let voiceoverUrl = "";

    try {
      const fileName = generateUniqueFileName(storyId, i);
      const base64Data = `data:image/png;base64,${base64Image}`;

      // Process image and voiceover concurrently
      const [uploadedImageUrl, uploadedVoiceoverUrl] = await Promise.all([
        uploadImageToR2(base64Data, fileName),
        generateAndUploadVoiceover(actData.text, storyId, i),
      ]);

      imageUrl = uploadedImageUrl;
      voiceoverUrl = uploadedVoiceoverUrl;

      return {
        imageUrl,
        voiceoverUrl,
        act: {
          id: `act-${i + 1}`,
          story_id: storyId!,
          act_number: actData.act_number,
          text: actData.text,
          scene_description: actData.scene_description,
          image_url: imageUrl,
          voiceover_url: voiceoverUrl,
        },
      };
    } catch (uploadError) {
      console.error("Error uploading to R2:", uploadError);
      throw uploadError;
    }
  });

  const results = await Promise.all(uploadPromises);

  results.forEach((result) => {
    if (result) {
      imageUrls.push(result.imageUrl);
      acts.push(result.act);
    }
  });

  return { acts, imageUrls };
}

export async function processImagesOnly(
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

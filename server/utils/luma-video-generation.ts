import { LumaAI } from "lumaai";
import { uploadToR2 } from "~/lib/r2";
import type { StoryAct } from "~/types";

interface VideoGenerationResult {
  videoUrl: string;
  actNumber: number;
}

export async function generateVideosWithLuma(
  storyId: number,
  acts: StoryAct[]
): Promise<VideoGenerationResult[]> {
  const config = useRuntimeConfig();
  const client = new LumaAI({
    authToken: config.lumaaiApiKey,
  });

  console.log(
    `Generating ${acts.length} videos for story ${storyId} using Luma AI`
  );

  // Generate videos in parallel
  const videoPromises = acts.map(async (act, index) => {
    try {
      console.log(`Starting video generation for act ${index + 1}`);

      // Start video generation
      let generation = await client.generations.create({
        prompt: act.scene_description,
        model: "ray-2",
      });

      console.log(
        `Video generation started for act ${index + 1}, ID: ${generation.id}`
      );

      // Poll for completion
      let completed = false;
      while (!completed) {
        generation = await client.generations.get(generation.id);

        if (generation.state === "completed") {
          completed = true;
          console.log(`Video generation completed for act ${index + 1}`);
        } else if (generation.state === "failed") {
          throw new Error(
            `Generation failed for act ${index + 1}: ${
              generation.failure_reason
            }`
          );
        } else {
          console.log(
            `Video generation for act ${index + 1}: ${generation.state}`
          );
          await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait 3 seconds
        }
      }

      if (!generation.assets?.video) {
        throw new Error(`No video asset found for act ${index + 1}`);
      }

      const videoUrl = generation.assets.video;

      // Download video from Luma
      console.log(`Downloading video for act ${index + 1} from: ${videoUrl}`);
      const response = await fetch(videoUrl);
      if (!response.ok) {
        throw new Error(
          `Failed to download video for act ${index + 1}: ${
            response.statusText
          }`
        );
      }

      const videoBuffer = await response.arrayBuffer();
      const videoUint8Array = new Uint8Array(videoBuffer);

      // Upload to R2
      const filename = `videos/${storyId}/act-${index + 1}.mp4`;
      const uploadedVideoUrl = await uploadToR2(
        videoUint8Array,
        filename,
        "video/mp4",
        "video"
      );

      console.log(`Video uploaded for act ${index + 1}: ${uploadedVideoUrl}`);

      return {
        videoUrl: uploadedVideoUrl,
        actNumber: index + 1,
      };
    } catch (error) {
      console.error(`Error generating video for act ${index + 1}:`, error);
      throw error;
    }
  });

  // Wait for all videos to complete
  const results = await Promise.all(videoPromises);

  console.log(
    `All ${results.length} videos generated successfully with Luma AI`
  );
  return results;
}

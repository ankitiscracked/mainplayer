import { GoogleGenAI } from "@google/genai";
import { uploadToR2 } from "~/lib/r2";
import type { StoryAct } from "~/types";

interface VideoGenerationResult {
  videoUrl: string;
  actNumber: number;
}

export async function generateVideosWithGemini(
  storyId: string,
  acts: StoryAct[]
): Promise<VideoGenerationResult[]> {
  const config = useRuntimeConfig();
  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

  console.log(`Generating ${acts.length} videos for story ${storyId}`);

  // Generate videos in parallel
  const videoPromises = acts.map(async (act, index) => {
    try {
      console.log(`Starting video generation for act ${index + 1}`);

      // Start video generation operation
      let operation = await ai.models.generateVideos({
        model: "veo-2.0-generate-001",
        prompt: act.scene_description,
        config: {
          personGeneration: "dont_allow",
          aspectRatio: "16:9",
        },
      });

      // Poll for completion
      while (!operation.done) {
        await new Promise((resolve) => setTimeout(resolve, 10000)); // Wait 10 seconds
        operation = await ai.operations.getVideosOperation({
          operation: operation,
        });
        console.log(
          `Video generation for act ${index + 1}: ${
            operation.done ? "completed" : "in progress"
          }`
        );
      }

      if (!operation.response?.generatedVideos?.[0]?.video?.uri) {
        throw new Error(`No video generated for act ${index + 1}`);
      }

      const videoUri = operation.response.generatedVideos[0].video.uri;

      // Download video from Gemini
      const response = await fetch(`${videoUri}&key=${config.geminiApiKey}`);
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
      const filename = `${storyId}/act-${index + 1}.mp4`;
      const videoUrl = await uploadToR2(
        videoUint8Array,
        filename,
        "video/mp4",
        "video"
      );

      console.log(`Video uploaded for act ${index + 1}: ${videoUrl}`);

      return {
        videoUrl,
        actNumber: index + 1,
      };
    } catch (error) {
      console.error(`Error generating video for act ${index + 1}:`, error);
      throw error;
    }
  });

  // Wait for all videos to complete
  const results = await Promise.all(videoPromises);

  console.log(`All ${results.length} videos generated successfully`);
  return results;
}

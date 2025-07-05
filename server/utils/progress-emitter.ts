import { StoryProgressStream } from "~/types";

export async function emitProgress(
  storyGenerationId: string,
  stage: string,
  message: string,
  progress?: number
) {
  try {
    const storage = useStorage("memory");
    const streamData = await storage.getItem<StoryProgressStream>(
      `stream:${storyGenerationId}`
    );

    if (!streamData || !streamData.stream) {
      return;
    }

    const data = {
      stage,
      message,
      progress: progress || 0,
      timestamp: new Date().toISOString(),
    };

    // @ts-ignore
    streamData.stream.push(JSON.stringify(data));
  } catch (error) {
    console.error("Error emitting progress:", error);
  }
}

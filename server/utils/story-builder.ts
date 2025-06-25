import type { StoryRecord } from "~/types";
import { generateTitle } from "./story-generation";

export function buildStoryData(input: string, theme: string): StoryRecord {
  return {
    title: generateTitle(input),
    theme: theme,
    user_input: input,
    status: "completed",
  };
}

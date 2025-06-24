import { supabase } from "~/lib/supabase";
import type { LegacyStoryAct, StoryData } from "~/types";

function createNormalizedActs(acts: LegacyStoryAct[], storyId: string) {
  return acts.map((act, index) => ({
    story_id: storyId,
    act_number: index + 1,
    text: act.text,
    scene_description: act.sceneDescription,
    image_url: act.imageUrl || undefined,
  }));
}

export async function updateStoryStatus(
  storyId: string,
  status: "generating" | "completed" | "failed"
) {
  const { error } = await supabase
    .from("stories")
    .update({ status })
    .eq("id", storyId);

  if (error) {
    console.error(`Error updating story status to ${status}:`, error);
  }
}

export async function saveStoryActs(storyId: string, acts: LegacyStoryAct[]) {
  try {
    const normalizedActs = createNormalizedActs(acts, storyId);

    // Delete existing acts and insert new ones
    await supabase.from("story_acts").delete().eq("story_id", storyId);
    const { error: actsError } = await supabase
      .from("story_acts")
      .insert(normalizedActs);

    if (actsError) {
      console.error("Error saving story acts:", actsError);
    }
  } catch (dbError) {
    console.error("Database error saving acts:", dbError);
  }
}

export async function createStoryWithoutActs(
  story: StoryData,
  theme: string,
  input: string
): Promise<string> {
  try {
    // Create new story without acts
    const { data: newStory, error: storyError } = await supabase
      .from("stories")
      .insert({
        title: story.title,
        theme: theme,
        user_input: input,
        status: "generating",
      })
      .select()
      .single();

    if (storyError) {
      console.error("Error creating new story:", storyError);
      throw new Error("Failed to create story");
    }

    return newStory.id;
  } catch (dbError) {
    console.error("Database error creating new story:", dbError);
    throw dbError;
  }
}

export async function createStoryWithActs(
  story: StoryData,
  theme: string,
  input: string,
  acts: LegacyStoryAct[]
) {
  try {
    // Create new story
    const { data: newStory, error: storyError } = await supabase
      .from("stories")
      .insert({
        title: story.title,
        theme: theme,
        user_input: input,
        status: "completed",
      })
      .select()
      .single();

    if (storyError) {
      console.error("Error creating new story:", storyError);
      return;
    }

    // Save acts for the new story
    const normalizedActs = createNormalizedActs(acts, newStory.id);
    const { error: actsError } = await supabase
      .from("story_acts")
      .insert(normalizedActs);

    if (actsError) {
      console.error("Error saving story acts for new story:", actsError);
    }
  } catch (dbError) {
    console.error("Database error creating new story:", dbError);
  }
}

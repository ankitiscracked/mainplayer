import { supabaseAdmin } from "~/lib/supabase";
import type { StoryAct, StoryRecord } from "~/types";

function createNormalizedActs(acts: StoryAct[], storyId: string) {
  return acts.map((act, index) => ({
    story_id: storyId,
    act_number: index + 1,
    text: act.text,
    scene_description: act.scene_description,
    image_url: act.image_url || undefined,
    voiceover_url: act.voiceover_url || undefined,
    video_url: act.video_url || undefined,
  }));
}

export async function updateStoryStatus(
  storyId: string,
  status: "generating" | "completed" | "failed"
) {
  const { error } = await supabaseAdmin
    .from("stories")
    .update({ status })
    .eq("id", storyId);

  if (error) {
    console.error(`Error updating story status to ${status}:`, error);
    throw error;
  }
}

export async function saveStoryActs(storyId: string, acts: StoryAct[]) {
  try {
    const normalizedActs = createNormalizedActs(acts, storyId);

    // Delete existing acts and insert new ones
    await supabaseAdmin.from("story_acts").delete().eq("story_id", storyId);
    const { data, error: actsError } = await supabaseAdmin
      .from("story_acts")
      .insert(normalizedActs)
      .select();

    if (actsError) {
      console.error("Error saving story acts:", actsError);
    }

    return data;
  } catch (dbError) {
    console.error("Database error saving acts:", dbError);
    throw dbError;
  }
}

export async function createStoryWithoutActs(
  story: StoryRecord
): Promise<string> {
  try {
    // Create new story without acts
    const { data: newStory, error: storyError } = await supabaseAdmin
      .from("stories")
      .insert({
        title: story.title,
        theme: story.theme,
        user_input: story.user_input,
        story_mode: story.story_mode || "comic",
        character_descriptions: story.character_descriptions,
        status: "generating",
      })
      .select()
      .single();

    if (storyError) {
      console.error("Error creating new story:", storyError);
      throw storyError;
    }

    return newStory.id;
  } catch (dbError) {
    console.error("Database error creating new story:", dbError);
    throw dbError;
  }
}

export async function createStoryWithActs(
  story: StoryRecord,
  acts: StoryAct[]
) {
  try {
    // Create new story
    const { data: newStory, error: storyError } = await supabaseAdmin
      .from("stories")
      .insert({
        title: story.title,
        theme: story.theme,
        user_input: story.user_input,
        story_mode: story.story_mode || "comic",
        character_descriptions: story.character_descriptions,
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
    const { error: actsError } = await supabaseAdmin
      .from("story_acts")
      .insert(normalizedActs);

    if (actsError) {
      console.error("Error saving story acts for new story:", actsError);
    }
  } catch (dbError) {
    console.error("Database error creating new story:", dbError);
  }
}

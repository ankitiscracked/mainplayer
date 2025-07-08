import { supabaseAdmin } from "~/lib/supabase";
import type { StoryWithActs } from "~/types";

export default defineEventHandler(async (event) => {
  // Check if user is authenticated
  if (!event.context.user) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }

  const runtimeConfig = useRuntimeConfig();
  const adminUserId = runtimeConfig.adminUserId;

  if (!adminUserId) {
    throw createError({
      statusCode: 500,
      statusMessage: "Admin user ID not configured",
    });
  }

  try {
    // Fetch published stories by admin user
    const { data: stories, error: storiesError } = await supabaseAdmin
      .from("stories")
      .select("*")
      .eq("user_id", adminUserId)
      .eq("is_published", true)
      .eq("status", "completed")
      .order("created_at", { ascending: false });

    if (storiesError) {
      console.error("Error fetching published stories:", storiesError);
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to fetch published stories",
      });
    }

    if (!stories || stories.length === 0) {
      return [];
    }

    // Fetch acts for each story
    const storyIds = stories.map((story) => story.id);
    const { data: acts, error: actsError } = await supabaseAdmin
      .from("story_acts")
      .select("*")
      .in("story_id", storyIds)
      .order("act_number", { ascending: true });

    if (actsError) {
      console.error("Error fetching story acts:", actsError);
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to fetch story acts",
      });
    }

    // Group acts by story ID
    const actsByStoryId = acts?.reduce((acc, act) => {
      if (!acc[act.story_id]) {
        acc[act.story_id] = [];
      }
      acc[act.story_id].push(act);
      return acc;
    }, {} as Record<string, any[]>) || {};

    // Combine stories with their acts
    const storiesWithActs: StoryWithActs[] = stories.map((story) => ({
      ...story,
      acts: actsByStoryId[story.id] || [],
    }));

    return storiesWithActs;
  } catch (error) {
    console.error("Error in published stories API:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to fetch published stories",
    });
  }
});
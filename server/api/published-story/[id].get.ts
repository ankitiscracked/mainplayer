export default defineEventHandler(async (event) => {
  try {
    const nanoId = getRouterParam(event, "id");

    if (!nanoId) {
      throw createError({
        statusCode: 400,
        statusMessage: "Nano ID is required",
      });
    }

    const supabase = createServerSupabaseClient(event);

    // Fetch the published story by nano_id
    const { data: story, error: storyError } = await supabase
      .from("stories")
      .select(`
        id,
        title,
        theme,
        user_input,
        status,
        story_data,
        image_urls,
        created_at,
        updated_at,
        published,
        nano_id
      `)
      .eq("nano_id", nanoId)
      .eq("published", true)
      .single();

    if (storyError || !story) {
      throw createError({
        statusCode: 404,
        statusMessage: "Published story not found",
      });
    }

    // Fetch the story acts
    const { data: acts, error: actsError } = await supabase
      .from("story_acts")
      .select("*")
      .eq("story_id", story.id)
      .order("act_number");

    if (actsError) {
      console.error("Error fetching story acts:", actsError);
      // Continue without acts if there's an error
    }

    // Transform the data to match the expected format
    const storyWithActs = {
      ...story,
      acts: acts?.map((act) => ({
        id: `act-${act.act_number}`,
        actNumber: act.act_number,
        text: act.text || "",
        sceneDescription: act.scene_description || "",
        imageUrl: act.image_url || "",
        imageData: act.image_data || "",
      })) || [],
    };

    return {
      success: true,
      data: storyWithActs,
    };
  } catch (error) {
    console.error("Published story fetch error:", error);
    
    if (error.statusCode) {
      throw error;
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: "Internal server error",
    });
  }
});
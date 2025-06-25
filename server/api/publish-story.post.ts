export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { storyId, nanoId } = body;

    if (!storyId || !nanoId) {
      throw createError({
        statusCode: 400,
        statusMessage: "Story ID and nano ID are required",
      });
    }

    const supabase = createServerSupabaseClient(event);

    // Update the story with published flag and nano_id
    const { data, error } = await supabase
      .from("stories")
      .update({
        published: true,
        nano_id: nanoId,
      })
      .eq("id", storyId)
      .select()
      .single();

    if (error) {
      console.error("Error publishing story:", error);
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to publish story",
      });
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Publish story error:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Internal server error",
    });
  }
});
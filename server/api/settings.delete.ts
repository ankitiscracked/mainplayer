import { supabaseAdmin } from "~/lib/supabase";

export default defineEventHandler(async (event) => {
  try {
    // Get user from middleware context
    const user = event.context.user;

    // Update user settings to remove the API key
    const { error } = await supabaseAdmin
      .from("user_settings")
      .update({
        encrypted_gemini_api_key: null,
      })
      .eq("user_id", user.id);

    if (error) {
      console.error("Database error:", error);
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to remove API key",
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Settings DELETE error:", error);
    throw error;
  }
});

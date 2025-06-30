import { supabaseAdmin } from "~/lib/supabase";
import { decrypt } from "~/utils/encryption";

export default defineEventHandler(async (event) => {
  try {
    // Get user from middleware context
    const user = event.context.user;

    const { data: settings, error } = await supabaseAdmin
      .from("user_settings")
      .select("encrypted_gemini_api_key")
      .eq("user_id", user.id)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 is "not found" error
      throw createError({
        statusCode: 500,
        statusMessage: "Database error",
      });
    }

    return {
      apiKey: settings?.encrypted_gemini_api_key
        ? decrypt(settings?.encrypted_gemini_api_key)
        : null,
    };
  } catch (error) {
    console.error("Settings GET error:", error);
    throw error;
  }
});

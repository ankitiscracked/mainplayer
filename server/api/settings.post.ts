import { encrypt } from "~/utils/encryption";
import { z } from "zod";
import { supabaseAdmin } from "~/lib/supabase";

const payload = z.object({
  apiKey: z.string().min(1),
});

export default defineEventHandler(async (event) => {
  try {
    // Get user from middleware context
    const user = event.context.user;

    const result = await readValidatedBody(event, payload.safeParse);
    if (!result.success) {
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid Gemini API key",
      });
    }
    const apiKey = result.data.apiKey.trim();

    // Encrypt the API key
    const encryptedApiKey = encrypt(apiKey);

    // Upsert user settings
    const { error } = await supabaseAdmin.from("user_settings").upsert(
      {
        user_id: user.id,
        encrypted_gemini_api_key: encryptedApiKey,
      },
      { onConflict: "user_id", ignoreDuplicates: false }
    );

    if (error) {
      console.error("Database error:", error);
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to save settings",
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Settings POST error:", error);
    throw error;
  }
});

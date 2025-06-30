import { decrypt } from "~/utils/encryption";
import { supabaseAdmin as supabase } from "~/lib/supabase";

export async function getUserGeminiApiKey(event: any): Promise<string> {
  const userId = event.context.user.id;

  const { data: settings, error } = await supabase
    .from("user_settings")
    .select("encrypted_gemini_api_key")
    .eq("user_id", userId)
    .single();

  if (error && error.code !== "PGRST116") {
    throw new Error("Failed to retrieve user settings");
  }

  // If user has no API key saved, fall back to environment variable
  if (!settings?.encrypted_gemini_api_key) {
    throw new Error(
      "No API key configured. Please add your Gemini API key in settings."
    );
  }

  try {
    return decrypt(settings.encrypted_gemini_api_key!);
  } catch (error) {
    throw new Error("Failed to decrypt API key");
  }
}

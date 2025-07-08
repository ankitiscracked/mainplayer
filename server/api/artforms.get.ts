import { supabaseAdmin } from "~/lib/supabase";
import type { Artform } from "~/types";

export default defineEventHandler(async (event) => {
  try {
    const { data: artforms, error } = await supabaseAdmin
      .from("artforms")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching artforms:", error);
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to fetch artforms",
      });
    }

    return artforms as Artform[];
  } catch (error) {
    console.error("Error in artforms API:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to fetch artforms",
    });
  }
});
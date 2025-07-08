import { createClient } from "@supabase/supabase-js";
import type { Database } from "~/lib/supabase";

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();

  if (!config.public.supabaseUrl || !config.public.supabaseAnonKey) {
    throw new Error(
      "Supabase configuration is missing. Check SUPABASE_URL and SUPABASE_ANON_KEY environment variables."
    );
  }

  console.log("creating supabase client");
  const supabase = createClient<Database>(
    config.public.supabaseUrl,
    config.public.supabaseAnonKey
  );

  return {
    provide: {
      supabase,
    },
  };
});

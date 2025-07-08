import { createClient } from "@supabase/supabase-js";
import type { Database } from "~/lib/supabase";

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();

  if (!config.supabaseUrl || !config.supabaseServiceRoleKey) {
    throw new Error(
      "Supabase configuration is missing. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables."
    );
  }

  console.log("creating supabase admin client");
  const supabaseAdmin = createClient<Database>(
    config.supabaseUrl,
    config.supabaseServiceRoleKey as string
  );

  return {
    provide: {
      supabaseAdmin,
    },
  };
});

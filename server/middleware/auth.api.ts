import { supabaseAdmin } from "~/lib/supabase";

export default defineEventHandler(async (event) => {
  // Only run on /api/* routes
  if (!event.node.req.url?.startsWith('/api/')) {
    return;
  }

  try {
    // Get authorization header
    const authHeader = getHeader(event, "authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw createError({
        statusCode: 401,
        statusMessage: "Authorization header required",
      });
    }

    const token = authHeader.replace("Bearer ", "");

    // Validate token using Supabase Admin
    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      throw createError({
        statusCode: 401,
        statusMessage: "Invalid or expired token",
      });
    }

    // Add user info to event context for use in API handlers
    event.context.user = user;
    event.context.authToken = token;
  } catch (error) {
    // If it's already a createError, re-throw it
    if (error && typeof error === "object" && "statusCode" in error) {
      throw error;
    }

    // Handle other errors
    console.error("Auth middleware error:", error);
    throw createError({
      statusCode: 401,
      statusMessage: "Authentication failed",
    });
  }
});

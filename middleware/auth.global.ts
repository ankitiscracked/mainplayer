export default defineNuxtRouteMiddleware(async (to) => {
  const { $supabase } = useNuxtApp();

  if (import.meta.server) return;

  const {
    data: { session },
  } = await $supabase.auth.getSession();

  // If user is not authenticated, redirect to home (which will show landing page)
  if (to.path !== "/" && (!session || !session.user)) {
    return navigateTo("/");
  }
});

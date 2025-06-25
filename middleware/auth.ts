export default defineNuxtRouteMiddleware((to) => {
  const { user, loading } = useAuth()

  // Wait for auth to initialize
  if (loading.value) {
    return
  }

  // If user is not authenticated, redirect to home (which will show landing page)
  if (!user.value) {
    return navigateTo('/')
  }
})
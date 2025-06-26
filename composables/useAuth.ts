import type { User, Session } from "@supabase/supabase-js";

export const useAuth = () => {
  const { $supabase } = useNuxtApp();
  const user = useState<User | null>("user", () => null);
  const session = useState<Session | null>("session", () => null);
  const loading = useState<boolean>("loading", () => false);

  const getSession = async () => {
    try {
      const {
        data: { session },
        error,
      } = await $supabase.auth.getSession();
      if (error) throw error;
      return session;
    } catch (error) {
      console.error("Error getting session:", error);
      return null;
    }
  };

  const getUser = async () => {
    try {
      const {
        data: { user },
        error,
      } = await $supabase.auth.getUser();
      if (error) throw error;
      return user;
    } catch (error) {
      console.error("Error getting user:", error);
      return null;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { error } = await $supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Error signing in with Google:", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      const { error } = await $supabase.auth.signOut();
      if (error) throw error;
      user.value = null;
      session.value = null;
      await navigateTo("/");
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  const initialize = async () => {
    loading.value = true;
    try {
      const currentSession = await getSession();
      session.value = currentSession;
      user.value = currentSession?.user ?? null;
    } catch (error) {
      console.error("Error initializing auth:", error);
    } finally {
      loading.value = false;
    }
  };

  // Listen for auth state changes
  const setupAuthListener = () => {
    $supabase.auth.onAuthStateChange(async (event, newSession) => {
      session.value = newSession;
      user.value = newSession?.user ?? null;

      if (event === "SIGNED_IN") {
        console.log("User signed in");
      } else if (event === "SIGNED_OUT") {
        console.log("User signed out");
        await navigateTo("/");
      }
    });
  };

  return {
    user,
    session,
    loading,
    signInWithGoogle,
    signOut,
    initialize,
    setupAuthListener,
  };
};

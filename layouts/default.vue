<template>
  <div class="h-screen bg-background">
    <!-- Loading state while auth initializes -->
    <div v-if="authLoading" class="flex items-center justify-center h-full">
      <div class="text-center">
        <Loader2 class="w-8 h-8 mx-auto mb-4 animate-spin" />
        <p class="text-muted-foreground">Loading...</p>
      </div>
    </div>

    <!-- Show landing page if not authenticated -->
    <LandingPage v-else-if="!user" />

    <!-- Show main app if authenticated -->
    <SidebarProvider v-else>
      <AppSidebar />
      <div class="w-full mt-4">
        <slot />
      </div>
    </SidebarProvider>
  </div>
</template>

<script setup>
import AppSidebar from "@/components/AppSidebar.vue";
import LandingPage from "@/components/LandingPage.vue";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Loader2 } from "lucide-vue-next";

const { user, loading: authLoading, initialize, setupAuthListener } = useAuth();

// Initialize auth on mount
onMounted(async () => {
  await initialize();
  setupAuthListener();
});
</script>

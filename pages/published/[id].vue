<template>
  <div class="flex flex-col min-h-screen">
    <!-- Header -->
    <div class="bg-card border-b border-border p-4">
      <div class="max-w-4xl mx-auto flex justify-between items-center">
        <div class="flex items-center space-x-4">
          <Button variant="ghost" @click="navigateTo('/')">
            <ArrowLeft class="mr-2 h-4 w-4" />
            Back to Home
          </Button>
          <div v-if="!loading && storyData">
            <h1 class="text-xl font-bold text-foreground">
              {{ storyData.title }}
            </h1>
            <p class="text-sm text-muted-foreground">
              {{ storyData.theme }} theme
            </p>
          </div>
        </div>
        <div class="text-sm text-muted-foreground">Public Story</div>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="flex-1 bg-muted/30 p-6">
      <div class="max-w-4xl mx-auto">
        <!-- Loading State -->
        <div v-if="loading" class="flex items-center justify-center h-96">
          <div class="text-center text-muted-foreground">
            <Loader2 class="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Loading story...</p>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="flex items-center justify-center h-96">
          <div class="text-center text-muted-foreground">
            <div class="text-4xl mb-4">⚠️</div>
            <p>Story not found or not available.</p>
            <Button variant="outline" @click="navigateTo('/')" class="mt-4">
              Back to Home
            </Button>
          </div>
        </div>

        <!-- Story Display -->
        <StoryDisplay v-else-if="storyData" :story="storyData" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-vue-next";
import StoryDisplay from "@/components/StoryDisplay.vue";
import type { StoryWithActs } from "~/types";

// Use public layout to avoid sidebar
definePageMeta({
  layout: "public",
});

const route = useRoute();
const publicId = computed(() => route.params.id as string);
const { $supabase } = useNuxtApp();
const { user } = useAuth();

const {
  data: storyData,
  isLoading: loading,
  error,
} = useQuery({
  queryKey: ["published-story", publicId],
  queryFn: async (): Promise<StoryWithActs> => {
    const { data, error } = await $supabase
      .from("stories")
      .select(
        `
        *,
        acts:story_acts(*)
      `
      )
      .eq("is_published", true)
      .eq("public_id", publicId.value)
      .single();

    if (error) {
      throw error;
    }

    return data;
  },
  enabled: () => !!publicId.value,
});

const ogImageUrl = computed(() => {
  if (!storyData.value) return "";
  const title = storyData.value.title;
  const userName = user.value?.user_metadata.name || "Anonymous";
  const base64Image = storyData.value.base64_og_image;

  return `/api/og-image?title=${title}&userName=${userName}&base64Image=${base64Image}`;
});

// Set up SEO meta tags and OG image
useSeoMeta({
  title: () => `${storyData.value?.title} - Shared Story`,
  description: () =>
    `${storyData.value?.theme} themed story: ${storyData.value?.user_input}`,
  ogTitle: () => `${storyData.value?.title} - Shared Story`,
  ogDescription: () =>
    `${storyData.value?.theme} themed story: ${storyData.value?.user_input}`,
  ogImage: () => storyData.value?.acts[0]?.image_url,
  ogType: "article",
  twitterCard: "summary_large_image",
  twitterTitle: () => `${storyData.value?.title} - Shared Story`,
  twitterDescription: () =>
    `${storyData.value?.theme} themed story: ${storyData.value?.user_input}`,
  twitterImage: () => storyData.value?.acts[0]?.image_url,
});

useHead(() => ({
  title: () => `${storyData.value?.title} - Shared Story`,
}));
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <!-- Header -->
    <div class="flex items-center justify-between px-32 py-3">
      <LogoAndTitle />
      <Button variant="default">Get started</Button>
    </div>
    <Separator />

    <!-- Main Content Area -->
    <div class="flex-1 p-6 bg-muted/30">
      <div class="max-w-4xl mx-auto">
        <!-- Loading State -->
        <div v-if="loading" class="flex items-center justify-center h-96">
          <div class="text-center text-muted-foreground">
            <Loader2 class="w-8 h-8 mx-auto mb-4 animate-spin" />
            <p>Loading story...</p>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="flex items-center justify-center h-96">
          <div class="text-center text-muted-foreground">
            <div class="mb-4 text-4xl">⚠️</div>
            <p>Story not found or not available.</p>
            <Button variant="outline" @click="navigateTo('/')" class="mt-4">
              Back to Home
            </Button>
          </div>
        </div>

        <!-- Story Display -->
        <StoryDisplay
          v-else-if="storyData"
          :story="storyData"
          :published-page="true"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watchEffect } from "vue";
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

const { $supabaseAdmin } = useNuxtApp();

const {
  data: storyData,
  isLoading: loading,
  error,
  suspense,
} = useQuery({
  queryKey: ["published-story", publicId],
  queryFn: async (): Promise<StoryWithActs | undefined> => {
    const { data, error } = await $supabaseAdmin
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
  refetchOnWindowFocus: false,
});

await suspense();

// Set up SEO meta tags and OG image reactively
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

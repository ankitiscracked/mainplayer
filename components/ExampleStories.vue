<template>
  <div class="published-stories">
    <h4 class="text-lg font-medium mb-4">Get inspired by these stories</h4>

    <div v-if="isLoading" class="flex items-center justify-center p-8">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-900"
      ></div>
      <span class="ml-2">Loading stories...</span>
    </div>

    <div v-else-if="error" class="text-red-500 p-4">
      Failed to load published stories: {{ error }}
    </div>

    <div
      v-else-if="!data || data.length === 0"
      class="bg-stone-100 h-12 flex items-center justify-center w-full rounded-md"
    >
      <span class="text-sm text-stone-500">No published stories found.</span>
    </div>

    <div v-else class="overflow-x-auto">
      <div class="flex gap-4 pb-4" style="min-width: max-content">
        <div
          v-for="story in data"
          :key="story.id"
          class="flex-shrink-0 w-80 bg-white rounded-lg shadow-md border border-stone-200 overflow-hidden hover:shadow-lg transition-shadow"
        >
          <!-- Story Cover Image -->
          <div class="h-48 bg-stone-100 relative overflow-hidden">
            <img
              v-if="story.acts?.[0]?.image_url"
              :src="story.acts[0].image_url"
              :alt="story.title"
              class="w-full h-full object-cover"
            />
            <div
              v-else
              class="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-blue-100"
            >
              <span class="text-stone-500 text-sm">No Image</span>
            </div>

            <!-- Story Mode Badge -->
            <div class="absolute top-2 left-2">
              <span
                class="px-2 py-1 text-xs font-medium rounded-full"
                :class="
                  story.story_mode === 'video'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-blue-100 text-blue-800'
                "
              >
                {{ story.story_mode === "video" ? "Video" : "Comic" }}
              </span>
            </div>
          </div>

          <!-- Story Content -->
          <div class="p-4">
            <h3 class="font-semibold text-lg mb-2 line-clamp-2">
              {{ story.title }}
            </h3>

            <p class="text-stone-600 text-sm mb-3 line-clamp-3">
              {{ story.user_input }}
            </p>

            <!-- Story Stats -->
            <div
              class="flex items-center justify-between text-xs text-stone-500 mb-3"
            >
              <span>{{ story.acts?.length || 0 }} acts</span>
              <span>{{ formatDate(story.created_at) }}</span>
            </div>

            <!-- Theme Tag -->
            <div class="mb-3">
              <span
                class="inline-block px-2 py-1 bg-stone-100 text-stone-700 text-xs rounded-full"
              >
                {{ story.theme }}
              </span>
            </div>

            <!-- Action Button -->
            <button
              @click="viewStory(story)"
              class="w-full bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              View Story
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import type { StoryWithActs } from "~/types";

const { session } = useAuth();
// Fetch published stories
const { data, isLoading, error } = useQuery<StoryWithActs[]>({
  queryKey: ["published-stories"],
  queryFn: () =>
    $fetch("/api/admin/published-stories", {
      headers: {
        Authorization: `Bearer ${session.value?.access_token}`,
      },
    }),
});

// Format date helper
const formatDate = (dateString: string | undefined) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// View story handler
const viewStory = (story: StoryWithActs) => {
  // Navigate to story view or handle story viewing
  // You can implement this based on your existing routing
  console.log("View story:", story);
  // Example: navigateTo(`/story/${story.id}`)
};
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.published-stories {
  max-width: 100%;
}

/* Custom scrollbar styling */
.overflow-x-auto::-webkit-scrollbar {
  height: 8px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 10px;
}

.overflow-x-auto::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>

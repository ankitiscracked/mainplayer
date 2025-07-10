<template>
  <div class="flex flex-col h-screen">
    <!-- Header -->
    <div class="p-6 border-b bg-card border-border">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-foreground">All Stories</h1>
          <p class="text-muted-foreground">View and manage your stories</p>
        </div>
        <Button variant="outline" @click="navigateTo('/')">
          <Plus class="w-4 h-4 mr-2" />
          New Story
        </Button>
      </div>
    </div>

    <!-- Drafts List -->
    <div class="flex-1 p-6 overflow-y-auto">
      <div v-if="loading" class="flex items-center justify-center h-64">
        <Loader2 class="w-8 h-8 animate-spin" />
      </div>

      <div v-else-if="stories?.length === 0" class="py-16 text-center">
        <div class="mb-4 text-6xl">📚</div>
        <h3 class="mb-2 text-xl font-medium text-foreground">No stories yet</h3>
        <p class="mb-6 text-muted-foreground">
          Start creating your first story to see it here
        </p>
        <Button @click="navigateTo('/')"> Create Your First Story </Button>
      </div>

      <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card
          v-for="story in stories || []"
          :key="story.id"
          class="transition-shadow duration-200 cursor-pointer hover:shadow-md"
          @click="openStory(story)"
        >
          <div class="p-4">
            <div class="flex items-start justify-between mb-3">
              <div class="flex-1">
                <h3 class="mb-1 font-semibold text-foreground line-clamp-2">
                  {{ story.title }}
                </h3>
                <p class="text-sm text-muted-foreground">
                  {{ story.theme }} theme
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                class="-mr-2 text-red-500 hover:text-red-700"
                @click.stop="deleteStory(story)"
              >
                <Trash2 class="w-4 h-4" />
              </Button>
            </div>

            <p class="mb-4 text-sm text-muted-foreground line-clamp-3">
              {{ story.user_input }}
            </p>

            <div
              class="flex items-center justify-between text-xs text-muted-foreground"
            >
              <span>{{
                formatDate(story.updated_at || story.created_at)
              }}</span>
              <div class="flex items-center">
                <div
                  :class="[
                    'w-2 h-2 rounded-full mr-2',
                    getStatusColor(story.status),
                  ]"
                />
                {{ getStatusText(story.status) }}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Loader2, Trash2 } from "lucide-vue-next";
import { toast } from "vue-sonner";
import { useQuery, useQueryClient } from "@tanstack/vue-query";

definePageMeta({
  middleware: "auth",
});

const { getAllStories, deleteStory: deleteStoryFromDb } = useStories();
const queryClient = useQueryClient();

const {
  data: stories,
  isLoading: loading,
  error,
} = useQuery({
  queryKey: ["stories"],
  queryFn: getAllStories,
  staleTime: 5 * 60 * 1000, // 5 minutes
});

const openStory = (story) => {
  // Always navigate to the story page for viewing/editing
  navigateTo(`/stories/${story.id}`);
};

const deleteStory = async (story) => {
  if (!confirm("Are you sure you want to delete this story?")) return;

  try {
    await deleteStoryFromDb(story.id);
    // Invalidate and refetch stories
    queryClient.invalidateQueries({ queryKey: ["stories"] });
    toast.success("Story deleted successfully");
  } catch (error) {
    console.error("Error deleting story:", error);
    toast.error("Failed to delete story");
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case "completed":
      return "bg-green-500";
    case "generating":
      return "bg-blue-500";
    case "failed":
      return "bg-red-500";
    default:
      return "bg-gray-400";
  }
};

const getStatusText = (status) => {
  switch (status) {
    case "completed":
      return "Completed";
    case "generating":
      return "Generating...";
    case "failed":
      return "Failed";
    default:
      return "Draft";
  }
};

const formatDate = (date) => {
  if (!date) return "Unknown";
  const now = new Date();
  const diffMs = now - new Date(date);
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  return new Date(date).toLocaleDateString();
};

useHead({
  title: "Stories - Story Canvas",
});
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
</style>

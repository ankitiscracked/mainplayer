<template>
  <div class="flex flex-col h-screen">
    <!-- Header -->
    <div class="bg-card border-b border-border p-6">
      <div class="flex justify-between items-center">
        <div class="flex items-center space-x-4">
          <Button variant="ghost" @click="navigateTo('/stories')">
            <ArrowLeft class="mr-2 h-4 w-4" />
            Back to Stories
          </Button>
          <div v-if="!loading && storyData">
            <h1 class="text-2xl font-bold text-foreground">
              {{ storyData.title }}
            </h1>
            <p class="text-muted-foreground">{{ storyData.theme }} theme</p>
          </div>
        </div>
        <div v-if="!loading && storyData" class="flex items-center space-x-2">
          <div
            :class="['w-2 h-2 rounded-full', getStatusColor(storyData.status)]"
          />
          <span class="text-sm text-muted-foreground">{{
            getStatusText(storyData.status)
          }}</span>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 p-6 overflow-y-auto">
      <div v-if="loading" class="flex justify-center items-center h-64">
        <Loader2 class="h-8 w-8 animate-spin" />
      </div>

      <div v-else-if="error" class="text-center py-16">
        <div class="text-6xl mb-4">😞</div>
        <h3 class="text-xl font-medium mb-2 text-foreground">
          Story not found
        </h3>
        <p class="text-muted-foreground mb-6">{{ error }}</p>
        <Button @click="navigateTo('/stories')"> Back to Stories </Button>
      </div>

      <div v-else-if="storyData" class="max-w-4xl mx-auto">
        <StoryDisplay :story-with-acts="storyData" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-vue-next";
import StoryDisplay from "@/components/StoryDisplay.vue";

const route = useRoute();
const { getStoryWithActs } = useStories();

const storyId = computed(() => route.params.id);

const {
  data: storyData,
  isLoading: loading,
  error,
} = useQuery({
  queryKey: ["story", storyId],
  queryFn: async () => {
    const result = await getStoryWithActs(storyId.value);

    if (!result) {
      throw new Error("Story not found");
    }

    return result;
  },
  enabled: computed(() => !!storyId.value),
});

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

useHead(() => ({
  title: storyData.value
    ? `${storyData.value.title} - Story Canvas`
    : "Story - Story Canvas",
}));
</script>

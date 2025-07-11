<template>
  <LandingPage v-if="!user" />
  <div class="xl:w-[70%] mx-auto" v-else>
    <CreateStoryComponent
      v-if="!createdStory"
      @story-generated="createdStory = $event"
    />
    <StoryDisplay v-else-if="createdStory" :story="createdStory" />
  </div>
</template>

<script setup lang="ts">
import type { StoryWithActs } from "~/types";

const { user } = useAuth();

const createdStory = ref<StoryWithActs | null>(null);

// Ensure reactive references are properly initialized
watch(
  [createdStory],
  () => {
    // Force reactivity update when story data changes
  },
  { deep: true }
);

useHead({
  title: "mainplayer - turn your life into a story",
});
</script>

<template>
  <div v-if="story.voiceovers_generated" class="place-self-end">
    <div class="flex items-center p-1 space-x-1 rounded-lg bg-muted">
      <Button
        @click="viewMode = 'comic'"
        :variant="viewMode === 'comic' ? 'default' : 'ghost'"
        size="sm"
        class="px-3 cursor-pointer"
      >
        <BookOpenIcon class="w-4 h-4" />
      </Button>
      <Button
        v-if="story.voiceovers_generated"
        @click="viewMode = 'voice'"
        :variant="viewMode === 'voice' ? 'default' : 'ghost'"
        size="sm"
        class="px-3 cursor-pointer"
      >
        <Volume2Icon class="w-4 h-4" />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpenIcon, Volume2Icon } from "lucide-vue-next";
import type { StoryViewMode, StoryWithActs } from "~/types";

const props = defineProps<{
  story: StoryWithActs;
}>();

const viewMode = defineModel<StoryViewMode>("storyMode");
</script>

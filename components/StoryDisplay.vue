<template>
  <div class="space-y-6">
    <!-- Mode Toggle (Top Right) -->
    <div v-if="story.voiceovers_generated" class="flex justify-end">
      <div class="flex items-center p-1 space-x-1 rounded-lg bg-muted">
        <Button
          @click="currentMode = 'comic'"
          :variant="currentMode === 'comic' ? 'default' : 'ghost'"
          size="sm"
          class="px-3"
        >
          <BookOpenIcon class="w-4 h-4" />
        </Button>
        <Button
          v-if="story.voiceovers_generated"
          @click="currentMode = 'voice'"
          :variant="currentMode === 'voice' ? 'default' : 'ghost'"
          size="sm"
          class="px-3"
        >
          <Volume2Icon class="w-4 h-4" />
        </Button>
      </div>
    </div>

    <!-- Comic Mode -->
    <div v-if="currentMode === 'comic'" class="space-y-6">
      <div class="flex flex-col items-center 2xl:gap-12 xl:gap-8">
        <div
          v-for="(act, index) in acts"
          :key="act.id || index"
          class="space-y-4 2xl:space-y-4"
        >
          <div
            class="relative shadow-sm lg:h-[36rem] 2xl:h-[48rem] overflow-hidden rounded-sm"
          >
            <!-- Video display for video mode -->
            <video
              v-if="story.story_mode === 'video' && act.video_url"
              :src="act.video_url"
              controls
              class="object-cover w-full"
              @error="handleVideoError($event)"
            >
              Your browser does not support the video element.
            </video>
            <!-- Image display for comic mode -->
            <img
              v-else-if="act.image_url"
              :src="act.image_url"
              :alt="`Act ${index + 1}`"
              class="object-cover w-full h-full rounded-sm"
              @error="handleImageError($event)"
            />

            <!-- Text overlay for acts -->
            <div
              v-if="act.text"
              class="absolute bottom-0 left-0 right-0 p-3 text-white bg-black/70"
            >
              <p class="text-sm font-">{{ act.text }}</p>
            </div>
          </div>

          <!-- Voiceover audio player -->
          <audio
            :src="act.voiceover_url"
            controls
            class="max-w-full mx-auto"
            @error="handleAudioError($event)"
            v-if="act.voiceover_url"
          >
            Your browser does not support the audio element.
          </audio>

          <h4
            class="text-lg font-semibold text-center 2xl:text-xl text-foreground"
          >
            {{ `Act ${index + 1}` }}
          </h4>
        </div>
      </div>
    </div>

    <!-- Voice Mode -->
    <VoiceMode
      v-else-if="currentMode === 'voice' && story.enable_voiceover"
      :story="story"
    />
  </div>
</template>

<script setup lang="ts">
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import VoiceMode from "@/components/VoiceMode.vue";
import type { StoryWithActs } from "~/types";
import { BookOpenIcon, Volume2Icon } from "lucide-vue-next";

const props = defineProps<{
  story: StoryWithActs;
}>();

const acts = computed(() => props.story.acts);
const currentMode = ref<"comic" | "voice">("comic");

// Handle image loading errors
const handleImageError = (event: Event) => {
  try {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.style.display = "none";
      const parent = target.parentElement;
      if (parent) {
        parent.innerHTML = `
          <div class="flex items-center justify-center w-full h-64 bg-muted">
            <div class="text-center text-muted-foreground">
              <div class="mb-2 text-4xl">🖼️</div>
              <p class="text-sm">Image failed to load</p>
            </div>
          </div>
        `;
      }
    }
  } catch (error) {
    console.warn("Error handling image error:", error);
  }
};

// Handle audio loading errors
const handleAudioError = (event: Event) => {
  try {
    const target = event.target as HTMLAudioElement;
    if (target) {
      console.warn("Audio failed to load:", target.src);
      // Optionally hide the audio element or show a fallback message
      target.style.display = "none";
    }
  } catch (error) {
    console.warn("Error handling audio error:", error);
  }
};

// Handle video loading errors
const handleVideoError = (event: Event) => {
  try {
    const target = event.target as HTMLVideoElement;
    if (target) {
      target.style.display = "none";
      const parent = target.parentElement;
      if (parent) {
        parent.innerHTML = `
          <div class="flex items-center justify-center w-full h-64 bg-muted">
            <div class="text-center text-muted-foreground">
              <div class="mb-2 text-4xl">🎬</div>
              <p class="text-sm">Video failed to load</p>
            </div>
          </div>
        `;
      }
    }
  } catch (error) {
    console.warn("Error handling video error:", error);
  }
};

const resetStory = () => {
  currentStory.value = null;
  userInput.value = "";
  appMode.value = "input";
  storySelection.value = {
    storyTemplateId: null,
    artisticStyle: null,
    mood: null,
    setting: null,
  };
};

const editStory = () => {
  if (!currentStory.value?.id) {
    console.warn("Cannot edit story: no story ID");
    return;
  }

  // Navigate to the dedicated story edit page
  navigateTo(`/story/${currentStory.value.id}`);
};
</script>

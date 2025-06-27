<template>
  <div class="space-y-6">
    <!-- Mode Toggle (Top Right) -->
    <div class="flex justify-end">
      <div class="flex items-center space-x-1 bg-muted p-1 rounded-lg">
        <Button
          @click="currentMode = 'comic'"
          :variant="currentMode === 'comic' ? 'default' : 'ghost'"
          size="sm"
          class="px-3"
        >
          <BookOpenIcon class="w-4 h-4" />
        </Button>
        <Button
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
      <div class="text-center">
        <h2 class="text-2xl font-bold mb-2 text-foreground">
          {{ story.title }}
        </h2>
        <p class="text-muted-foreground">{{ story.theme }} Style</p>
      </div>

      <div class="flex flex-col gap-6">
        <div
          v-for="(act, index) in acts"
          :key="act.id || index"
          class="space-y-3 2xl:w-1/2 mx-auto xl:w-2/3"
        >
          <Card class="overflow-hidden relative">
            <div class="relative mx-auto">
              <!-- Video display for video mode -->
              <video
                v-if="story.story_mode === 'video' && act.video_url"
                :src="act.video_url"
                controls
                class="w-full object-cover"
                @error="handleVideoError($event)"
              >
                Your browser does not support the video element.
              </video>
              <!-- Image display for comic mode -->
              <img
                v-else-if="act.image_url"
                :src="act.image_url"
                :alt="`Act ${index + 1}`"
                class="w-full object-cover"
                @error="handleImageError($event)"
              />
              <!-- Fallback for missing media -->
              <div
                v-else
                class="w-full h-64 bg-muted flex items-center justify-center"
              >
                <div class="text-center text-muted-foreground">
                  <div class="text-4xl mb-2">
                    {{ story.story_mode === 'video' ? '🎬' : '🖼️' }}
                  </div>
                  <p class="text-sm">
                    {{ story.story_mode === 'video' ? 'Video' : 'Image' }} not available
                  </p>
                </div>
              </div>
            </div>
            <!-- Text overlay for acts -->
            <div
              v-if="act.text"
              class="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-3"
            >
              <p class="text-sm font-medium">{{ act.text }}</p>
            </div>
          </Card>
          
          <!-- Voiceover audio player -->
          <div v-if="act.voiceover_url" class="text-center">
            <audio 
              :src="act.voiceover_url" 
              controls 
              class="mx-auto max-w-full"
              @error="handleAudioError($event)"
            >
              Your browser does not support the audio element.
            </audio>
          </div>
          
          <div class="text-center">
            <h4 class="font-medium text-sm text-foreground">
              Act {{ index + 1 }}
            </h4>
            <p class="text-xs text-muted-foreground mt-1">
              {{ act.scene_description || "No description available" }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Voice Mode -->
    <VoiceMode v-else-if="currentMode === 'voice'" :story="story" />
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
const currentMode = ref<'comic' | 'voice'>('comic');

// Handle image loading errors
const handleImageError = (event: Event) => {
  try {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.style.display = "none";
      const parent = target.parentElement;
      if (parent) {
        parent.innerHTML = `
          <div class="w-full h-64 bg-muted flex items-center justify-center">
            <div class="text-center text-muted-foreground">
              <div class="text-4xl mb-2">🖼️</div>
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
          <div class="w-full h-64 bg-muted flex items-center justify-center">
            <div class="text-center text-muted-foreground">
              <div class="text-4xl mb-2">🎬</div>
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
</script>

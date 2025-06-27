<template>
  <div class="space-y-6">
    <div class="text-center">
      <h2 class="text-2xl font-bold mb-2 text-foreground">
        {{ story.title }}
      </h2>
      <p class="text-muted-foreground">{{ story.theme }} Style</p>
    </div>

    <div class="flex flex-col items-center space-y-6">
      <!-- Current Act Image Display -->
      <div class="relative w-full max-w-2xl mx-auto">
        <Card class="overflow-hidden">
          <div class="relative aspect-video">
            <Transition name="fade" mode="out-in">
              <img
                v-if="currentAct?.image_url"
                :key="currentActIndex"
                :src="currentAct.image_url"
                :alt="`Act ${currentActIndex + 1}`"
                class="w-full h-full object-cover"
                @error="handleImageError"
              />
              <div
                v-else
                class="w-full h-full bg-muted flex items-center justify-center"
              >
                <div class="text-center text-muted-foreground">
                  <div class="text-4xl mb-2">🖼️</div>
                  <p class="text-sm">Image not available</p>
                </div>
              </div>
            </Transition>
          </div>
          
          <!-- Text overlay for current act -->
          <div
            v-if="currentAct?.text"
            class="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-4"
          >
            <p class="text-sm font-medium">{{ currentAct.text }}</p>
          </div>
        </Card>
      </div>

      <!-- Audio Player Controls -->
      <div class="w-full max-w-md space-y-4">
        <!-- Play/Pause Button -->
        <div class="flex justify-center">
          <Button
            @click="togglePlayPause"
            :disabled="!hasAudioTracks"
            size="lg"
            class="rounded-full w-16 h-16"
          >
            <component 
              :is="isPlaying ? PauseIcon : PlayIcon" 
              class="w-6 h-6" 
            />
          </Button>
        </div>

        <!-- Progress Bar -->
        <div class="space-y-2">
          <div class="flex justify-between text-sm text-muted-foreground">
            <span>Act {{ currentActIndex + 1 }} of {{ totalActs }}</span>
            <span>{{ formatTime(currentTime) }} / {{ formatTime(totalDuration) }}</span>
          </div>
          
          <div class="w-full bg-muted rounded-full h-2 cursor-pointer" @click="seekToPosition">
            <div 
              class="bg-primary h-2 rounded-full transition-all duration-300"
              :style="{ width: `${progress}%` }"
            ></div>
          </div>
        </div>

        <!-- Act Navigation -->
        <div class="flex justify-between items-center">
          <Button
            @click="previousAct"
            :disabled="currentActIndex === 0"
            variant="outline"
            size="sm"
          >
            <ChevronLeftIcon class="w-4 h-4 mr-1" />
            Previous
          </Button>
          
          <div class="text-sm text-center">
            <p class="font-medium">{{ currentAct?.scene_description || "No description" }}</p>
          </div>
          
          <Button
            @click="nextAct"
            :disabled="currentActIndex === totalActs - 1"
            variant="outline"
            size="sm"
          >
            Next
            <ChevronRightIcon class="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      <!-- Hidden audio elements -->
      <audio
        v-for="(act, index) in acts"
        :key="`audio-${index}`"
        :ref="el => audioRefs[index] = el"
        :src="act.voiceover_url"
        @loadedmetadata="onAudioLoaded(index)"
        @ended="onAudioEnded"
        @timeupdate="onTimeUpdate"
        @error="handleAudioError"
        preload="metadata"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { StoryWithActs } from "~/types";
import { PlayIcon, PauseIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-vue-next";

const props = defineProps<{
  story: StoryWithActs;
}>();

const acts = computed(() => props.story.acts);
const totalActs = computed(() => acts.value.length);
const hasAudioTracks = computed(() => acts.value.some(act => act.voiceover_url));

// Audio state
const audioRefs = ref<HTMLAudioElement[]>([]);
const currentActIndex = ref(0);
const isPlaying = ref(false);
const currentTime = ref(0);
const totalDuration = ref(0);
const audioDurations = ref<number[]>([]);

const currentAct = computed(() => acts.value[currentActIndex.value]);
const currentAudio = computed(() => audioRefs.value[currentActIndex.value]);
const progress = computed(() => {
  if (totalDuration.value === 0) return 0;
  return (currentTime.value / totalDuration.value) * 100;
});

// Audio loading
const onAudioLoaded = (index: number) => {
  const audio = audioRefs.value[index];
  if (audio) {
    audioDurations.value[index] = audio.duration;
    calculateTotalDuration();
  }
};

const calculateTotalDuration = () => {
  totalDuration.value = audioDurations.value.reduce((sum, duration) => sum + (duration || 0), 0);
};

// Playback controls
const togglePlayPause = () => {
  if (!currentAudio.value || !hasAudioTracks.value) return;
  
  if (isPlaying.value) {
    currentAudio.value.pause();
    isPlaying.value = false;
  } else {
    currentAudio.value.play();
    isPlaying.value = true;
  }
};

const previousAct = () => {
  if (currentActIndex.value > 0) {
    pauseCurrentAudio();
    currentActIndex.value--;
    updateCurrentTime();
  }
};

const nextAct = () => {
  if (currentActIndex.value < totalActs.value - 1) {
    pauseCurrentAudio();
    currentActIndex.value++;
    updateCurrentTime();
  }
};

const pauseCurrentAudio = () => {
  if (currentAudio.value) {
    currentAudio.value.pause();
    isPlaying.value = false;
  }
};

// Time tracking
const updateCurrentTime = () => {
  let time = 0;
  for (let i = 0; i < currentActIndex.value; i++) {
    time += audioDurations.value[i] || 0;
  }
  if (currentAudio.value) {
    time += currentAudio.value.currentTime;
  }
  currentTime.value = time;
};

const onTimeUpdate = () => {
  updateCurrentTime();
};

const onAudioEnded = () => {
  if (currentActIndex.value < totalActs.value - 1) {
    // Move to next act automatically
    currentActIndex.value++;
    nextTick(() => {
      if (currentAudio.value && isPlaying.value) {
        currentAudio.value.play();
      }
    });
  } else {
    // End of all acts
    isPlaying.value = false;
  }
};

// Seeking
const seekToPosition = (event: MouseEvent) => {
  const rect = (event.target as HTMLElement).getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const percentage = clickX / rect.width;
  const targetTime = percentage * totalDuration.value;
  
  seekToTime(targetTime);
};

const seekToTime = (targetTime: number) => {
  let accumulatedTime = 0;
  let targetActIndex = 0;
  
  for (let i = 0; i < audioDurations.value.length; i++) {
    const actDuration = audioDurations.value[i] || 0;
    if (accumulatedTime + actDuration >= targetTime) {
      targetActIndex = i;
      break;
    }
    accumulatedTime += actDuration;
  }
  
  const actTime = targetTime - accumulatedTime;
  
  // Pause current audio if playing
  if (currentAudio.value) {
    currentAudio.value.pause();
  }
  
  // Switch to target act
  currentActIndex.value = targetActIndex;
  
  nextTick(() => {
    if (currentAudio.value) {
      currentAudio.value.currentTime = actTime;
      if (isPlaying.value) {
        currentAudio.value.play();
      }
    }
  });
};

// Utility functions
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Error handling
const handleImageError = (event: Event) => {
  console.warn("Image failed to load:", (event.target as HTMLImageElement)?.src);
};

const handleAudioError = (event: Event) => {
  console.warn("Audio failed to load:", (event.target as HTMLAudioElement)?.src);
};

// Cleanup
onUnmounted(() => {
  audioRefs.value.forEach(audio => {
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  });
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
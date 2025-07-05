<template>
  <div class="space-y-6">
    <div class="text-center">
      <h2 class="text-2xl font-bold mb-2 text-foreground">
        {{ story.title }}
      </h2>
    </div>

    <div class="flex flex-col items-center max-w-max mx-auto space-y-6">
      <!-- Current Act Image Display -->
      <div
        class="relative w-full lg:h-[36rem] 2xl:h-[48rem] rounded-sm overflow-hidden"
      >
        <Transition name="fade" mode="out-in">
          <img
            v-if="currentAct?.image_url"
            :key="currentActIndex"
            :src="currentAct.image_url"
            :alt="`Act ${currentActIndex + 1}`"
            class="w-full h-full object-cover rounded-sm"
            @error="handleImageError"
          />
        </Transition>

        <!-- Text overlay for current act (only show if no VTT subtitles) -->
        <div
          v-if="currentAct?.text && !currentAct?.transcript?.vtt"
          class="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-4"
        >
          <p class="text-sm font-medium">{{ currentAct.text }}</p>
        </div>

        <!-- VTT Subtitles overlay -->
        <div
          v-if="currentAct?.transcript?.vtt && currentSubtitle"
          class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4"
        >
          <p
            class="text-yellow-400 text-center text-xl 2xl:text-2xl italic font-medium drop-shadow-lg"
          >
            {{ currentSubtitle }}
          </p>
        </div>
      </div>

      <!-- Audio Player Controls -->
      <div class="w-full max-w-md">
        <!-- Play/Pause Button -->
        <div class="flex justify-center">
          <Button
            @click="togglePlayPause"
            :disabled="!hasAudioTracks"
            size="lg"
            class="rounded-full w-12 h-12"
          >
            <component :is="isPlaying ? PauseIcon : PlayIcon" class="w-6 h-6" />
          </Button>
        </div>

        <!-- Progress Bar -->
        <div class="space-y-2">
          <div class="flex justify-between text-sm text-muted-foreground">
            <span>Act {{ currentActIndex + 1 }} of {{ totalActs }}</span>
            <span
              >{{ formatTime(currentTime) }} /
              {{ formatTime(totalDuration) }}</span
            >
          </div>

          <div
            class="w-full bg-muted rounded-full h-2 cursor-pointer"
            @click="seekToPosition"
          >
            <div
              class="bg-primary h-2 rounded-full transition-all duration-300"
              :style="{ width: `${progress}%` }"
            ></div>
          </div>
        </div>

        <!-- Act Navigation -->
        <div class="flex justify-between items-center mt-4">
          <Button
            @click="previousAct"
            :disabled="currentActIndex === 0"
            variant="secondary"
            size="sm"
          >
            <ChevronLeftIcon class="w-4 h-4 mr-1" />
            Previous
          </Button>

          <Button
            @click="nextAct"
            :disabled="currentActIndex === totalActs - 1"
            variant="secondary"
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
        :ref="(el) => (audioRefs[index] = el)"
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
import {
  PlayIcon,
  PauseIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-vue-next";

const props = defineProps<{
  story: StoryWithActs;
}>();

const acts = computed(() => props.story.acts);
const totalActs = computed(() => acts.value.length);
const hasAudioTracks = computed(() =>
  acts.value.some((act) => act.voiceover_url)
);

// Audio state
const audioRefs = ref<HTMLAudioElement[]>([]);
const currentActIndex = ref(0);
const isPlaying = ref(false);
const currentTime = ref(0);
const totalDuration = ref(0);
const audioDurations = ref<number[]>([]);
const currentSubtitle = ref("");

const currentAct = computed(() => acts.value[currentActIndex.value]);
const currentAudio = computed(() => audioRefs.value[currentActIndex.value]);
const progress = computed(() => {
  if (totalDuration.value === 0) return 0;
  return (currentTime.value / totalDuration.value) * 100;
});

// VTT parsing and subtitle management
interface VTTCue {
  start: number;
  end: number;
  text: string;
}

const parseVTT = (vttContent: string): VTTCue[] => {
  const cues: VTTCue[] = [];
  const lines = vttContent.split("\n");

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    // Skip empty lines and WEBVTT header
    if (!line || line.startsWith("WEBVTT")) {
      i++;
      continue;
    }

    // Check if this line contains timestamp
    if (line.includes("-->")) {
      const [startTime, endTime] = line.split("-->").map((time) => time.trim());
      const start = parseVTTTime(startTime);
      const end = parseVTTTime(endTime);

      // Get the text content (next non-empty line)
      i++;
      let text = "";
      while (i < lines.length && lines[i].trim()) {
        text += (text ? " " : "") + lines[i].trim();
        i++;
      }

      if (text) {
        cues.push({ start, end, text });
      }
    } else {
      i++;
    }
  }

  return cues;
};

const parseVTTTime = (timeStr: string): number => {
  const parts = timeStr.split(":");
  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return (
      parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseFloat(seconds)
    );
  } else if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return parseInt(minutes) * 60 + parseFloat(seconds);
  }
  return parseFloat(timeStr);
};

const chunkTextIntoWords = (
  text: string,
  wordsPerChunk: number = 5
): string[] => {
  const words = text.split(" ");
  const chunks: string[] = [];

  for (let i = 0; i < words.length; i += wordsPerChunk) {
    chunks.push(words.slice(i, i + wordsPerChunk).join(" "));
  }

  return chunks;
};

const createWordBasedCues = (vttCues: VTTCue[]): VTTCue[] => {
  if (vttCues.length === 0) return [];

  // Collect all words with their individual timings
  const allWords: { word: string; start: number; end: number }[] = [];

  vttCues.forEach((cue) => {
    const words = cue.text.split(" ").filter((word) => word.trim());
    const wordDuration = (cue.end - cue.start) / words.length;

    words.forEach((word, index) => {
      allWords.push({
        word: word.trim(),
        start: cue.start + index * wordDuration,
        end: cue.start + (index + 1) * wordDuration,
      });
    });
  });

  // Group words into chunks of 5
  const wordBasedCues: VTTCue[] = [];
  for (let i = 0; i < allWords.length; i += 5) {
    const chunk = allWords.slice(i, i + 5);
    if (chunk.length > 0) {
      wordBasedCues.push({
        start: chunk[0].start,
        end: chunk[chunk.length - 1].end,
        text: chunk.map((w) => w.word).join(" "),
      });
    }
  }

  return wordBasedCues;
};

const updateSubtitle = () => {
  if (!currentAct.value?.transcript?.vtt || !currentAudio.value) {
    currentSubtitle.value = "";
    return;
  }

  const currentAudioTime = currentAudio.value.currentTime;
  const vttCues = parseVTT(currentAct.value.transcript.vtt);
  const wordBasedCues = createWordBasedCues(vttCues);

  const activeCue = wordBasedCues.find(
    (cue) => currentAudioTime >= cue.start && currentAudioTime <= cue.end
  );

  currentSubtitle.value = activeCue?.text || "";
};

// Audio loading
const onAudioLoaded = (index: number) => {
  const audio = audioRefs.value[index];
  if (audio) {
    audioDurations.value[index] = audio.duration;
    calculateTotalDuration();
  }
};

const calculateTotalDuration = () => {
  totalDuration.value = audioDurations.value.reduce(
    (sum, duration) => sum + (duration || 0),
    0
  );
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
    currentSubtitle.value = "";
    nextTick(() => {
      if (currentAudio.value && hasAudioTracks.value) {
        currentAudio.value.play();
        isPlaying.value = true;
      }
    });
  }
};

const nextAct = () => {
  if (currentActIndex.value < totalActs.value - 1) {
    pauseCurrentAudio();
    currentActIndex.value++;
    updateCurrentTime();
    currentSubtitle.value = "";
    nextTick(() => {
      if (currentAudio.value && hasAudioTracks.value) {
        currentAudio.value.play();
        isPlaying.value = true;
      }
    });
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
  updateSubtitle();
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
      updateSubtitle();
    }
  });
};

// Utility functions
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

// Error handling
const handleImageError = (event: Event) => {
  console.warn(
    "Image failed to load:",
    (event.target as HTMLImageElement)?.src
  );
};

const handleAudioError = (event: Event) => {
  console.warn(
    "Audio failed to load:",
    (event.target as HTMLAudioElement)?.src
  );
};

// Cleanup
onUnmounted(() => {
  audioRefs.value.forEach((audio) => {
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

<template>
  <Button
    @click="
      (e: MouseEvent) => {
        e.stopPropagation();
        togglePlayPause();
      }
    "
    variant="ghost"
    size="sm"
    class="cursor-pointer hover:bg-stone-200"
  >
    <PlayIcon v-if="!isPlaying" />
    <PauseIcon v-else />
  </Button>

  <audio
    ref="audioRef"
    :src="url"
    @ended="handleAudioEnded"
    @error="handleAudioError"
    class="hidden"
  />
</template>

<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { PlayIcon, PauseIcon } from "lucide-vue-next";

const props = defineProps<{
  url: string;
}>();

const audioRef = ref<HTMLAudioElement | null>(null);
const isPlaying = ref(false);

const togglePlayPause = () => {
  if (!audioRef.value) return;

  if (isPlaying.value) {
    audioRef.value.pause();
    isPlaying.value = false;
  } else {
    // Reset to beginning when playing
    audioRef.value.currentTime = 0;
    audioRef.value.play();
    isPlaying.value = true;
  }
};

const handleAudioEnded = () => {
  isPlaying.value = false;
};

const handleAudioError = (event: Event) => {
  console.warn("Audio failed to load:", props.url);
  isPlaying.value = false;
};

// Clean up on unmount
onUnmounted(() => {
  if (audioRef.value) {
    audioRef.value.pause();
    audioRef.value.src = "";
  }
});
</script>

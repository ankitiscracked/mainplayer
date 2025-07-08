<template>
  <div>
    <h4 class="text-lg font-medium mb-4">Choose your voiceover</h4>
    <div class="flex flex-wrap gap-4">
      <div
        v-for="voiceover in voiceovers"
        :key="voiceover.id"
        class="flex gap-1 items-center bg-secondary pr-4 rounded-md"
      >
        <AudioPlayer
          :url="`${voiceoverSamplesEndpoint}/${voiceover.name.toLocaleLowerCase()}.wav`"
        />
        <span class="text-sm">{{ voiceover.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { voiceoverSamples } from "@/lib/voiceover-samples";
const voiceoverSamplesEndpoint =
  "https://pub-0c1a5db4dbcc43d3aa0087779e78c295.r2.dev";
const voiceovers = ref(voiceoverSamples);
</script>

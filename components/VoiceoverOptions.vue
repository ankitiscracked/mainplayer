<template>
  <div>
    <span class="text-sm text-stone-500"
      >Click on a voiceover to select it.</span
    >
    <div class="flex flex-wrap gap-4 mt-8">
      <button
        v-for="voiceover in voiceovers"
        :key="voiceover.id"
        class="flex items-center gap-1 pr-4 border rounded-md cursor-pointer border-stone-200 bg-secondary"
        @click="selectVoiceover(voiceover)"
        :class="{
          'outline-[1.5px] outline-offset-2 bg-secondary outline-stone-500':
            props.selectedVoiceover?.id === voiceover.id,
        }"
      >
        <AudioPlayer
          :url="`${voiceoverSamplesEndpoint}/${voiceover.name.toLocaleLowerCase()}.wav`"
        />
        <span class="text-sm">{{ voiceover.name }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { voiceoverSamples } from "@/lib/voiceover-samples";
import type { Voiceover } from "~/types";
const voiceoverSamplesEndpoint =
  "https://pub-0c1a5db4dbcc43d3aa0087779e78c295.r2.dev";
const voiceovers = ref(voiceoverSamples);

const props = defineProps<{
  selectedVoiceover: Voiceover | null;
}>();

const emit = defineEmits<{
  (e: "voiceover-selected", voiceover: Voiceover | null): void;
}>();

const selectVoiceover = (voiceover: Voiceover) => {
  emit(
    "voiceover-selected",
    props.selectedVoiceover && voiceover.id === props.selectedVoiceover.id
      ? null
      : voiceover
  );
};
</script>

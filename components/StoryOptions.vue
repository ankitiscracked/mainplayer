<template>
  <div class="flex flex-col h-full xl:[w-70%] mb-32">
    <h2 class="text-xl font-bold text-stone-800">Let's create your story</h2>
    <p class="mb-8 text-stone-500">
      Choose a story template or customize your own style.
    </p>

    <div class="mb-8">
      <ExampleStories />
    </div>

    <Separator class="my-8 w-full" />

    <h3 class="text-lg font-semibold">Or customize to your taste</h3>

    <div
      class="mb-8 mt-8"
      :class="{ 'opacity-50 pointer-events-none': selectedTemplate }"
    >
      <div class="flex flex-wrap gap-4">
        <Artforms />
      </div>
      <div class="flex flex-wrap gap-4 mt-8">
        <div class="flex w-full justify-between items-center">
          <span class="font-medium"
            >Do you want voiceovers for your story?</span
          >
          <Switch v-model="isVoiceoverNeeded" class="cursor-pointer" />
        </div>
        <VoiceoverOptions v-if="isVoiceoverNeeded" />
      </div>
    </div>
    <div
      class="flex justify-between items-center mt-8 w-full"
      v-if="isVoiceoverNeeded"
    >
      <span class="font-medium"
        >Do you want to add subtitles for the voiceovers?</span
      >
      <Switch v-model="isSubtitlesNeeded" class="cursor-pointer" />
    </div>

    <div class="mt-8 w-full">
      <h3 class="font-medium">Choose a layout for publishing</h3>
      <div class="flex gap-4 items-start mt-8 w-full justify-around">
        <div class="flex flex-col items-center gap-2">
          <button
            class="flex justify-center items-center flex-col bg-secondary rounded-md w-32 aspect-square cursor-pointer border-2"
            @click="selectedLayout = 'square'"
          >
            <h4 class="font-medium">Square</h4>
            <p class="text-sm text-muted-foreground">1:1</p>
          </button>
          <span class="text-xs text-muted-foreground">Default</span>
          <CircleCheck
            v-if="selectedLayout === 'square'"
            class="size-6 text-muted-foreground"
          />
        </div>

        <div class="flex flex-col items-center gap-2">
          <button
            class="flex flex-col bg-secondary rounded-md h-32 aspect-[16/9] justify-center items-center cursor-pointer border-2"
            @click="selectedLayout = 'landscape'"
          >
            <h4 class="font-medium">Landscape</h4>
            <p class="text-sm text-muted-foreground">16:9</p>
          </button>
          <CircleCheck
            v-if="selectedLayout === 'landscape'"
            class="size-6 text-muted-foreground"
          />
        </div>

        <div class="flex flex-col items-center gap-2">
          <button
            class="flex flex-col bg-secondary rounded-md w-32 aspect-[9/16] justify-center items-center cursor-pointer border-2"
            @click="selectedLayout = 'portrait'"
          >
            <h4 class="font-medium">Portrait</h4>
            <p class="text-sm text-muted-foreground">9:16</p>
          </button>
          <CircleCheck
            v-if="selectedLayout === 'portrait'"
            class="size-6 text-muted-foreground"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Separator } from "@/components/ui/separator";
import { Check, CircleCheck } from "lucide-vue-next";
import { ref } from "vue";
import type {
  ArtisticStyle,
  Mood,
  Setting,
  StoryInputs,
  StoryTemplate,
} from "~/types";

const emit = defineEmits<{
  (e: "selection-changed", selection: StoryInputs): void;
}>();

// State management
const selectedTemplate = ref<StoryTemplate | null>(null);
const selectedArtisticStyle = ref<ArtisticStyle | null>(null);
const selectedMood = ref<Mood | null>(null);
const selectedSetting = ref<Setting | null>(null);
const isVoiceoverNeeded = ref(false);
const isSubtitlesNeeded = ref(false);
const selectedLayout = ref<"square" | "landscape" | "portrait">("square");
// Selection handlers
const selectTemplate = (template: StoryTemplate) => {
  selectedTemplate.value = template;
  // Clear individual selections when template is selected
  selectedArtisticStyle.value = null;
  selectedMood.value = null;
  selectedSetting.value = null;
  emitSelection();
};

const selectArtisticStyle = (style: ArtisticStyle) => {
  if (!selectedTemplate.value) {
    selectedArtisticStyle.value = style;
    emitSelection();
  }
};

const selectMood = (mood: Mood) => {
  if (!selectedTemplate.value) {
    selectedMood.value = mood;
    emitSelection();
  }
};

const selectSetting = (setting: Setting) => {
  if (!selectedTemplate.value) {
    selectedSetting.value = setting;
    emitSelection();
  }
};

const clearTemplate = () => {
  selectedTemplate.value = null;
  emitSelection();
};

// Build and emit the selection payload
const emitSelection = () => {
  const payload = {
    storyTemplateId: selectedTemplate.value?.id,
    artisticStyleId: selectedArtisticStyle.value?.id,
    moodId: selectedMood.value?.id,
    settingId: selectedSetting.value?.id,
  };

  emit("selection-changed", payload);
};

// Initial emit
emitSelection();
</script>

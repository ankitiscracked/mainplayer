<template>
  <div class="flex flex-col items-start justify-center h-full xl:[w-70%]">
    <h2 class="text-2xl font-bold text-foreground-">Let's create your story</h2>
    <p class="mb-8 text-muted-foreground">
      Choose a story template or customize your own style.
    </p>

    <div class="mb-8">
      <h4 class="text-xl font-medium mb-4">
        Start with one of these story templates
      </h4>
      <div class="flex flex-wrap gap-4 2xl:gap-6">
        <Button
          v-for="(template, index) in storyTemplates"
          :key="template.id"
          @click="selectTemplate(template)"
          variant="outline"
          class="flex flex-col cursor-pointer gap-2 w-36 h-auto p-2"
          :class="{
            'bg-secondary border-gray-300 border-2':
              selectedTemplate?.id === template.id,
          }"
        >
          <img
            :src="`${archetype_images_endpoint}/template_${index + 1}.png`"
            alt="Archetype"
            class="rounded-md"
          />
          <span class="text-xs text-gray-700 whitespace-normal">{{
            template.name
          }}</span>
        </Button>
      </div>
    </div>

    <Separator class="my-8 w-full" />

    <div class="flex items-center justify-between mb-8 w-full">
      <h3 class="text-xl font-semibold">Or customize to your taste</h3>
      <Button
        v-if="selectedTemplate"
        variant="outline"
        size="sm"
        @click="clearTemplate"
        class="cursor-pointer"
      >
        Clear Template
      </Button>
    </div>

    <div
      class="mb-8"
      :class="{ 'opacity-50 pointer-events-none': selectedTemplate }"
    >
      <h4 class="text-lg font-medium mb-4">Choose your artistic style</h4>
      <div class="flex flex-wrap gap-4 2xl:gap-6">
        <Button
          v-for="style in artisticStyles"
          :key="style.id"
          :variant="
            selectedArtisticStyle?.id === style.id ? 'default' : 'outline'
          "
          @click="selectArtisticStyle(style)"
          :disabled="!!selectedTemplate"
          class="flex flex-col items-center gap-2 w-32 xl:w-36 h-auto p-2 cursor-pointer text-gray-700"
        >
          <img
            :src="`${story_options_images_endpoint}/artistic-styles/${style.name
              .split(' ')
              .join('_')
              .toLowerCase()}.png`"
            :alt="style.name"
            class="rounded-md object-cover"
          />
          <span class="text-xs text-center text-gray-700 whitespace-normal">{{
            style.name
          }}</span>
        </Button>
      </div>
    </div>

    <div
      class="mb-8"
      :class="{ 'opacity-50 pointer-events-none': selectedTemplate }"
    >
      <h4 class="text-lg font-medium mb-4">Choose your mood</h4>
      <div class="flex flex-wrap gap-4 2xl:gap-6">
        <Button
          v-for="mood in moods"
          :key="mood.id"
          :variant="selectedMood?.id === mood.id ? 'default' : 'outline'"
          @click="selectMood(mood)"
          :disabled="!!selectedTemplate"
          class="flex flex-col items-center gap-2 w-32 xl:w-36 h-auto p-2 cursor-pointer text-gray-700"
        >
          <img
            :src="`${story_options_images_endpoint}/moods/${mood.name
              .split(' ')
              .join('_')
              .toLowerCase()}.png`"
            :alt="mood.name"
            class="rounded-md object-cover"
          />
          <span class="text-xs text-center text-gray-700 whitespace-normal">{{
            mood.name
          }}</span>
        </Button>
      </div>
    </div>

    <div
      class="mb-8"
      :class="{ 'opacity-50 pointer-events-none': selectedTemplate }"
    >
      <h4 class="text-lg font-medium mb-4">Choose your setting</h4>
      <div class="flex flex-wrap gap-4 2xl:gap-6">
        <Button
          v-for="(setting, index) in settings"
          :key="setting.id"
          :variant="selectedSetting?.id === setting.id ? 'default' : 'outline'"
          @click="selectSetting(setting)"
          :disabled="!!selectedTemplate"
          class="flex flex-col items-center gap-2 w-32 xl:w-36 h-auto p-2 cursor-pointer text-gray-700"
        >
          <img
            :src="`${story_options_images_endpoint}/settings/setting_${
              index + 1
            }.png`"
            :alt="setting.name"
            class="rounded-md object-cover"
          />
          <span class="text-xs text-center text-gray-700 whitespace-normal">{{
            setting.name
          }}</span>
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { storyTemplates } from "@/lib/story-templates";
import { artisticStyles, moods, settings } from "@/lib/story-options";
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

const archetype_images_endpoint =
  "https://pub-8c690a1a1aeb4b55ab6f9a4f3bcd90d2.r2.dev";
const story_options_images_endpoint =
  "https://pub-40bf8ac94b5440d5b9e31add3ffb4ad1.r2.dev";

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

<template>
  <div class="flex flex-col items-start justify-center h-full xl:[w-70%]">
    <h3 class="text-xl font-medium mb-2">Let's create your story</h3>
    <p class="mb-8 text-muted-foreground">
      Choose a theme and describe your story to get started.
    </p>

    <div class="mb-8">
      <h4 class="text-xl font-semibold mb-4">
        Start with one of these archetypes
      </h4>
      <div class="flex flex-wrap gap-8">
        <div
          v-for="(template, index) in storyTemplates"
          :key="template.id"
          class="flex flex-col items-center gap-2 w-36"
        >
          <img
            :src="`${r2_public_endpoint}/story_template_${index + 1}.png`"
            alt="Archetype"
            class="rounded-md"
          />
          <span class="text-xs text-stone-600">{{ template.name }}</span>
        </div>
      </div>
    </div>

    <Separator class="my-8 w-full" />

    <div class="flex items-center justify-between mb-8 w-full">
      <h3 class="text-xl font-semibold">Customize to your taste</h3>
      <Button variant="outline" size="sm">Advanced</Button>
    </div>

    <div class="mb-8">
      <h4 class="text-lg font-semibold mb-4">Choose your artistic style</h4>
      <div class="flex flex-wrap gap-4">
        <div
          v-for="(style, index) in artisticStyles"
          :key="style.id"
          class="flex flex-col items-center gap-2 w-36"
        >
          <img
            :src="`${r2_public_endpoint}/artistic_style_${index + 1}.png`"
            alt="Archetype"
            class="rounded-md"
          />
          <span class="text-xs text-stone-600">{{ style.name }}</span>
        </div>
      </div>
    </div>

    <div class="mb-8">
      <h4 class="text-lg font-semibold mb-4">Choose your mood</h4>
      <div class="flex flex-wrap gap-4">
        <div
          v-for="(mood, index) in moods"
          :key="mood.id"
          class="flex flex-col items-center gap-2 w-36"
        >
          <img
            :src="`${r2_public_endpoint}/mood_${index + 1}.png`"
            alt="Mood"
            class="rounded-md"
          />
          <span class="text-xs text-stone-600">{{ mood.name }}</span>
        </div>
      </div>
    </div>

    <div class="mb-8">
      <h4 class="text-lg font-semibold mb-4">Choose your setting</h4>
      <div class="flex flex-wrap gap-4">
        <div
          v-for="(setting, index) in settings"
          :key="setting.id"
          class="flex flex-col items-center gap-2 w-36"
        >
          <img
            :src="`${r2_public_endpoint}/setting_${index + 1}.png`"
            alt="Setting"
            class="rounded-md"
          />
          <span class="text-xs text-stone-600">{{ setting.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { CheckCircle } from "lucide-vue-next";
import ThemeSelector from "@/components/ThemeSelector.vue";
import VisualCustomization from "@/components/VisualCustomization.vue";
import { storyTemplates } from "@/lib/story-templates";
import { artisticStyles, moods, settings } from "@/lib/story-options";

defineProps({
  selectedTheme: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["theme-selected", "visual-styles-updated"]);

const r2_public_endpoint =
  "https://pub-8c690a1a1aeb4b55ab6f9a4f3bcd90d2.r2.dev";

const handleVisualStylesUpdate = (styles) => {
  emit("visual-styles-updated", styles);
};
</script>

<template>
  <div class="flex items-center justify-center h-full bg-slate-900 text-white">
    <div class="text-center max-w-2xl">
      <div class="mb-8">
        <h1 class="text-6xl font-bold mb-4 text-white">mainplayer</h1>
        <p class="text-xl text-slate-300 mb-8">turn your life into a story</p>
      </div>
      <h3 class="text-xl font-medium mb-2 text-white">
        Ready to Create Your Story
      </h3>
      <p class="mb-8 text-slate-300">Choose a theme and describe your story to get started</p>
      
      <!-- Theme Selector in Main Area -->
      <div class="mb-8">
        <h4 class="text-lg font-semibold mb-4 text-white">Choose Your Theme</h4>
        <ThemeSelector
          :selected-theme="selectedTheme"
          @select="$emit('theme-selected', $event)"
        />
        <div
          v-if="selectedTheme"
          class="mt-4 p-3 bg-green-900/30 border border-green-600 rounded-lg inline-block"
        >
          <div class="flex items-center text-green-300">
            <CheckCircle class="w-4 h-4 mr-2" />
            <span class="text-sm font-medium"
              >{{ selectedTheme }} theme selected</span
            >
          </div>
        </div>
      </div>

      <!-- Visual Customization -->
      <div class="mb-8 max-w-3xl mx-auto">
        <VisualCustomization @update:visualStyles="handleVisualStylesUpdate" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { CheckCircle } from "lucide-vue-next";
import ThemeSelector from "@/components/ThemeSelector.vue";
import VisualCustomization from "@/components/VisualCustomization.vue";

defineProps({
  selectedTheme: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(['theme-selected', 'visual-styles-updated']);

const handleVisualStylesUpdate = (styles) => {
  emit('visual-styles-updated', styles);
};
</script>
<template>
  <div class="space-y-6">
    <div class="text-center">
      <h2 class="text-2xl font-bold mb-2 text-foreground">
        {{ story?.title || "Untitled Story" }}
      </h2>
      <p class="text-muted-foreground">{{ story?.theme || "Unknown" }} Style</p>
    </div>

    <div class="flex flex-col gap-6">
      <div
        v-for="(act, index) in (story?.acts || story?.panels || []).filter(
          Boolean
        )"
        :key="act?.id || index"
        class="space-y-3"
      >
        <Card class="overflow-hidden relative">
          <div class="w-full h-64 relative">
            <img
              :src="act?.image_url"
              :alt="`Act ${index + 1}`"
              class="w-full h-64 object-cover"
              @error="handleImageError($event)"
            />
          </div>
          <!-- Text overlay for acts -->
          <div
            v-if="act?.text"
            class="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-3"
          >
            <p class="text-sm font-medium">{{ act?.text }}</p>
          </div>
        </Card>
        <div class="text-center">
          <h4 class="font-medium text-sm text-foreground">
            Act {{ index + 1 }}
          </h4>
          <p class="text-xs text-muted-foreground mt-1">
            {{ act?.scene_description || "No description available" }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="showSaveButton" class="flex justify-center space-x-3">
      <Button
        @click="$emit('save')"
        :disabled="saving"
        class="bg-green-600 hover:bg-green-700"
      >
        <Loader2 v-if="saving" class="mr-2 h-4 w-4 animate-spin" />
        <Save v-else class="mr-2 h-4 w-4" />
        {{ saving ? "Saving..." : "Save Story" }}
      </Button>
    </div>
  </div>
</template>

<script setup>
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-vue-next";

defineProps({
  story: {
    type: Object,
    default: null,
  },
  showSaveButton: {
    type: Boolean,
    default: false,
  },
  saving: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["save"]);

// Handle image loading errors
const handleImageError = (event) => {
  try {
    const target = event.target;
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
</script>

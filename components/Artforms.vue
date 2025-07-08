<template>
  <div class="artforms">
    <h4 class="text-lg font-medium mb-4">Choose your artform</h4>

    <div v-if="isLoading" class="flex items-center justify-center p-8">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"
      ></div>
      <span class="ml-2">Loading artforms...</span>
    </div>

    <div v-else-if="error" class="text-red-500 p-4">
      Failed to load artforms: {{ error }}
    </div>

    <div v-else-if="!data || data.length === 0" class="text-gray-500 p-4">
      No artforms found.
    </div>

    <div v-else class="grid grid-cols-4 2xl:grid-cols-5 gap-8">
      <div
        v-for="artform in data"
        :key="artform.id"
        class="rounded-md hover:bg-secondary cursor-pointer flex flex-col items-center"
        @click="selectArtform(artform)"
      >
        <img
          :src="`${artformImagesEndpoint}/artform_image_${artform.id}`"
          :alt="artform.name"
          class="object-cover rounded-lg"
        />
        <div class="mt-2 p-1">
          <h3 class="text-sm mb-2">
            {{ artform.name }}
          </h3>

          <p class="text-gray-600 text-xs leading-relaxed">
            {{ artform.description }}
          </p>
        </div>
      </div>
    </div>

    <div class="mt-12">
      <div class="flex items-center justify-between gap-2">
        <span class="font-medium"
          >Do you want help in rewriting your story?</span
        >
        <Switch v-model="isHelpNeeded" class="cursor-pointer" />
      </div>
      <p class="text-sm text-gray-500">
        You story will be broken into coherent chunks maintaning the tone and
        style of the original story.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import type { Artform } from "~/types";
const { $supabase } = useNuxtApp();
const isHelpNeeded = ref(false);
const artformImagesEndpoint =
  "https://pub-87b983211aeb4fafb61f7e14a590db3f.r2.dev";
// Fetch artforms
const { data, isLoading, error } = useQuery<Artform[]>({
  queryKey: ["artforms"],
  queryFn: async () => {
    const { data, error } = await $supabase.from("artforms").select("*");
    if (error) {
      throw error;
    }
    return data;
  },
});

// Select artform handler
const selectArtform = (artform: Artform) => {
  // Handle artform selection
  console.log("Selected artform:", artform);
  // You can emit an event or handle the selection based on your needs
  // Example: emit('artform-selected', artform)
};
</script>

<style scoped>
.artforms {
  max-width: 100%;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .min-w-64 {
    min-width: 100%;
  }
}
</style>

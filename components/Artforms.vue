<template>
  <div class="artforms">
    <div v-if="isLoading" class="flex items-center justify-center p-8">
      <div
        class="w-8 h-8 border-b-2 border-gray-900 rounded-full animate-spin"
      ></div>
      <span class="ml-2">Loading artforms...</span>
    </div>

    <div v-else-if="error" class="p-4 text-red-500">
      Failed to load artforms: {{ error }}
    </div>

    <div v-else-if="!data || data.length === 0" class="p-4 text-gray-500">
      No artforms found.
    </div>

    <div v-else class="grid grid-cols-4 gap-8 2xl:grid-cols-5">
      <button
        v-for="artform in data"
        :key="artform.id"
        class="flex flex-col items-center rounded-md cursor-pointer hover:bg-secondary"
        @click="selectArtform(artform)"
        :class="{
          'outline-[1.5px] outline-offset-2 bg-secondary outline-stone-500':
            props.selectedArtform?.id === artform.id,
        }"
      >
        <img
          :src="`${artformImagesEndpoint}/artform_image_${artform.id}`"
          :alt="artform.name"
          class="object-cover rounded-lg"
        />
        <div class="p-1 mt-2">
          <h3 class="mb-2 text-sm">
            {{ artform.name }}
          </h3>

          <p class="text-xs leading-relaxed text-gray-600">
            {{ artform.description }}
          </p>
        </div>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import type { Artform } from "~/types";

const emit = defineEmits<{
  (e: "artform-selected", artform: Artform | null): void;
}>();

const props = defineProps<{
  selectedArtform: Artform | null;
}>();

console.log("selected artform", props.selectedArtform);

const { $supabase } = useNuxtApp();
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
  emit(
    "artform-selected",
    props.selectedArtform && artform.id === props.selectedArtform.id
      ? null
      : artform
  );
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

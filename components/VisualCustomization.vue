<template>
  <div class="space-y-4">
    <div class="mb-6">
      <h4 class="text-lg font-semibold text-foreground mb-2">
        Customize Visuals
      </h4>
    </div>

    <!-- Art Movements -->
    <Collapsible v-model:open="artMovementsOpen">
      <CollapsibleTrigger
        class="flex w-full items-center outline-none justify-between p-3 bg-muted/50 hover:bg-muted rounded-lg transition-colors"
      >
        <span class="font-medium">Art Movements</span>
        <ChevronDown
          :class="artMovementsOpen ? 'rotate-180' : ''"
          class="h-4 w-4 transition-transform"
        />
      </CollapsibleTrigger>
      <CollapsibleContent class="mt-2">
        <div class="flex flex-wrap gap-3 p-2">
          <div
            v-for="movement in artMovements"
            :key="movement.id"
            @click="selectArtMovement(movement)"
            :class="[
              'cursor-pointer rounded-lg border-2 transition-all hover:scale-105',
              selectedArtMovement?.id === movement.id
                ? 'border-primary ring-2 ring-primary/20'
                : 'border-border hover:border-primary/50',
            ]"
          >
            <div
              class="aspect-square bg-muted rounded-t-lg flex items-center justify-center text-4xl"
            >
              {{ movement.emoji }}
            </div>
            <div class="p-2 text-center">
              <div class="font-medium text-sm">{{ movement.name }}</div>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>

    <!-- Art Techniques -->
    <Collapsible v-model:open="artTechniquesOpen">
      <CollapsibleTrigger
        class="flex items-center outline-none justify-between w-full p-3 bg-muted/50 hover:bg-muted rounded-lg transition-colors"
      >
        <span class="font-medium">Art Techniques</span>
        <ChevronDown
          :class="artTechniquesOpen ? 'rotate-180' : ''"
          class="h-4 w-4 transition-transform"
        />
      </CollapsibleTrigger>
      <CollapsibleContent class="mt-2">
        <div class="flex flex-wrap gap-3 p-2">
          <div
            v-for="technique in artTechniques"
            :key="technique.id"
            @click="selectArtTechnique(technique)"
            :class="[
              'cursor-pointer rounded-lg border-2 transition-all hover:scale-105',
              selectedArtTechnique?.id === technique.id
                ? 'border-primary ring-2 ring-primary/20'
                : 'border-border hover:border-primary/50',
            ]"
          >
            <div
              class="aspect-square bg-muted rounded-t-lg flex items-center justify-center text-4xl"
            >
              {{ technique.emoji }}
            </div>
            <div class="p-2 text-center">
              <div class="font-medium text-sm">{{ technique.name }}</div>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>

    <!-- Style Categories -->
    <Collapsible v-model:open="styleCategoriesOpen">
      <CollapsibleTrigger
        class="flex items-center outline-none justify-between w-full p-3 bg-muted/50 hover:bg-muted rounded-lg transition-colors"
      >
        <span class="font-medium">Style Categories</span>
        <ChevronDown
          :class="styleCategoriesOpen ? 'rotate-180' : ''"
          class="h-4 w-4 transition-transform"
        />
      </CollapsibleTrigger>
      <CollapsibleContent class="mt-2">
        <div class="flex flex-wrap gap-3 p-2">
          <div
            v-for="category in styleCategories"
            :key="category.id"
            @click="selectStyleCategory(category)"
            :class="[
              'cursor-pointer rounded-lg border-2 transition-all hover:scale-105',
              selectedStyleCategory?.id === category.id
                ? 'border-primary ring-2 ring-primary/20'
                : 'border-border hover:border-primary/50',
            ]"
          >
            <div
              class="aspect-square bg-muted rounded-t-lg flex items-center justify-center text-4xl"
            >
              {{ category.emoji }}
            </div>
            <div class="p-2 text-center">
              <div class="font-medium text-sm">{{ category.name }}</div>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>

    <!-- Selected Styles Summary -->
    <div v-if="hasSelections" class="mt-6 p-4 bg-muted/30 rounded-lg">
      <h5 class="font-medium mb-2">Selected Styles:</h5>
      <div class="flex flex-wrap gap-2">
        <span
          v-if="selectedArtMovement"
          class="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
        >
          {{ selectedArtMovement.name }}
        </span>
        <span
          v-if="selectedArtTechnique"
          class="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
        >
          {{ selectedArtTechnique.name }}
        </span>
        <span
          v-if="selectedStyleCategory"
          class="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
        >
          {{ selectedStyleCategory.name }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { ChevronDown } from "lucide-vue-next";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const artMovementsOpen = ref(true);
const artTechniquesOpen = ref(true);
const styleCategoriesOpen = ref(true);

const selectedArtMovement = ref(null);
const selectedArtTechnique = ref(null);
const selectedStyleCategory = ref(null);

const emit = defineEmits(["update:visualStyles"]);

// Art Movements data
const artMovements = [
  { id: "impressionist", name: "Impressionist", emoji: "🌅" },
  { id: "renaissance", name: "Renaissance", emoji: "🏛️" },
  { id: "pop-art", name: "Pop Art", emoji: "🎨" },
  { id: "cubist", name: "Cubist", emoji: "🔷" },
  { id: "surrealist", name: "Surrealist", emoji: "🌀" },
  { id: "minimalist", name: "Minimalist", emoji: "⚫" },
  { id: "bauhaus", name: "Bauhaus", emoji: "📐" },
  { id: "art-nouveau", name: "Art Nouveau", emoji: "🌿" },
  { id: "abstract-expressionist", name: "Abstract Expressionist", emoji: "🌈" },
];

// Art Techniques data
const artTechniques = [
  { id: "pencil-drawing", name: "Pencil Drawing", emoji: "✏️" },
  { id: "charcoal-drawing", name: "Charcoal Drawing", emoji: "⚫" },
  { id: "pastel-painting", name: "Pastel Painting", emoji: "🖍️" },
  { id: "watercolor", name: "Watercolor", emoji: "💧" },
  { id: "oil-painting", name: "Oil Painting", emoji: "🎨" },
  { id: "digital-art", name: "Digital Art", emoji: "💻" },
  { id: "ink-wash", name: "Ink Wash (Sumi-e)", emoji: "🖋️" },
  { id: "collage", name: "Collage/Mixed Media", emoji: "📰" },
  { id: "linocut", name: "Linocut/Woodblock", emoji: "🪵" },
];

// Style Categories data
const styleCategories = [
  { id: "photorealistic", name: "Photorealistic", emoji: "📸" },
  { id: "cartoon", name: "Cartoon/Animated", emoji: "🎪" },
  { id: "vintage", name: "Vintage/Retro", emoji: "📻" },
  { id: "noir", name: "Noir/Dramatic", emoji: "🌙" },
  { id: "fantasy", name: "Fantasy/Concept Art", emoji: "🐉" },
  { id: "childrens-book", name: "Children's Book", emoji: "📚" },
  { id: "art-deco", name: "Art Deco", emoji: "🏢" },
];

const hasSelections = computed(() => {
  return (
    selectedArtMovement.value ||
    selectedArtTechnique.value ||
    selectedStyleCategory.value
  );
});

const selectArtMovement = (movement) => {
  selectedArtMovement.value =
    selectedArtMovement.value?.id === movement.id ? null : movement;
};

const selectArtTechnique = (technique) => {
  selectedArtTechnique.value =
    selectedArtTechnique.value?.id === technique.id ? null : technique;
};

const selectStyleCategory = (category) => {
  selectedStyleCategory.value =
    selectedStyleCategory.value?.id === category.id ? null : category;
};

// Watch for changes and emit to parent
watch(
  [selectedArtMovement, selectedArtTechnique, selectedStyleCategory],
  () => {
    const styles = {
      artMovement: selectedArtMovement.value,
      artTechnique: selectedArtTechnique.value,
      styleCategory: selectedStyleCategory.value,
    };
    emit("update:visualStyles", styles);
  },
  { deep: true }
);
</script>

<template>
  <div class="space-y-4">
    <h3 class="text-lg font-semibold">Choose Your Story Theme</h3>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <UCard
        v-for="theme in themes"
        :key="theme.id"
        :class="[
          'cursor-pointer transition-all hover:scale-105',
          selectedTheme === theme.id ? 'ring-2 ring-primary' : ''
        ]"
        @click="$emit('select', theme.id)"
      >
        <div class="text-center space-y-2">
          <div class="text-3xl">{{ theme.icon }}</div>
          <h4 class="font-medium">{{ theme.name }}</h4>
          <p class="text-sm text-gray-600">{{ theme.description }}</p>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  selectedTheme: String
})

defineEmits(['select'])

const themes = [
  {
    id: 'anime',
    name: 'Anime Style',
    icon: '🎌',
    description: 'Japanese animation inspired visuals with expressive characters'
  },
  {
    id: 'cinematic',
    name: 'Cinematic',
    icon: '🎬',
    description: 'Movie-like scenes with dramatic lighting and composition'
  },
  {
    id: 'abstract',
    name: 'Abstract Art',
    icon: '🎨',
    description: 'Artistic interpretation with colors and shapes representing emotions'
  }
]
</script>
<template>
  <div class="space-y-6">
    <ThemeSelector 
      :selected-theme="selectedTheme" 
      @select="selectedTheme = $event" 
    />
    
    <div class="space-y-4">
      <h3 class="text-lg font-semibold">Tell Your Story</h3>
      <UTextarea
        v-model="userInput"
        placeholder="Describe what you're feeling or what's happening in your life right now. The more detail you provide, the better your story will be..."
        :rows="6"
        size="lg"
      />
    </div>

    <UButton
      :disabled="!canGenerate"
      :loading="loading"
      size="lg"
      block
      @click="generateStory"
    >
      Generate My Story
    </UButton>
  </div>
</template>

<script setup>
const selectedTheme = ref('')
const userInput = ref('')
const loading = ref(false)

const emit = defineEmits(['generate'])

const canGenerate = computed(() => {
  return selectedTheme.value && userInput.value.trim().length > 10
})

const generateStory = async () => {
  if (!canGenerate.value) return
  
  loading.value = true
  
  try {
    await emit('generate', {
      theme: selectedTheme.value,
      input: userInput.value.trim()
    })
  } finally {
    loading.value = false
  }
}
</script>
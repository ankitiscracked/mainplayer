<template>
  <div class="space-y-6">
    <div class="text-center">
      <h2 class="text-2xl font-bold mb-2">{{ story.title }}</h2>
      <p class="text-gray-600">{{ story.theme }} Style</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div
        v-for="(panel, index) in story.panels"
        :key="index"
        class="space-y-3"
      >
        <UCard class="overflow-hidden">
          <img
            :src="panel.imageData || panel.imageUrl"
            :alt="`Panel ${index + 1}`"
            class="w-full h-64 object-cover"
          />
        </UCard>
        <div class="text-center">
          <h4 class="font-medium text-sm text-gray-700">
            {{ ['Beginning', 'Middle', 'Resolution'][index] }}
          </h4>
          <p class="text-xs text-gray-500 mt-1">{{ panel.description }}</p>
        </div>
      </div>
    </div>

    <div class="flex justify-center space-x-4">
      <UButton variant="outline" @click="$emit('new-story')">
        Create New Story
      </UButton>
      <UButton @click="saveStory" :loading="saving">
        Save Story
      </UButton>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  story: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['new-story'])

const saving = ref(false)

const saveStory = async () => {
  saving.value = true
  try {
    // TODO: Implement save to Supabase
    console.log('Saving story:', props.story)
    // Show success toast
  } catch (error) {
    console.error('Error saving story:', error)
    // Show error toast
  } finally {
    saving.value = false
  }
}
</script>
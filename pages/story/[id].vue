<template>
  <div class="flex flex-col h-screen">
    <!-- Header -->
    <div class="bg-card border-b border-border p-6">
      <div class="flex justify-between items-center">
        <div class="flex items-center space-x-4">
          <Button variant="ghost" @click="navigateTo('/stories')">
            <ArrowLeft class="mr-2 h-4 w-4" />
            Back to Stories
          </Button>
          <div v-if="!loading && story">
            <h1 class="text-2xl font-bold text-foreground">{{ story.title }}</h1>
            <p class="text-muted-foreground">{{ story.theme }} theme</p>
          </div>
        </div>
        <div v-if="!loading && story" class="flex items-center space-x-2">
          <div 
            :class="[
              'w-2 h-2 rounded-full',
              getStatusColor(story.status)
            ]"
          />
          <span class="text-sm text-muted-foreground">{{ getStatusText(story.status) }}</span>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 p-6 overflow-y-auto">
      <div v-if="loading" class="flex justify-center items-center h-64">
        <Loader2 class="h-8 w-8 animate-spin" />
      </div>
      
      <div v-else-if="error" class="text-center py-16">
        <div class="text-6xl mb-4">😞</div>
        <h3 class="text-xl font-medium mb-2 text-foreground">Story not found</h3>
        <p class="text-muted-foreground mb-6">{{ error }}</p>
        <Button @click="navigateTo('/stories')">
          Back to Stories
        </Button>
      </div>
      
      <div v-else-if="story" class="max-w-4xl mx-auto">
        <StoryDisplay 
          :story="storyWithActs" 
          :show-save-button="false"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Loader2 } from 'lucide-vue-next'
import StoryDisplay from '@/components/StoryDisplay.vue'

const route = useRoute()
const { getStoryWithActs } = useStories()

const story = ref(null)
const acts = ref([])
const loading = ref(true)
const error = ref(null)

const storyWithActs = computed(() => {
  if (!story.value) return null
  
  return {
    ...story.value,
    acts: acts.value
  }
})

const loadStory = async () => {
  loading.value = true
  error.value = null
  
  try {
    const storyId = route.params.id
    const result = await getStoryWithActs(storyId)
    
    if (!result) {
      error.value = 'Story not found'
      return
    }
    
    story.value = result.story
    acts.value = result.acts || []
    
    // If no acts but has legacy story_data, try to use it
    if (acts.value.length === 0 && story.value.story_data?.acts) {
      acts.value = story.value.story_data.acts.map((act, index) => ({
        act_number: index + 1,
        text: act.text || '',
        scene_description: act.sceneDescription || '',
        image_data: act.imageData || '',
        image_url: act.imageUrl || ''
      }))
    }
    
  } catch (err) {
    console.error('Error loading story:', err)
    error.value = 'Failed to load story'
  } finally {
    loading.value = false
  }
}

const getStatusColor = (status) => {
  switch (status) {
    case 'completed': return 'bg-green-500'
    case 'generating': return 'bg-blue-500'
    case 'failed': return 'bg-red-500'
    default: return 'bg-gray-400'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'completed': return 'Completed'
    case 'generating': return 'Generating...'
    case 'failed': return 'Failed'
    default: return 'Draft'
  }
}

onMounted(loadStory)

useHead(() => ({
  title: story.value ? `${story.value.title} - Story Canvas` : 'Story - Story Canvas',
}))
</script>
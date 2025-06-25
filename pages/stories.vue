<template>
  <div class="flex flex-col h-screen">
    <!-- Header -->
    <div class="bg-card border-b border-border p-6">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-foreground">All Stories</h1>
          <p class="text-muted-foreground">View and manage your stories</p>
        </div>
        <Button variant="outline" @click="navigateTo('/')">
          <Plus class="mr-2 h-4 w-4" />
          New Story
        </Button>
      </div>
    </div>

    <!-- Drafts List -->
    <div class="flex-1 p-6 overflow-y-auto">
      <div v-if="loading" class="flex justify-center items-center h-64">
        <Loader2 class="h-8 w-8 animate-spin" />
      </div>
      
      <div v-else-if="stories.length === 0" class="text-center py-16">
        <div class="text-6xl mb-4">📚</div>
        <h3 class="text-xl font-medium mb-2 text-foreground">No stories yet</h3>
        <p class="text-muted-foreground mb-6">Start creating your first story to see it here</p>
        <Button @click="navigateTo('/')">
          Create Your First Story
        </Button>
      </div>
      
      <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card 
          v-for="story in stories" 
          :key="story.id"
          class="cursor-pointer hover:shadow-md transition-shadow duration-200"
          @click="openStory(story)"
        >
          <div class="p-4">
            <div class="flex justify-between items-start mb-3">
              <div class="flex-1">
                <h3 class="font-semibold text-foreground mb-1 line-clamp-2">
                  {{ story.title }}
                </h3>
                <p class="text-sm text-muted-foreground">
                  {{ story.theme }} theme
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                class="text-red-500 hover:text-red-700 -mr-2"
                @click.stop="deleteStory(story)"
              >
                <Trash2 class="h-4 w-4" />
              </Button>
            </div>
            
            <p class="text-sm text-muted-foreground mb-4 line-clamp-3">
              {{ story.user_input }}
            </p>
            
            <div class="flex justify-between items-center text-xs text-muted-foreground">
              <span>{{ formatDate(story.updated_at || story.created_at) }}</span>
              <div class="flex items-center">
                <div 
                  :class="[
                    'w-2 h-2 rounded-full mr-2',
                    getStatusColor(story.status)
                  ]"
                />
                {{ getStatusText(story.status) }}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Plus, Loader2, Trash2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  middleware: 'auth'
})

const { getAllStories, deleteStory: deleteStoryFromDb } = useStories()

const stories = ref([])
const loading = ref(true)

const loadStories = async () => {
  loading.value = true
  try {
    stories.value = await getAllStories()
  } catch (error) {
    console.error('Error loading stories:', error)
    toast.error('Failed to load stories')
  } finally {
    loading.value = false
  }
}

const openStory = (story) => {
  // Always navigate to the story page for viewing/editing
  navigateTo(`/story/${story.id}`)
}

const deleteStory = async (story) => {
  if (!confirm('Are you sure you want to delete this story?')) return
  
  try {
    await deleteStoryFromDb(story.id)
    stories.value = stories.value.filter(s => s.id !== story.id)
    toast.success('Story deleted successfully')
  } catch (error) {
    console.error('Error deleting story:', error)
    toast.error('Failed to delete story')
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

const formatDate = (date) => {
  if (!date) return 'Unknown'
  const now = new Date()
  const diffMs = now - new Date(date)
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)
  
  if (diffHours < 1) return 'Just now'
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays < 7) return `${diffDays} days ago`
  return new Date(date).toLocaleDateString()
}

onMounted(loadStories)

useHead({
  title: "Stories - Story Canvas",
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
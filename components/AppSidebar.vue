<template>
  <Sidebar>
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton @click="navigateTo('/')" size="lg">
            <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <div class="text-lg">🎨</div>
            </div>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-semibold">Story Canvas</span>
              <span class="truncate text-xs">Create Visual Stories</span>
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Navigation</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton @click="navigateTo('/')">
              <Home class="size-4" />
              <span>Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton @click="navigateTo('/stories')">
              <FileText class="size-4" />
              <span>Stories</span>
              <SidebarMenuBadge v-if="storyCount > 0">{{ storyCount }}</SidebarMenuBadge>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Home, FileText } from 'lucide-vue-next'

const { getAllStories } = useStories()
const storyCount = ref(0)

const updateStoryCount = async () => {
  const stories = await getAllStories()
  storyCount.value = stories.length
}

onMounted(updateStoryCount)

// Watch for story changes
const refreshStories = () => {
  updateStoryCount()
}

// Expose refresh method for other components
defineExpose({ refreshStories })
</script>
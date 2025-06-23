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
            <SidebarMenuButton @click="navigateTo('/drafts')">
              <FileText class="size-4" />
              <span>Drafts</span>
              <SidebarMenuBadge v-if="draftCount > 0">{{ draftCount }}</SidebarMenuBadge>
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

const { getDrafts } = useWorkflows()
const draftCount = ref(0)

const updateDraftCount = async () => {
  const drafts = await getDrafts()
  draftCount.value = drafts.length
}

onMounted(updateDraftCount)

// Watch for draft changes
const refreshDrafts = () => {
  updateDraftCount()
}

// Expose refresh method for other components
defineExpose({ refreshDrafts })
</script>
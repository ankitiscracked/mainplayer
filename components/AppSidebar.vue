<template>
  <Sidebar variant="floating">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            @click="navigateTo('/')"
            size="lg"
            class="cursor-pointer"
          >
            <LogoAndTitle />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton @click="navigateTo('/')" class="cursor-pointer">
              <Home class="size-4" />
              <span>Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              @click="navigateTo('/stories')"
              class="cursor-pointer"
            >
              <FileText class="size-4" />
              <span>Stories</span>
              <SidebarMenuBadge v-if="storyCount > 0">{{
                storyCount
              }}</SidebarMenuBadge>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              @click="navigateTo('/settings')"
              class="cursor-pointer"
            >
              <Settings class="size-4" />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            @click="handleSignOut"
            class="cursor-pointer text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <LogOut class="size-4" />
            <span>Sign Out</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  </Sidebar>
</template>

<script setup>
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useQuery } from "@tanstack/vue-query";
import { FileText, Home, LogOut, Settings } from "lucide-vue-next";
import { computed } from "vue";
import { toast } from "vue-sonner";

const { getAllStories } = useStories();
const { signOut, user } = useAuth();

const { data: stories } = useQuery({
  queryKey: ["stories"],
  queryFn: getAllStories,
  enabled: computed(() => !!user.value),
});

const storyCount = computed(() => stories.value?.length || 0);

const handleSignOut = async () => {
  try {
    await signOut();
    toast.success("Signed out successfully");
  } catch (error) {
    console.error("Sign out error:", error);
    toast.error("Sign out failed", {
      description: "Please try again.",
    });
  }
};

// Expose refresh method for other components
const refreshStories = () => {
  // Vue Query will handle refetching when needed
};

// Expose refresh method for other components
defineExpose({ refreshStories });
</script>

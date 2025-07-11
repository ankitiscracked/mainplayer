<template>
  <div class="xl:w-[80%] mx-auto">
    <!-- Header Controls -->
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <Button
          class="cursor-pointer"
          variant="ghost"
          @click="navigateTo(`/stories/${storyId}`)"
        >
          <ArrowLeft class="w-8 h-8" />
        </Button>
        <div v-if="!loading">
          <h1 class="text-xl font-bold text-stone-700">
            Edit: {{ story?.title }}
          </h1>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <Button
          @click="saveChanges"
          variant="default"
          size="sm"
          class="cursor-pointer"
        >
          Save Changes
        </Button>
        <Button
          @click="navigateTo(`/stories/${storyId}`)"
          variant="outline"
          size="sm"
          class="cursor-pointer"
        >
          Cancel
        </Button>
      </div>
    </div>

    <Separator class="my-4" />

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center h-96">
      <div class="text-center text-muted-foreground">
        <Loader2 class="w-8 h-8 mx-auto mb-4 animate-spin" />
        <p>Loading story...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="flex items-center justify-center h-96">
      <div class="text-center text-muted-foreground">
        <div class="mb-4 text-4xl">⚠️</div>
        <p>Story not found or failed to load.</p>
        <Button variant="outline" @click="navigateTo('/stories')" class="mt-4">
          Back to Stories
        </Button>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else-if="story" class="space-y-6">
      <!-- Tabs -->
      <Tabs v-model="activeTab" class="w-full">
        <TabsList class="grid w-full grid-cols-2">
          <TabsTrigger value="edit-story">Edit Story</TabsTrigger>
          <TabsTrigger value="edit-acts">Edit Acts</TabsTrigger>
        </TabsList>

        <!-- Edit Story Tab -->
        <TabsContent value="edit-story" class="space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[600px]">
            <!-- Left Panel - Acts Images -->
            <div class="lg:col-span-2">
              <div class="h-full p-6 rounded-lg bg-muted/50">
                <h3 class="mb-4 text-lg font-semibold">Story Preview</h3>
                <div
                  v-if="story.acts && story.acts.length > 0"
                  class="space-y-4"
                >
                  <div
                    v-for="(act, index) in story.acts"
                    :key="index"
                    class="p-4 border rounded-lg bg-background/50"
                  >
                    <div class="flex items-start space-x-4">
                      <div
                        class="flex items-center justify-center flex-shrink-0 w-24 h-24 bg-gray-200 rounded-lg"
                      >
                        <img
                          v-if="act.imageUrl"
                          :src="act.imageUrl"
                          :alt="`Act ${index + 1}`"
                          class="object-cover w-full h-full rounded-lg"
                        />
                        <div v-else class="text-xs text-center text-gray-500">
                          No Image
                        </div>
                      </div>
                      <div class="flex-1">
                        <h4 class="text-sm font-medium">Act {{ index + 1 }}</h4>
                        <p
                          class="mt-1 text-xs text-muted-foreground line-clamp-3"
                        >
                          {{ act.text }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else class="py-8 text-center text-muted-foreground">
                  <p>No acts available</p>
                </div>
              </div>
            </div>

            <!-- Right Panel - Actions (Empty for now) -->
            <div class="lg:col-span-1">
              <div class="h-full p-6 border rounded-lg bg-background">
                <h3 class="mb-4 text-lg font-semibold">Story Actions</h3>
                <div class="py-8 text-center text-muted-foreground">
                  <p>Actions panel - coming soon</p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <!-- Edit Acts Tab -->
        <TabsContent value="edit-acts" class="space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[600px]">
            <!-- Left Panel - Acts Images -->
            <div class="lg:col-span-2">
              <div class="h-full p-6 rounded-lg bg-muted/50">
                <h3 class="mb-4 text-lg font-semibold">Acts Overview</h3>
                <div
                  v-if="story.acts && story.acts.length > 0"
                  class="space-y-4"
                >
                  <div
                    v-for="(act, index) in story.acts"
                    :key="index"
                    class="p-4 border rounded-lg bg-background/50"
                  >
                    <div class="flex items-start space-x-4">
                      <div
                        class="flex items-center justify-center flex-shrink-0 w-32 h-32 bg-gray-200 rounded-lg"
                      >
                        <img
                          v-if="act.imageUrl"
                          :src="act.imageUrl"
                          :alt="`Act ${index + 1}`"
                          class="object-cover w-full h-full rounded-lg"
                        />
                        <div v-else class="text-xs text-center text-gray-500">
                          No Image
                        </div>
                      </div>
                      <div class="flex-1">
                        <h4 class="font-medium">Act {{ index + 1 }}</h4>
                        <p
                          class="mt-2 text-sm text-muted-foreground line-clamp-4"
                        >
                          {{ act.text }}
                        </p>
                        <p
                          class="mt-2 text-xs text-muted-foreground line-clamp-2"
                        >
                          <strong>Scene:</strong> {{ act.sceneDescription }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else class="py-8 text-center text-muted-foreground">
                  <p>No acts available</p>
                </div>
              </div>
            </div>

            <!-- Right Panel - Actions (Empty for now) -->
            <div class="lg:col-span-1">
              <div class="h-full p-6 border rounded-lg bg-background">
                <h3 class="mb-4 text-lg font-semibold">Act Actions</h3>
                <div class="py-8 text-center text-muted-foreground">
                  <p>Actions panel - coming soon</p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Loader2 } from "lucide-vue-next";
import { toast } from "vue-sonner";

const route = useRoute();
const { getStoryWithActs } = useStories();
const { user } = useAuth();

const storyId = computed(() => route.params.id as string);
const activeTab = ref("edit-story");

const {
  data: story,
  isLoading: loading,
  error,
} = useQuery({
  queryKey: ["story", storyId],
  queryFn: async () => {
    const result = await getStoryWithActs(storyId.value);

    if (!result) {
      throw new Error("Story not found");
    }

    return result;
  },
  enabled: () => !!user.value,
});

const saveChanges = async () => {
  // TODO: Implement save functionality
  toast.success("Changes saved successfully!");
};

useHead(() => ({
  title: story.value
    ? `Edit: ${story.value.title} - Story Canvas`
    : "Edit Story - Story Canvas",
}));
</script>

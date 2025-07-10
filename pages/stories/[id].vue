<template>
  <div class="xl:w-[80%] mx-auto">
    <!-- Header Controls -->
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <Button
          class="cursor-pointer"
          variant="ghost"
          @click="navigateTo('/stories')"
        >
          <ArrowLeft class="w-8 h-8" />
        </Button>
        <div v-if="!loading">
          <h1 class="text-xl font-bold text-stone-700">
            {{ story?.title }}
          </h1>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <Button
          v-if="appMode === 'viewing'"
          @click="startEditing"
          variant="outline"
          size="sm"
          class="cursor-pointer"
        >
          Edit
        </Button>
        <Button
          v-if="
            appMode === 'viewing' &&
            story?.status === 'completed' &&
            !story?.is_published
          "
          @click="publishStory"
          variant="default"
          :disabled="publishingStory"
          size="sm"
          class="cursor-pointer"
        >
          Publish
        </Button>
        <Button
          v-if="
            appMode === 'viewing' &&
            story?.status === 'completed' &&
            story?.is_published
          "
          @click="unpublishStory"
          variant="outline"
          :disabled="publishingStory"
          size="sm"
          class="cursor-pointer"
        >
          Unpublish
        </Button>
        <Button
          v-if="appMode === 'viewing' && story?.is_published"
          @click="openPublishedStory"
          variant="ghost"
          size="sm"
          class="cursor-pointer"
        >
          <ExternalLink class="w-4 h-4" />
        </Button>
        <Button
          v-if="appMode === 'editing'"
          @click="saveEdits"
          variant="default"
          size="sm"
          class="cursor-pointer"
        >
          Save Changes
        </Button>
        <Button
          v-if="appMode === 'editing'"
          @click="cancelEditing"
          variant="outline"
          size="sm"
          class="cursor-pointer"
        >
          Cancel
        </Button>
      </div>
    </div>

    <Separator class="my-4" />
    <!-- Main Content Area -->
    <div>
      <!-- Story Display Area -->
      <div
        :class="`flex-1 overflow-y-auto ${
          appMode === 'editing' ? 'pr-0 pb-6' : 'pb-6'
        }`"
      >
        <!-- Loading State -->
        <div v-if="loading" class="flex items-center justify-center h-full">
          <div class="text-center text-muted-foreground">
            <Loader2 class="w-8 h-8 mx-auto mb-4 animate-spin" />
            <p>Loading story...</p>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="flex items-center justify-center h-full">
          <div class="text-center text-muted-foreground">
            <div class="mb-4 text-4xl">⚠️</div>
            <p>Story not found or failed to load.</p>
            <Button variant="outline" @click="navigateTo('/')" class="mt-4">
              Back to Home
            </Button>
          </div>
        </div>

        <!-- Story Content -->
        <div v-if="story">
          <!-- Story Display -->
          <StoryDisplay :story="currentStory || story" />
        </div>
      </div>

      <!-- Edit Panel (Right Side) -->
      <EditPanel
        v-if="appMode === 'editing'"
        :acts="getEditingActs()"
        :regenerating-act="regeneratingAct"
        @regenerate-act="regenerateAct"
        @delete-act="deleteAct"
        @update-act-field="updateActField"
        @add-new-act="addNewAct"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, ExternalLink } from "lucide-vue-next";
import StoryDisplay from "@/components/StoryDisplay.vue";
import EditPanel from "@/components/EditPanel.vue";
import { toast } from "vue-sonner";
import { nanoid } from "nanoid";
import type { StoryAct, StoryWithActs } from "~/types";
definePageMeta({
  middleware: "auth",
});

const route = useRoute();
const { getStoryWithActs, saveStoryActs } = useStories();
const { user } = useAuth();
const { $supabase } = useNuxtApp();
const queryClient = useQueryClient();

const storyId = computed(() => route.params.id as string);

// Edit functionality state
const appMode = ref<"viewing" | "editing">("viewing");
const currentStory = ref<StoryWithActs | null>(null);
const editingStory = ref<StoryWithActs | null>(null);
const regeneratingAct = ref(-1);
const publishingStory = ref(false);

const {
  data: story,
  isLoading: loading,
  error,
} = useQuery({
  queryKey: ["story", storyId],
  queryFn: async () => {
    console.log("Fetching story with ID:", storyId.value);
    const result = await getStoryWithActs(storyId.value);
    console.log("Story result:", result);

    if (!result) {
      throw new Error("Story not found");
    }

    return result;
  },
  enabled: () => !!user.value,
});

const startEditing = () => {
  if (!story.value) {
    console.warn("Cannot start editing: no story data");
    return;
  }

  try {
    editingStory.value = JSON.parse(JSON.stringify(story.value));
    currentStory.value = JSON.parse(JSON.stringify(story.value));
    appMode.value = "editing";
  } catch (error) {
    console.error("Error starting edit mode:", error);
    toast.error("Failed to enter edit mode");
  }
};

const cancelEditing = () => {
  editingStory.value = null;
  currentStory.value = null;
  appMode.value = "viewing";
};

const saveEdits = async () => {
  if (!editingStory.value || !storyId.value) return;

  try {
    const updatedStory = JSON.parse(JSON.stringify(story.value));

    // Ensure acts is an array
    if (!Array.isArray(updatedStory.acts)) {
      updatedStory.acts = [];
    }

    currentStory.value = updatedStory;
    appMode.value = "viewing";
    editingStory.value = null;

    // Update story using normalized schema
    if (updatedStory.acts && Array.isArray(updatedStory.acts)) {
      const normalizedActs = updatedStory.acts.map((act, index) => ({
        act_number: index + 1,
        text: act.text || "",
        scene_description: act.sceneDescription || "",
        image_data: act.imageData || "",
        image_url: act.imageUrl || "",
      }));

      await saveStoryActs(storyId.value, normalizedActs);
    }

    toast.success("Story Updated!", {
      description: "Your changes have been applied.",
    });
  } catch (error) {
    console.error("Error saving edits:", error);
    toast.error("Failed to save changes");
  }
};

const getEditingActs = (): StoryAct[] => {
  try {
    if (!editingStory.value) return [];
    const acts = editingStory.value.acts;
    return Array.isArray(acts) ? acts : [];
  } catch (error) {
    console.warn("Error in getEditingActs:", error);
    return [];
  }
};

const updateActField = (index: number, field: string, value: string) => {
  try {
    if (!editingStory.value) return;

    const acts = getEditingActs() || [];
    if (!Array.isArray(acts) || !acts[index]) return;

    if (
      editingStory.value.acts &&
      Array.isArray(editingStory.value.acts) &&
      editingStory.value.acts[index]
    ) {
      editingStory.value.acts[index][field] = value;
    }
  } catch (error) {
    console.warn("Error updating act field:", error);
  }
};

const addNewAct = () => {
  if (!editingStory.value) return;

  const acts = getEditingActs() || [];
  const newActNumber = acts.length + 1;

  const newAct = {
    id: `act-${newActNumber}`,
    actNumber: newActNumber,
    text: "New act text...",
    sceneDescription: "New expanded story segment...",
    imageUrl: "",
    imageData: "",
  };

  if (editingStory.value.acts) {
    editingStory.value.acts.push(newAct);
  }
};

const deleteAct = (index: number) => {
  if (!editingStory.value) return;

  const acts = getEditingActs() || [];
  if (!Array.isArray(acts) || acts.length <= 1) return;

  if (editingStory.value.acts && Array.isArray(editingStory.value.acts)) {
    editingStory.value.acts.splice(index, 1);
    // Renumber remaining acts
    editingStory.value.acts.forEach((act, i) => {
      if (act) {
        act.actNumber = i + 1;
        act.id = `act-${i + 1}`;
      }
    });
  }
};

const regenerateAct = async (index: number) => {
  if (!editingStory.value || regeneratingAct.value !== -1) return;

  const acts = getEditingActs() || [];
  if (!Array.isArray(acts) || acts.length === 0) return;

  const act = acts[index];
  if (!act) return;

  regeneratingAct.value = index;

  try {
    const response = await $fetch("/api/regenerate-act", {
      method: "POST",
      body: {
        actId: act.id,
        act: {
          actNumber: act.actNumber || index + 1,
          text: act.text || "",
          sceneDescription: act.sceneDescription || "",
        },
        theme: story.value?.theme || "",
        storyContext: story.value?.user_input || "",
        storyId: storyId.value,
        actIndex: index,
        model: "gemini",
      },
    });

    if (response.success && response.imageData) {
      if (
        editingStory.value.acts &&
        Array.isArray(editingStory.value.acts) &&
        editingStory.value.acts[index]
      ) {
        editingStory.value.acts[index].imageData = response.imageData;
        if (response.imageUrl) {
          editingStory.value.acts[index].imageUrl = response.imageUrl;
        }
      }

      toast.success("Act Regenerated!", {
        description: `Act ${index + 1} has been regenerated with a new image.`,
      });
    }
  } catch (error) {
    console.error("Regeneration failed:", error);
    toast.error("Regeneration Failed", {
      description: "Please try again.",
    });
  } finally {
    regeneratingAct.value = -1;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case "completed":
      return "bg-green-500";
    case "generating":
      return "bg-blue-500";
    case "failed":
      return "bg-red-500";
    default:
      return "bg-gray-400";
  }
};

const getStatusText = (status) => {
  switch (status) {
    case "completed":
      return "Completed";
    case "generating":
      return "Generating...";
    case "failed":
      return "Failed";
    default:
      return "Draft";
  }
};

const publishStory = async () => {
  if (!story.value || publishingStory.value) return;

  publishingStory.value = true;

  try {
    const publicId = nanoid(12);

    const { data, error } = await $supabase
      .from("stories")
      .update({
        is_published: true,
        public_id: publicId,
      })
      .eq("id", storyId.value)
      .select()
      .single();

    if (error) {
      throw error;
    }

    if (story.value) {
      story.value.is_published = true;
      story.value.public_id = publicId;
    }

    // Invalidate and refetch the story query
    await queryClient.invalidateQueries({ queryKey: ["story", storyId.value] });

    toast.success("Story Published!", {
      description: `Your story is now public. Share the link: ${window.location.origin}/published/${publicId}`,
    });
  } catch (error) {
    console.error("Error publishing story:", error);
    toast.error("Failed to publish story");
  } finally {
    publishingStory.value = false;
  }
};

const unpublishStory = async () => {
  if (!story.value || publishingStory.value) return;

  publishingStory.value = true;

  try {
    const { data, error } = await $supabase
      .from("stories")
      .update({
        is_published: false,
        public_id: null,
      })
      .eq("id", storyId.value)
      .select()
      .single();

    if (error) {
      throw error;
    }

    if (story.value) {
      story.value.is_published = false;
      story.value.public_id = null;
    }

    // Invalidate and refetch the story query
    await queryClient.invalidateQueries({ queryKey: ["story", storyId.value] });

    toast.success("Story Unpublished!", {
      description: "Your story is no longer public.",
    });
  } catch (error) {
    console.error("Error unpublishing story:", error);
    toast.error("Failed to unpublish story");
  } finally {
    publishingStory.value = false;
  }
};

const openPublishedStory = () => {
  if (!story.value?.public_id) return;

  const publishedUrl = `${window.location.origin}/published/${story.value.public_id}`;
  window.open(publishedUrl, "_blank");
};

useHead(() => ({
  title: story.value
    ? `${story.value.title} - Story Canvas`
    : "Story - Story Canvas",
}));
</script>

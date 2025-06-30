<template>
  <div class="flex flex-col h-screen">
    <!-- Header Controls -->
    <div v-if="currentStory" class="bg-card border-b border-border p-4">
      <div class="flex justify-between items-center">
        <div class="flex space-x-2">
          <Button
            v-if="appMode === 'viewing'"
            @click="editStory"
            variant="outline"
          >
            Edit Story
          </Button>
        </div>
        <Button variant="outline" @click="resetStory"> New Story </Button>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="flex flex-1 xl:w-[70%] mx-auto">
      <!-- Story Display Area -->
      <div class="flex-1 p-6 overflow-y-auto pb-40">
        <!-- Input Mode -->
        <InputMode
          v-if="!currentStory"
          @selection-changed="handleSelectionChange"
        />

        <!-- Story Display -->
        <StoryDisplay v-else-if="currentStory" :story="currentStory" />
      </div>

      <!-- Bottom Input Area -->
      <div
        class="fixed bottom-4 bg-transparent left-[var(--sidebar-width)] w-[calc(100vw-var(--sidebar-width))]"
      >
        <div
          class="xl:w-[70%] bg-white shadow-xs mx-auto border border-stone-200 rounded-md p-2"
        >
          <div class="flex-1 relative">
            <Textarea
              v-model="userInput"
              placeholder="Describe what you're feeling or what's happening in your life right now..."
              class="border-none shadow-none resize-none focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            <div
              v-if="userInput && userInput.length > 0"
              class="absolute bottom-2 right-2 text-xs text-muted-foreground"
            >
              {{ (userInput || "").length }} characters
            </div>
          </div>
          <div class="flex justify-between items-center gap-4">
            <Select v-model="selectedMode">
              <SelectTrigger class="p-2 border-none hover:bg-stone-100 text-xs">
                <SelectValue placeholder="Mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="comic" class="text-xs"
                  >Comic Mode</SelectItem
                >
                <SelectItem value="video" class="text-xs"
                  >Video Mode</SelectItem
                >
              </SelectContent>
            </Select>
            <div class="flex items-center gap-4">
              <Button
                :disabled="!canGenerate || loading"
                @click="generateStory"
                variant="outline"
                size="icon"
                class="flex items-center rounded-lg cursor-pointer"
              >
                <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
                <SendHorizonal v-else />
              </Button>
            </div>
          </div>
        </div>
        <div
          v-if="!hasValidSelection && userInput && userInput.length > 0"
          class="mt-2 text-sm text-orange-600 flex items-center"
        >
          <AlertTriangle class="w-4 h-4 mr-1" />
          Please select a story template or customize your style options
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import InputMode from "@/components/InputMode.vue";
import StoryDisplay from "@/components/StoryDisplay.vue";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, Loader2, SendHorizonal } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { toast } from "vue-sonner";
import type { StoryInputs, StoryWithActs } from "~/types";

// Initialize all reactive refs with safe defaults
const currentStory = ref<StoryWithActs | null>(null);
const selectedMode = ref("comic");
const userInput = ref("");
const loading = ref(false);
const appMode = ref<"input" | "viewing">("input");
const { session } = useAuth();

const storySelection = ref<StoryInputs>({
  storyTemplateId: null,
  artisticStyle: null,
  mood: null,
  setting: null,
});

// Ensure reactive references are properly initialized
watch(
  [currentStory],
  () => {
    // Force reactivity update when story data changes
  },
  { deep: true }
);

const hasValidSelection = computed(() => {
  return (
    storySelection.value.storyTemplateId ||
    storySelection.value.artisticStyle ||
    storySelection.value.mood ||
    storySelection.value.setting
  );
});

const canGenerate = computed(() => {
  try {
    return (
      hasValidSelection.value &&
      userInput.value &&
      userInput.value.trim().length > 10
    );
  } catch (error) {
    console.warn("Error in canGenerate computed:", error);
    return false;
  }
});

// Handle selection changes from InputMode component
const handleSelectionChange = (selection: StoryInputs) => {
  storySelection.value = selection;
};

const generateStory = async () => {
  if (!canGenerate.value) return;

  loading.value = true;

  try {
    const story = await $fetch("/api/generate-story", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.value?.access_token}`,
        "Content-Type": "application/json",
      },
      body: {
        ...storySelection.value,
        input: userInput.value.trim(),
        mode: selectedMode.value,
      },
    });

    currentStory.value = story;
    appMode.value = "viewing";

    toast.success("Story Generated!", {
      description: "Your visual story has been created and saved.",
    });
  } catch (error) {
    console.error("Generation failed:", error);

    toast.error("Generation Failed", {
      description: "Please try again.",
    });
  } finally {
    loading.value = false;
  }
};

const resetStory = () => {
  currentStory.value = null;
  userInput.value = "";
  appMode.value = "input";
  storySelection.value = {
    storyTemplateId: null,
    artisticStyle: null,
    mood: null,
    setting: null,
  };
};

const editStory = () => {
  if (!currentStory.value?.id) {
    console.warn("Cannot edit story: no story ID");
    return;
  }

  // Navigate to the dedicated story edit page
  navigateTo(`/story/${currentStory.value.id}`);
};

useHead({
  title: "mainplayer - turn your life into a story",
});
</script>

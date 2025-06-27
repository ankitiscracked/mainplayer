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
          :selected-theme="selectedTheme"
          @theme-selected="selectedTheme = $event"
          @visual-styles-updated="visualStyles = $event"
        />

        <!-- Story Display -->
        <StoryDisplay v-else-if="currentStory" :story="currentStory" />

        <!-- Fallback for edge cases -->
        <div v-else class="flex items-center justify-center h-full">
          <div class="text-center text-muted-foreground">
            <div class="text-4xl mb-4">⚠️</div>
            <p>Something went wrong. Please try refreshing the page.</p>
          </div>
        </div>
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
              @focus="isInputFocused = true"
              @blur="isInputFocused = false"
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
              <Select v-model="selectedModel">
                <SelectTrigger
                  class="p-2 border-none hover:bg-stone-100 text-xs"
                >
                  <SelectValue placeholder="Model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gemini" class="text-xs">Gemini</SelectItem>
                  <SelectItem value="openai" class="text-xs">OpenAI</SelectItem>
                </SelectContent>
              </Select>
              <Button
                :disabled="!canGenerate"
                @click="generateStory"
                variant="outline"
                size="icon"
                class="flex items-center rounded-lg cursor-pointer"
              >
                <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
                <SendHorizonal />
              </Button>
            </div>
          </div>
        </div>
        <div
          v-if="!selectedTheme && userInput && userInput.length > 0"
          class="mt-2 text-sm text-orange-600 flex items-center"
        >
          <AlertTriangle class="w-4 h-4 mr-1" />
          Please select a theme first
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
import { computed, onMounted, ref, watch } from "vue";
import { toast } from "vue-sonner";
import type { StoryWithActs } from "~/types";

const route = useRoute();
const { saveDraft, updateDraft, generateTitle, setFailed } = useStories();

// Initialize all reactive refs with safe defaults
const currentStory = ref<StoryWithActs | null>(null);
const selectedTheme = ref("");
const selectedModel = ref("gemini");
const selectedMode = ref("comic");
const userInput = ref("");
const loading = ref(false);
const isInputFocused = ref(false);
const appMode = ref<"input" | "viewing">("input");
const currentStoryId = ref<string | null>(null);
const visualStyles = ref({
  artMovement: null,
  artTechnique: null,
  styleCategory: null,
});

// Ensure reactive references are properly initialized
watch(
  [currentStory],
  () => {
    // Force reactivity update when story data changes
  },
  { deep: true }
);

const canGenerate = computed(() => {
  try {
    return (
      selectedTheme.value &&
      selectedModel.value &&
      userInput.value &&
      userInput.value.trim().length > 10
    );
  } catch (error) {
    console.warn("Error in canGenerate computed:", error);
    return false;
  }
});

// Load story if coming from drafts
onMounted(async () => {
  try {
    if (route.query.draft) {
      const draftId = route.query.draft?.toString() || "";
      console.log("Loading draft with ID:", draftId);

      // Redirect to story edit page
      navigateTo(`/story/${draftId}`);
    }
  } catch (error) {
    console.error("Error loading draft:", error);
  }
});

const generateStory = async () => {
  if (!canGenerate.value) return;

  loading.value = true;

  try {
    // Auto-save as draft before generating
    if (!currentStoryId.value) {
      const title = generateTitle(userInput.value);
      currentStoryId.value = await saveDraft(
        title,
        selectedTheme.value,
        userInput.value
      );
    }

    const story = await $fetch("/api/generate-story", {
      method: "POST",
      body: {
        theme: selectedTheme.value,
        input: userInput.value.trim(),
        storyId: currentStoryId.value,
        visualStyles: visualStyles.value,
        model: selectedModel.value,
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

    // Mark story as failed
    if (currentStoryId.value) {
      try {
        await setFailed(currentStoryId.value);
      } catch (dbError) {
        console.error("Error updating story status:", dbError);
      }
    }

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
  currentStoryId.value = null;
  visualStyles.value = {
    artMovement: null,
    artTechnique: null,
    styleCategory: null,
  };
  // Clear query params
  navigateTo("/");
};

const editStory = () => {
  if (!currentStoryId.value) {
    console.warn("Cannot edit story: no story ID");
    return;
  }

  // Navigate to the dedicated story edit page
  navigateTo(`/story/${currentStoryId.value}`);
};

// Watch for input changes to auto-save drafts
watch(
  [userInput, selectedTheme],
  async () => {
    if (
      userInput.value &&
      userInput.value.trim().length > 10 &&
      selectedTheme.value
    ) {
      if (currentStoryId.value) {
        await updateDraft(currentStoryId.value, {
          user_input: userInput.value,
          theme: selectedTheme.value,
        });
      } else {
        const title = generateTitle(userInput.value);
        currentStoryId.value = await saveDraft(
          title,
          selectedTheme.value,
          userInput.value
        );
      }
    }
  },
  { debounce: 1000 }
);

useHead({
  title: "mainplayer - turn your life into a story",
});
</script>

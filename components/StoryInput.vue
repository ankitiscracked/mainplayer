<template>
  <div
    class="xl:w-[70%] bg-white shadow-xs mx-auto border border-stone-200 rounded-md p-2"
  >
    <div class="relative flex-1">
      <Textarea
        v-model="userInput"
        placeholder="Describe what you're feeling or what's happening in your life right now..."
        class="border-none shadow-none resize-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
      <div
        v-if="userInput && userInput.length > 0"
        class="absolute text-xs bottom-2 right-2 text-muted-foreground"
      >
        {{ (userInput || "").length }} characters
      </div>
    </div>
    <div class="flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <Select v-model="selectedMode">
          <SelectTrigger class="p-2 text-xs border-none hover:bg-stone-100">
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="comic" class="text-xs">Comic Mode</SelectItem>
            <SelectItem value="video" class="text-xs">Video Mode</SelectItem>
          </SelectContent>
        </Select>
        <div class="flex items-center space-x-2">
          <Switch v-model="enableVoiceover" id="voiceover-toggle" />
          <label for="voiceover-toggle" class="text-xs text-muted-foreground">
            Generate Voiceovers
          </label>
        </div>
      </div>
      <div class="flex items-center gap-4">
        <Button
          :disabled="!canGenerate || loading"
          @click="generateStory"
          variant="outline"
          size="icon"
          class="flex items-center rounded-lg cursor-pointer"
        >
          <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
          <Settings v-else />
        </Button>
      </div>
    </div>
  </div>
  <div
    v-if="!hasValidSelection && userInput && userInput.length > 0"
    class="flex items-center mt-2 text-sm text-orange-600"
  >
    <AlertTriangle class="w-4 h-4 mr-1" />
    Please select a story template or customize your style options
  </div>
</template>

<script setup lang="ts">
import type { StoryInputs, StoryWithActs } from "~/types";
import { toast } from "vue-sonner";
import {
  Loader2,
  SendHorizonal,
  AlertTriangle,
  Settings,
} from "lucide-vue-next";
import { onUnmounted } from "vue";
import { nanoid } from "nanoid";

const props = defineProps<{
  storySelection: StoryInputs;
}>();

const currentStory = defineModel<StoryWithActs | null>("currentStory");
const appMode = defineModel<"input" | "viewing">("appMode");
const userInput = defineModel<string>("userInput");

const selectedMode = ref("comic");
const enableVoiceover = ref(false);
const { session } = useAuth();
const loading = ref(false);
const progressEventSource = ref<EventSource | null>(null);

const hasValidSelection = computed(() => {
  return (
    props.storySelection.storyTemplateId ||
    props.storySelection.artisticStyleId ||
    props.storySelection.moodId ||
    props.storySelection.settingId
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

const setupProgressTracking = (storyGenerationId: string) => {
  // Close any existing connection
  if (progressEventSource.value) {
    progressEventSource.value.close();
  }

  // Create new EventSource connection
  progressEventSource.value = new EventSource(
    `/story-progress?storyGenerationId=${storyGenerationId}`
  );

  progressEventSource.value.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);

      // Show progress toast
      toast.info(data.message, {
        description: `Progress: ${data.progress}%`,
        duration: 2000,
      });

      // Close connection when completed
      if (data.stage === "completed") {
        progressEventSource.value?.close();
        progressEventSource.value = null;
      }
    } catch (error) {
      console.error("Error parsing progress data:", error);
    }
  };

  progressEventSource.value.onerror = (error) => {
    console.error("SSE error:", error);
    progressEventSource.value?.close();
    progressEventSource.value = null;
  };
};

const generateStory = async () => {
  if (!canGenerate.value) return;

  loading.value = true;

  try {
    // Generate a unique story ID for tracking
    const storyGenerationId = nanoid(12);

    // Set up progress tracking before starting generation
    setupProgressTracking(storyGenerationId);

    // Start story generation with the story ID
    const story = await $fetch("/api/generate-story", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.value?.access_token}`,
        "Content-Type": "application/json",
      },
      body: {
        ...props.storySelection,
        input: userInput.value?.trim(),
        mode: selectedMode.value,
        enableVoiceover: enableVoiceover.value,
        storyGenerationId: storyGenerationId,
      },
    });

    currentStory.value = story;
    appMode.value = "viewing";

    toast.success("Story Generated!", {
      description: "Your visual story has been created and saved.",
    });
  } catch (error) {
    console.error("Generation failed:", error);

    // Close progress tracking on error
    if (progressEventSource.value) {
      progressEventSource.value.close();
      progressEventSource.value = null;
    }

    toast.error("Generation Failed", {
      description: "Please try again.",
    });
  } finally {
    loading.value = false;
  }
};

// Cleanup on unmount
onUnmounted(() => {
  if (progressEventSource.value) {
    progressEventSource.value.close();
  }
});
</script>

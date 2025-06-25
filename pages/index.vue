<template>
  <div class="flex flex-col h-screen">
    <!-- Header Controls -->
    <div v-if="currentStory" class="bg-card border-b border-border p-4">
      <div class="flex justify-between items-center">
        <div class="flex space-x-2">
          <Button
            v-if="appMode === 'viewing'"
            @click="startEditing"
            variant="outline"
          >
            Edit Story
          </Button>
          <Button
            v-if="appMode === 'editing'"
            @click="saveEdits"
            variant="default"
          >
            Save Changes
          </Button>
          <Button
            v-if="appMode === 'editing'"
            @click="cancelEditing"
            variant="outline"
          >
            Cancel
          </Button>
        </div>
        <Button variant="outline" @click="resetStory"> New Story </Button>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="flex flex-1">
      <!-- Story Display Area -->
      <div
        :class="`flex-1 bg-muted/30 p-6 overflow-y-auto ${
          appMode === 'editing' ? 'pr-0 pb-6' : 'pb-40'
        }`"
      >
        <!-- Input Mode -->
        <InputMode
          v-if="!currentStory"
          :selected-theme="selectedTheme"
          @theme-selected="selectedTheme = $event"
          @visual-styles-updated="visualStyles = $event"
        />

        <!-- Story Display -->
        <StoryDisplay
          v-else-if="currentStory"
          :story-with-acts="currentStory"
        />

        <!-- Fallback for edge cases -->
        <div v-else class="flex items-center justify-center h-full">
          <div class="text-center text-muted-foreground">
            <div class="text-4xl mb-4">⚠️</div>
            <p>Something went wrong. Please try refreshing the page.</p>
          </div>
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

      <!-- Bottom Input Area -->
      <div
        class="fixed bottom-4 bg-transparent left-[var(--sidebar-width)] w-[calc(100vw-var(--sidebar-width))]"
      >
        <div
          class="w-[70%] bg-white shadow-xs mx-auto border border-stone-200 rounded-md p-2"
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
          <div class="flex justify-end items-center gap-4">
            <Select v-model="selectedModel">
              <SelectTrigger class="p-2 border-none hover:bg-stone-100 text-xs">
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
import EditPanel from "@/components/EditPanel.vue";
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
import type { StoryAct, StoryWithActs } from "~/types";

const route = useRoute();
const {
  saveDraft,
  updateDraft,
  getStoryWithActs,
  generateTitle,
  setFailed,
  saveStoryActs,
} = useStories();

// Initialize all reactive refs with safe defaults
const currentStory = ref<StoryWithActs | null>(null);
const selectedTheme = ref("");
const selectedModel = ref("gemini");
const userInput = ref("");
const loading = ref(false);
const isInputFocused = ref(false);
const appMode = ref<"input" | "viewing" | "editing">("input");
const editingStory = ref<StoryWithActs | null>(null);
const regeneratingAct = ref(-1);
const currentStoryId = ref<string | null>(null);
const visualStyles = ref({
  artMovement: null,
  artTechnique: null,
  styleCategory: null,
});

// Ensure reactive references are properly initialized
watch(
  [currentStory, editingStory],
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

      // Try to get story with acts (new schema)
      const storyWithActs = await getStoryWithActs(draftId);

      currentStory.value = storyWithActs;
      appMode.value = "editing";
      startEditing();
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
  editingStory.value = null;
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

const startEditing = () => {
  if (!currentStory.value) {
    console.warn("Cannot start editing: no current story");
    return;
  }

  try {
    editingStory.value = currentStory.value;
    appMode.value = "editing";
  } catch (error) {
    console.error("Error starting edit mode:", error);
    toast.error("Failed to enter edit mode");
  }
};

const cancelEditing = () => {
  editingStory.value = null;
  appMode.value = "viewing";
};

const saveEdits = async () => {
  if (!editingStory.value) return;

  try {
    const updatedStory = JSON.parse(JSON.stringify(editingStory.value));

    // Ensure acts is an array
    if (!Array.isArray(updatedStory.acts)) {
      updatedStory.acts = [];
    }

    // Update panels for backward compatibility
    if (updatedStory.acts && Array.isArray(updatedStory.acts)) {
      updatedStory.panels = updatedStory.acts.map((act) => ({
        imageData: act.imageData || "",
        imageUrl: act.imageUrl || "",
        description: act.sceneDescription || "",
      }));
    }

    currentStory.value = updatedStory;
    appMode.value = "viewing";
    editingStory.value = null;

    // Update story using new normalized schema
    if (
      currentStoryId.value &&
      updatedStory.acts &&
      Array.isArray(updatedStory.acts)
    ) {
      const normalizedActs = updatedStory.acts.map((act, index) => ({
        act_number: index + 1,
        text: act.text || "",
        scene_description: act.sceneDescription || "",
        image_data: act.imageData || "",
        image_url: act.imageUrl || "",
      }));

      await saveStoryActs(currentStoryId.value, normalizedActs);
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

    // Handle both acts and panels structure
    if (
      editingStory.value.acts &&
      Array.isArray(editingStory.value.acts) &&
      editingStory.value.acts[index]
    ) {
      editingStory.value.acts[index][field] = value;
    } else if (
      editingStory.value.panels &&
      Array.isArray(editingStory.value.panels) &&
      editingStory.value.panels[index] &&
      field === "sceneDescription"
    ) {
      editingStory.value.panels[index].description = value;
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
  } else {
    // Handle panels structure
    const newPanel = {
      description: "New act description...",
      imageUrl: "",
      imageData: "",
    };
    if (!editingStory.value.panels) editingStory.value.panels = [];
    editingStory.value.panels.push(newPanel);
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
  } else if (
    editingStory.value.panels &&
    Array.isArray(editingStory.value.panels)
  ) {
    editingStory.value.panels.splice(index, 1);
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
        actId: act.id, // Pass the act ID for database updates
        act: {
          actNumber: act.actNumber || index + 1,
          text: act.text || "",
          sceneDescription: act.sceneDescription || act.description || "",
        },
        theme: currentStory.value?.theme || selectedTheme.value,
        storyContext: currentStory.value?.metadata?.originalInput || "",
        storyId: currentStoryId.value,
        actIndex: index,
        model: selectedModel.value,
      },
    });

    if (response.success && response.imageData) {
      // Update the act with new image
      if (
        editingStory.value.acts &&
        Array.isArray(editingStory.value.acts) &&
        editingStory.value.acts[index]
      ) {
        editingStory.value.acts[index].imageData = response.imageData;
        if (response.imageUrl) {
          editingStory.value.acts[index].imageUrl = response.imageUrl;
        }
      } else if (
        editingStory.value.panels &&
        Array.isArray(editingStory.value.panels) &&
        editingStory.value.panels[index]
      ) {
        editingStory.value.panels[index].imageData = response.imageData;
        if (response.imageUrl) {
          editingStory.value.panels[index].imageUrl = response.imageUrl;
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
  title: "Story Canvas - Transform Emotions into Visual Stories",
});
</script>

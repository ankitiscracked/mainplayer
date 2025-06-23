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
        <Button variant="outline" @click="resetStory">
          New Story
        </Button>
      </div>
    </div>
    
    <!-- Main Content Area -->
    <div class="flex flex-1">
      <!-- Story Display Area -->
      <div 
        :class="`flex-1 bg-muted/30 p-6 overflow-y-auto ${appMode === 'editing' ? 'pr-0 pb-6' : 'pb-32'}`"
      >
        <!-- Input Mode -->
        <div
          v-if="!currentStory"
          class="flex items-center justify-center h-full"
        >
          <div class="text-center text-muted-foreground max-w-2xl">
            <div class="text-6xl mb-4">🎨</div>
            <h3 class="text-xl font-medium mb-2 text-foreground">
              Ready to Create Your Story
            </h3>
            <p class="mb-8">Choose a theme and describe your story to get started</p>
            
            <!-- Theme Selector in Main Area -->
            <div class="mb-8">
              <h4 class="text-lg font-semibold mb-4 text-foreground">Choose Your Theme</h4>
              <ThemeSelector
                :selected-theme="selectedTheme"
                @select="selectedTheme = $event"
              />
              <div
                v-if="selectedTheme"
                class="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg inline-block"
              >
                <div class="flex items-center text-green-700">
                  <CheckCircle class="w-4 h-4 mr-2" />
                  <span class="text-sm font-medium"
                    >{{ selectedTheme }} theme selected</span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Story Display -->
        <div v-else class="space-y-6">
          <div class="text-center">
            <h2 class="text-2xl font-bold mb-2 text-foreground">
              {{ currentStory.title }}
            </h2>
            <p class="text-muted-foreground">
              {{ currentStory.theme }} Style
            </p>
          </div>

          <div class="flex flex-col gap-6">
            <div
              v-for="(act, index) in displayStory.acts || displayStory.panels || []"
              :key="act.id || index"
              class="space-y-3"
            >
              <Card class="overflow-hidden relative">
                <img
                  :src="act.imageData || act.imageUrl"
                  :alt="`Act ${index + 1}`"
                  class="w-full h-64 object-cover"
                />
                <!-- Text overlay for acts -->
                <div 
                  v-if="act.text"
                  class="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-3"
                >
                  <p class="text-sm font-medium">{{ act.text }}</p>
                </div>
              </Card>
              <div class="text-center">
                <h4 class="font-medium text-sm text-foreground">
                  {{ act.title || ["Beginning", "Middle", "Resolution"][index] }}
                </h4>
                <p class="text-xs text-muted-foreground mt-1">
                  {{ act.sceneDescription || act.description }}
                </p>
              </div>
            </div>
          </div>

          <div v-if="appMode === 'viewing'" class="flex justify-center space-x-3">
            <Button
              @click="saveStory"
              :disabled="saving"
              class="bg-green-600 hover:bg-green-700"
            >
              <Loader2 v-if="saving" class="mr-2 h-4 w-4 animate-spin" />
              <Save v-else class="mr-2 h-4 w-4" />
              {{ saving ? "Saving..." : "Save Story" }}
            </Button>
          </div>
        </div>
      </div>

      <!-- Edit Panel (Right Side) -->
      <div 
        v-if="appMode === 'editing'" 
        class="w-96 bg-card border-l border-border flex flex-col"
      >
        <div class="p-4 border-b border-border">
          <h3 class="text-lg font-semibold text-foreground">Edit Story</h3>
          <p class="text-sm text-muted-foreground">Modify acts and story structure</p>
        </div>
        
        <div class="flex-1 p-4 overflow-y-auto">
          <div class="space-y-4">
            <div 
              v-for="(act, index) in editingStory?.acts || editingStory?.panels || currentStory?.acts || currentStory?.panels || []"
              :key="act.id || index"
              class="border border-border rounded-lg p-4"
            >
              <div class="flex justify-between items-center mb-3">
                <h4 class="font-medium text-sm">
                  Act {{ index + 1 }}: {{ act.title || ["Beginning", "Middle", "Resolution"][index] || 'New Act' }}
                </h4>
                <div class="flex space-x-1">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    class="text-blue-500 hover:text-blue-700"
                    @click="regenerateAct(index)"
                    :disabled="regeneratingAct === index"
                  >
                    {{ regeneratingAct === index ? 'Regenerating...' : 'Regenerate' }}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    class="text-red-500 hover:text-red-700"
                    @click="deleteAct(index)"
                    :disabled="getEditingActs().length <= 1"
                  >
                    Delete
                  </Button>
                </div>
              </div>
              
              <!-- Act Title -->
              <div class="mb-3">
                <label class="block text-xs font-medium text-muted-foreground mb-1">Act Title</label>
                <input 
                  type="text"
                  :value="act.title || ''"
                  @input="updateActField(index, 'title', $event.target.value)"
                  class="w-full px-2 py-1 text-sm border border-border rounded bg-background"
                  placeholder="Act title..."
                />
              </div>
              
              <!-- Comic Text -->
              <div class="mb-3">
                <label class="block text-xs font-medium text-muted-foreground mb-1">Comic Text</label>
                <Textarea 
                  :model-value="act.text || ''"
                  @update:model-value="updateActField(index, 'text', $event)"
                  :rows="2"
                  class="text-sm"
                  placeholder="Text to appear in the comic panel..."
                />
              </div>
              
              <!-- Scene Description -->
              <div>
                <label class="block text-xs font-medium text-muted-foreground mb-1">Scene Description</label>
                <Textarea 
                  :model-value="act.sceneDescription || act.description || ''"
                  @update:model-value="updateActField(index, 'sceneDescription', $event)"
                  :rows="3"
                  class="text-sm"
                  placeholder="Detailed scene description..."
                />
              </div>
            </div>
            
            <Button 
              variant="outline" 
              class="w-full"
              @click="addNewAct"
            >
              + Add New Act
            </Button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Bottom Input Area -->
    <div
      v-if="appMode !== 'editing'"
      class="bg-card border-t border-border p-6 transition-all duration-200"
      :class="{ 'shadow-lg border-primary/50': isInputFocused }"
    >
      <div class="max-w-4xl mx-auto">
        <div class="flex space-x-4">
          <div class="flex-1 relative">
            <Textarea
              v-model="userInput"
              placeholder="Describe what you're feeling or what's happening in your life right now..."
              :rows="3"
              @focus="isInputFocused = true"
              @blur="isInputFocused = false"
              :class="{
                'ring-2 ring-primary border-primary': isInputFocused,
              }"
            />
            <div
              v-if="userInput.length > 0"
              class="absolute bottom-2 right-2 text-xs text-muted-foreground"
            >
              {{ userInput.length }} characters
            </div>
          </div>
          <Button
            :disabled="!canGenerate"
            size="lg"
            @click="generateStory"
            class="self-end"
          >
            <Loader2 v-if="loading" class="mr-2 h-4 w-4 animate-spin" />
            {{ loading ? "Generating..." : "Generate Story" }}
          </Button>
        </div>
        <div
          v-if="!selectedTheme && userInput.length > 0"
          class="mt-2 text-sm text-orange-600 flex items-center"
        >
          <AlertTriangle class="w-4 h-4 mr-1" />
          Please select a theme first
        </div>
      </div>
    </div>

    <Toaster />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { CheckCircle, Loader2, Save, AlertTriangle } from "lucide-vue-next";
import { toast } from "vue-sonner";
import ThemeSelector from "@/components/ThemeSelector.vue";

const route = useRoute()
const { saveDraft, updateDraft, completeDraft, getWorkflow, generateTitle, setFailed } = useWorkflows()

const currentStory = ref(null);
const selectedTheme = ref("");
const userInput = ref("");
const loading = ref(false);
const saving = ref(false);
const isInputFocused = ref(false);
const appMode = ref('input'); // 'input' | 'viewing' | 'editing'
const editingStory = ref(null);
const regeneratingAct = ref(-1);
const currentDraftId = ref<string | null>(null);

const canGenerate = computed(() => {
  return selectedTheme.value && userInput.value.trim().length > 10;
});

const displayStory = computed(() => {
  return currentStory.value;
});

// Load workflow if coming from drafts
onMounted(async () => {
  if (route.query.draft) {
    const draftId = String(route.query.draft)
    const workflow = await getWorkflow(draftId)
    if (workflow) {
      currentDraftId.value = draftId
      selectedTheme.value = workflow.theme
      userInput.value = workflow.user_input
      if (workflow.story_data) {
        currentStory.value = workflow.story_data
        appMode.value = 'editing'
        startEditing()
      }
    }
  }
})

const generateStory = async () => {
  if (!canGenerate.value) return;

  loading.value = true;

  try {
    // Auto-save as draft before generating
    if (!currentDraftId.value) {
      const title = generateTitle(userInput.value)
      currentDraftId.value = await saveDraft(title, selectedTheme.value, userInput.value)
    }

    const story = await $fetch("/api/generate-story", {
      method: "POST",
      body: {
        theme: selectedTheme.value,
        input: userInput.value.trim(),
        workflowId: currentDraftId.value
      },
    });

    currentStory.value = story;
    appMode.value = 'viewing';
    
    toast.success("Story Generated!", {
      description: "Your visual story has been created and saved.",
    });
  } catch (error) {
    console.error("Generation failed:", error);
    
    // Mark workflow as failed
    if (currentDraftId.value) {
      try {
        await setFailed(currentDraftId.value)
      } catch (dbError) {
        console.error("Error updating workflow status:", dbError)
      }
    }
    
    toast.error("Generation Failed", {
      description: "Please try again.",
    });
  } finally {
    loading.value = false;
  }
};

const saveStory = async () => {
  saving.value = true;
  try {
    // Story is already saved in database when generated
    // This is just for user feedback
    toast.success("Story Saved!", {
      description: "Your story has been saved successfully.",
    });
  } catch (error) {
    console.error("Error saving story:", error);
    toast.error("Save Failed", {
      description: "Please try again.",
    });
  } finally {
    saving.value = false;
  }
};

const resetStory = () => {
  currentStory.value = null;
  editingStory.value = null;
  userInput.value = "";
  appMode.value = 'input';
  currentDraftId.value = null;
  // Clear query params
  navigateTo('/')
};

const startEditing = () => {
  const story = JSON.parse(JSON.stringify(currentStory.value));
  
  // Convert panels to acts if needed (backward compatibility)
  if (!story.acts && story.panels) {
    story.acts = story.panels.map((panel, index) => ({
      id: `act-${index + 1}`,
      actNumber: index + 1,
      title: ["Beginning", "Middle", "Resolution"][index] || `Act ${index + 1}`,
      text: `Act ${index + 1}`,
      sceneDescription: panel.description,
      imageData: panel.imageData,
      imageUrl: panel.imageUrl || ''
    }));
  }
  
  editingStory.value = story;
  appMode.value = 'editing';
};

const cancelEditing = () => {
  editingStory.value = null;
  appMode.value = 'viewing';
};

const saveEdits = async () => {
  if (!editingStory.value) return;
  
  const updatedStory = JSON.parse(JSON.stringify(editingStory.value));
  
  // Update panels for backward compatibility
  if (updatedStory.acts) {
    updatedStory.panels = updatedStory.acts.map(act => ({
      imageData: act.imageData,
      imageUrl: act.imageUrl,
      description: `${act.title}: ${act.text}`
    }));
  }
  
  currentStory.value = updatedStory;
  appMode.value = 'viewing';
  editingStory.value = null;
  
  // Update draft
  if (currentDraftId.value) {
    await updateDraft(currentDraftId.value, { story_data: updatedStory })
  }
  
  toast.success("Story Updated!", {
    description: "Your changes have been applied.",
  });
};

const getEditingActs = () => {
  if (!editingStory.value) return [];
  return editingStory.value.acts || editingStory.value.panels || [];
};

const updateActField = (index, field, value) => {
  if (!editingStory.value) return;
  
  const acts = getEditingActs();
  if (acts[index]) {
    // Handle both acts and panels structure
    if (editingStory.value.acts) {
      editingStory.value.acts[index][field] = value;
    } else if (editingStory.value.panels && field === 'sceneDescription') {
      editingStory.value.panels[index].description = value;
    }
  }
};

const addNewAct = () => {
  if (!editingStory.value) return;
  
  const acts = getEditingActs();
  const newActNumber = acts.length + 1;
  
  const newAct = {
    id: `act-${newActNumber}`,
    actNumber: newActNumber,
    title: `Act ${newActNumber}`,
    text: "New act text...",
    sceneDescription: "New act description...",
    imageUrl: "",
    imageData: ""
  };
  
  if (editingStory.value.acts) {
    editingStory.value.acts.push(newAct);
  } else {
    // Handle panels structure
    const newPanel = {
      description: "New act description...",
      imageUrl: "",
      imageData: ""
    };
    if (!editingStory.value.panels) editingStory.value.panels = [];
    editingStory.value.panels.push(newPanel);
  }
};

const deleteAct = (index) => {
  if (!editingStory.value) return;
  
  const acts = getEditingActs();
  if (acts.length <= 1) return;
  
  if (editingStory.value.acts) {
    editingStory.value.acts.splice(index, 1);
    // Renumber remaining acts
    editingStory.value.acts.forEach((act, i) => {
      act.actNumber = i + 1;
      act.id = `act-${i + 1}`;
    });
  } else if (editingStory.value.panels) {
    editingStory.value.panels.splice(index, 1);
  }
};

const regenerateAct = async (index) => {
  if (!editingStory.value || regeneratingAct.value !== -1) return;
  
  const acts = getEditingActs();
  const act = acts[index];
  if (!act) return;
  
  regeneratingAct.value = index;
  
  try {
    const response = await $fetch("/api/regenerate-act", {
      method: "POST",
      body: {
        act: {
          actNumber: act.actNumber || index + 1,
          title: act.title || `Act ${index + 1}`,
          text: act.text || '',
          sceneDescription: act.sceneDescription || act.description || ''
        },
        theme: currentStory.value?.theme || selectedTheme.value,
        storyContext: currentStory.value?.metadata?.originalInput || '',
        workflowId: currentDraftId.value,
        actIndex: index
      },
    });

    if (response.success && response.imageData) {
      // Update the act with new image
      if (editingStory.value.acts) {
        editingStory.value.acts[index].imageData = response.imageData;
        if (response.imageUrl) {
          editingStory.value.acts[index].imageUrl = response.imageUrl;
        }
      } else if (editingStory.value.panels) {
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
watch([userInput, selectedTheme], async () => {
  if (userInput.value.trim().length > 10 && selectedTheme.value) {
    if (currentDraftId.value) {
      await updateDraft(currentDraftId.value, {
        user_input: userInput.value,
        theme: selectedTheme.value
      })
    } else {
      const title = generateTitle(userInput.value)
      currentDraftId.value = await saveDraft(title, selectedTheme.value, userInput.value)
    }
  }
}, { debounce: 1000 })

useHead({
  title: "Story Canvas - Transform Emotions into Visual Stories",
});
</script>
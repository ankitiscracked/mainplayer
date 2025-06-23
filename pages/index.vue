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
        <div v-else-if="currentStory" class="space-y-6">
          <div class="text-center">
            <h2 class="text-2xl font-bold mb-2 text-foreground">
              {{ currentStory?.title || 'Untitled Story' }}
            </h2>
            <p class="text-muted-foreground">
              {{ currentStory?.theme || 'Unknown' }} Style
            </p>
          </div>

          <div class="flex flex-col gap-6">
            <div
              v-for="(act, index) in (displayStory?.acts || displayStory?.panels || []).filter(Boolean)"
              :key="act?.id || index"
              class="space-y-3"
            >
              <Card class="overflow-hidden relative">
                <div v-if="act?.imageData || act?.imageUrl" class="w-full h-64 relative">
                  <img
                    :src="act?.imageData || act?.imageUrl"
                    :alt="`Act ${index + 1}`"
                    class="w-full h-64 object-cover"
                    @error="handleImageError($event)"
                  />
                </div>
                <div v-else class="w-full h-64 bg-muted flex items-center justify-center">
                  <div class="text-center text-muted-foreground">
                    <div class="text-4xl mb-2">🖼️</div>
                    <p class="text-sm">No image available</p>
                  </div>
                </div>
                <!-- Text overlay for acts -->
                <div 
                  v-if="act?.text"
                  class="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-3"
                >
                  <p class="text-sm font-medium">{{ act?.text }}</p>
                </div>
              </Card>
              <div class="text-center">
                <h4 class="font-medium text-sm text-foreground">
                  Act {{ index + 1 }}
                </h4>
                <p class="text-xs text-muted-foreground mt-1">
                  {{ act?.sceneDescription || act?.description || 'No description available' }}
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
        
        <!-- Fallback for edge cases -->
        <div v-else class="flex items-center justify-center h-full">
          <div class="text-center text-muted-foreground">
            <div class="text-4xl mb-4">⚠️</div>
            <p>Something went wrong. Please try refreshing the page.</p>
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
              v-for="(act, index) in getEditingActs().filter(Boolean)"
              :key="act?.id || index"
              class="border border-border rounded-lg p-4"
            >
              <div class="flex justify-between items-center mb-3">
                <h4 class="font-medium text-sm">
                  Act {{ index + 1 }}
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
                    :disabled="(getEditingActs() || []).length <= 1"
                  >
                    Delete
                  </Button>
                </div>
              </div>
              
              
              <!-- Comic Text -->
              <div class="mb-3">
                <label class="block text-xs font-medium text-muted-foreground mb-1">Comic Text</label>
                <Textarea 
                  :model-value="act?.text || ''"
                  @update:model-value="updateActField(index, 'text', $event)"
                  :rows="2"
                  class="text-sm"
                  placeholder="Text to appear in the comic panel..."
                />
              </div>
              
              <!-- Scene Description -->
              <div>
                <label class="block text-xs font-medium text-muted-foreground mb-1">Expanded Story</label>
                <Textarea 
                  :model-value="act?.sceneDescription || act?.description || ''"
                  @update:model-value="updateActField(index, 'sceneDescription', $event)"
                  :rows="4"
                  class="text-sm"
                  placeholder="The expanded, coherent story chunk from the original prompt..."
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
              v-if="userInput && userInput.length > 0"
              class="absolute bottom-2 right-2 text-xs text-muted-foreground"
            >
              {{ (userInput || '').length }} characters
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
          v-if="!selectedTheme && userInput && userInput.length > 0"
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
const { saveDraft, updateDraft, completeDraft, getStory, getStoryWithActs, generateTitle, setFailed, saveStoryActs } = useStories()

// Initialize all reactive refs with safe defaults
const currentStory = ref(null);
const selectedTheme = ref("");
const userInput = ref("");
const loading = ref(false);
const saving = ref(false);
const isInputFocused = ref(false);
const appMode = ref('input'); // 'input' | 'viewing' | 'editing'
const editingStory = ref(null);
const regeneratingAct = ref(-1);
const currentStoryId = ref(null);

// Ensure reactive references are properly initialized
watch([currentStory, editingStory], () => {
  // Force reactivity update when story data changes
}, { deep: true })

const canGenerate = computed(() => {
  try {
    return selectedTheme.value && userInput.value && userInput.value.trim().length > 10;
  } catch (error) {
    console.warn('Error in canGenerate computed:', error);
    return false;
  }
});

const displayStory = computed(() => {
  try {
    return currentStory.value || null;
  } catch (error) {
    console.warn('Error in displayStory computed:', error);
    return null;
  }
});

// Load story if coming from drafts
onMounted(async () => {
  try {
    if (route.query.draft) {
      const draftId = route.query.draft?.toString() || ''
      console.log('Loading draft with ID:', draftId)
      
      // Try to get story with acts (new schema)
      const storyWithActs = await getStoryWithActs(draftId)
      if (storyWithActs) {
        currentStoryId.value = draftId
        selectedTheme.value = storyWithActs.story.theme
        userInput.value = storyWithActs.story.user_input
        
        // Check if story has acts or is just a draft
        if (storyWithActs.acts && Array.isArray(storyWithActs.acts) && storyWithActs.acts.length > 0) {
          // Convert normalized acts to legacy format for display
          const legacyStoryData = {
            title: storyWithActs.story.title,
            theme: storyWithActs.story.theme,
            acts: storyWithActs.acts.map(act => ({
              id: act.id || `act-${act.act_number}`,
              actNumber: act.act_number,
              text: act.text || '',
              sceneDescription: act.scene_description || '',
              imageData: act.image_data || '',
              imageUrl: act.image_url || ''
            })),
            metadata: {
              totalActs: storyWithActs.acts.length,
              originalInput: storyWithActs.story.user_input,
              generatedAt: storyWithActs.story.created_at || new Date().toISOString()
            },
            panels: [] // Legacy compatibility
          }
          
          currentStory.value = legacyStoryData
          appMode.value = 'editing'
          startEditing()
        }
        // If no acts, just load the draft for editing
      } else {
        // Fallback to old schema
        const story = await getStory(draftId)
        if (story) {
          currentStoryId.value = draftId
          selectedTheme.value = story.theme
          userInput.value = story.user_input
          // Note: old schema compatibility would need story_data field
          if (story.story_data) {
            currentStory.value = story.story_data
            appMode.value = 'editing'
            startEditing()
          }
        }
      }
    }
  } catch (error) {
    console.error('Error loading draft:', error)
  }
})

const generateStory = async () => {
  if (!canGenerate.value) return;

  loading.value = true;

  try {
    // Auto-save as draft before generating
    if (!currentStoryId.value) {
      const title = generateTitle(userInput.value)
      currentStoryId.value = await saveDraft(title, selectedTheme.value, userInput.value)
    }

    const story = await $fetch("/api/generate-story", {
      method: "POST",
      body: {
        theme: selectedTheme.value,
        input: userInput.value.trim(),
        storyId: currentStoryId.value
      },
    });

    currentStory.value = story;
    appMode.value = 'viewing';
    
    toast.success("Story Generated!", {
      description: "Your visual story has been created and saved.",
    });
  } catch (error) {
    console.error("Generation failed:", error);
    
    // Mark story as failed
    if (currentStoryId.value) {
      try {
        await setFailed(currentStoryId.value)
      } catch (dbError) {
        console.error("Error updating story status:", dbError)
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
  currentStoryId.value = null;
  // Clear query params
  navigateTo('/')
};

const startEditing = () => {
  if (!currentStory.value) {
    console.warn('Cannot start editing: no current story');
    return;
  }
  
  try {
    const story = JSON.parse(JSON.stringify(currentStory.value));
    
    // Ensure story has a basic structure
    if (!story.acts && !story.panels) {
      story.acts = [];
    }
    
    // Convert panels to acts if needed (backward compatibility)
    if (!story.acts && story.panels && Array.isArray(story.panels)) {
      story.acts = story.panels.map((panel, index) => ({
        id: `act-${index + 1}`,
        actNumber: index + 1,
        text: `Act ${index + 1}`,
        sceneDescription: panel.description || '',
        imageData: panel.imageData || '',
        imageUrl: panel.imageUrl || ''
      }));
    }
    
    // Ensure acts is an array
    if (!Array.isArray(story.acts)) {
      story.acts = [];
    }
    
    editingStory.value = story;
    appMode.value = 'editing';
  } catch (error) {
    console.error('Error starting edit mode:', error);
    toast.error('Failed to enter edit mode');
  }
};

const cancelEditing = () => {
  editingStory.value = null;
  appMode.value = 'viewing';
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
      updatedStory.panels = updatedStory.acts.map(act => ({
        imageData: act.imageData || '',
        imageUrl: act.imageUrl || '',
        description: act.sceneDescription || ''
      }));
    }
    
    currentStory.value = updatedStory;
    appMode.value = 'viewing';
    editingStory.value = null;
    
    // Update story using new normalized schema
    if (currentStoryId.value && updatedStory.acts && Array.isArray(updatedStory.acts)) {
      const normalizedActs = updatedStory.acts.map((act, index) => ({
        act_number: index + 1,
        text: act.text || '',
        scene_description: act.sceneDescription || '',
        image_data: act.imageData || '',
        image_url: act.imageUrl || ''
      }))
      
      await saveStoryActs(currentStoryId.value, normalizedActs)
    }
    
    toast.success("Story Updated!", {
      description: "Your changes have been applied.",
    });
  } catch (error) {
    console.error('Error saving edits:', error);
    toast.error('Failed to save changes');
  }
};

const getEditingActs = () => {
  try {
    if (!editingStory.value) return [];
    const acts = editingStory.value.acts || editingStory.value.panels || [];
    return Array.isArray(acts) ? acts : [];
  } catch (error) {
    console.warn('Error in getEditingActs:', error);
    return [];
  }
};

const updateActField = (index, field, value) => {
  try {
    if (!editingStory.value) return;
    
    const acts = getEditingActs() || [];
    if (!Array.isArray(acts) || !acts[index]) return;
    
    // Handle both acts and panels structure
    if (editingStory.value.acts && Array.isArray(editingStory.value.acts) && editingStory.value.acts[index]) {
      editingStory.value.acts[index][field] = value;
    } else if (editingStory.value.panels && Array.isArray(editingStory.value.panels) && editingStory.value.panels[index] && field === 'sceneDescription') {
      editingStory.value.panels[index].description = value;
    }
  } catch (error) {
    console.warn('Error updating act field:', error);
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
  } else if (editingStory.value.panels && Array.isArray(editingStory.value.panels)) {
    editingStory.value.panels.splice(index, 1);
  }
};

const regenerateAct = async (index) => {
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
          text: act.text || '',
          sceneDescription: act.sceneDescription || act.description || ''
        },
        theme: currentStory.value?.theme || selectedTheme.value,
        storyContext: currentStory.value?.metadata?.originalInput || '',
        storyId: currentStoryId.value,
        actIndex: index
      },
    });

    if (response.success && response.imageData) {
      // Update the act with new image
      if (editingStory.value.acts && Array.isArray(editingStory.value.acts) && editingStory.value.acts[index]) {
        editingStory.value.acts[index].imageData = response.imageData;
        if (response.imageUrl) {
          editingStory.value.acts[index].imageUrl = response.imageUrl;
        }
      } else if (editingStory.value.panels && Array.isArray(editingStory.value.panels) && editingStory.value.panels[index]) {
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
  if (userInput.value && userInput.value.trim().length > 10 && selectedTheme.value) {
    if (currentStoryId.value) {
      await updateDraft(currentStoryId.value, {
        user_input: userInput.value,
        theme: selectedTheme.value
      })
    } else {
      const title = generateTitle(userInput.value)
      currentStoryId.value = await saveDraft(title, selectedTheme.value, userInput.value)
    }
  }
}, { debounce: 1000 })

// Handle image loading errors
const handleImageError = (event) => {
  try {
    const target = event.target
    if (target) {
      target.style.display = 'none'
      const parent = target.parentElement
      if (parent) {
        parent.innerHTML = `
          <div class="w-full h-64 bg-muted flex items-center justify-center">
            <div class="text-center text-muted-foreground">
              <div class="text-4xl mb-2">🖼️</div>
              <p class="text-sm">Image failed to load</p>
            </div>
          </div>
        `
      }
    }
  } catch (error) {
    console.warn('Error handling image error:', error)
  }
}

useHead({
  title: "Story Canvas - Transform Emotions into Visual Stories",
});
</script>
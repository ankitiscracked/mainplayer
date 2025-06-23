<template>
  <div class="h-screen bg-background flex flex-col">
    <!-- Main Content Area -->
    <div class="flex flex-1">
      <!-- Left Panel - Fixed with scrollable content -->
      <div class="w-80 bg-card border-r border-border flex flex-col fixed left-0 top-0 bottom-0">
        <div class="p-6 flex-1 overflow-y-auto">
          <div class="mb-4">
            <h3 class="text-lg font-semibold mb-2 text-foreground">
              Choose Your Theme
            </h3>
            <p class="text-sm text-muted-foreground mb-4">
              Select the visual style for your story
            </p>
          </div>
          <ThemeSelector
            :selected-theme="selectedTheme"
            @select="selectedTheme = $event"
          />
          <div
            v-if="selectedTheme"
            class="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg"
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

      <!-- Right Panel - Generated Images -->
      <div class="flex flex-col flex-1 ml-80">
        <!-- New Story Button -->
        <div v-if="currentStory" class="bg-card border-b border-border p-4">
          <Button variant="outline" @click="resetStory" class="ml-auto block">
            New Story
          </Button>
        </div>
        <div class="flex-1 bg-muted/30 p-6 overflow-y-auto pb-32">
          <div
            v-if="!currentStory"
            class="flex items-center justify-center h-full"
          >
            <div class="text-center text-muted-foreground">
              <div class="text-6xl mb-4">🎨</div>
              <h3 class="text-xl font-medium mb-2 text-foreground">
                Ready to Create
              </h3>
              <p>Select a theme and describe your story below</p>
            </div>
          </div>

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
                v-for="(panel, index) in currentStory.panels"
                :key="index"
                class="space-y-3"
              >
                <Card class="overflow-hidden">
                  <img
                    :src="panel.imageData || panel.imageUrl"
                    :alt="`Panel ${index + 1}`"
                    class="w-full h-64 object-cover"
                  />
                </Card>
                <div class="text-center">
                  <h4 class="font-medium text-sm text-foreground">
                    {{ ["Beginning", "Middle", "Resolution"][index] }}
                  </h4>
                  <p class="text-xs text-muted-foreground mt-1">
                    {{ panel.description }}
                  </p>
                </div>
              </div>
            </div>

            <div class="flex justify-center space-x-3">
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
        <div
          class="bg-card border-t border-border p-6 transition-all duration-200 fixed bottom-0 right-0 left-80 z-10"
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
      </div>
    </div>

    <Toaster />
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Loader2, Save, AlertTriangle } from "lucide-vue-next";
import { toast } from "vue-sonner";

const currentStory = ref(null);
const selectedTheme = ref("");
const userInput = ref("");
const loading = ref(false);
const saving = ref(false);
const isInputFocused = ref(false);

const canGenerate = computed(() => {
  return selectedTheme.value && userInput.value.trim().length > 10;
});

const generateStory = async () => {
  if (!canGenerate.value) return;

  loading.value = true;

  try {
    const story = await $fetch("/api/generate-story", {
      method: "POST",
      body: {
        theme: selectedTheme.value,
        input: userInput.value.trim(),
      },
    });

    currentStory.value = story;
    toast.success("Story Generated!", {
      description: "Your visual story has been created.",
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

const saveStory = async () => {
  saving.value = true;
  try {
    // TODO: Implement save to Supabase
    console.log("Saving story:", currentStory.value);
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
  userInput.value = "";
};

useHead({
  title: "Story Canvas - Transform Emotions into Visual Stories",
});
</script>

<style>
:root {
  --header-height: calc(var(--spacing) * 4);
}
</style>

<template>
  <div class="flex flex-col mb-32">
    <h2 class="text-xl font-bold text-stone-700">
      What story will you create today?
    </h2>

    <div class="mt-8">
      <h4 class="text-lg font-semibold text-stone-700">Get inspired</h4>
      <span class="text-sm text-stone-500"
        >See some examples stories to get some ideas</span
      >
      <ExampleStories class="mt-8" />
    </div>
    <Separator class="w-full mt-8" />

    <h3 class="mt-8 text-lg font-semibold text-stone-700">Create your story</h3>
    <div class="flex flex-col h-full xl:[w-70%] mb-32 gap-12 mt-8">
      <div>
        <h4 class="mb-4 font-medium">Choose your artform</h4>
        <div class="flex flex-wrap gap-4 mt-4">
          <Artforms
            @artform-selected="selectedArtform = $event"
            :selected-artform="selectedArtform"
          />
        </div>
      </div>

      <div class="p-4 rounded-md bg-stone-50">
        <div class="flex items-center justify-between gap-2">
          <span class="">Do you want help in rewriting your story?</span>
          <Switch v-model="isRewritingNeeded" class="cursor-pointer" />
        </div>
        <p class="text-sm text-gray-500">
          You story will be broken into coherent chunks maintaning the tone and
          style of the original story.
        </p>
      </div>

      <div class="flex flex-col gap-8 p-4 rounded-md bg-stone-50">
        <div class="flex items-center justify-between w-full">
          <span>Do you want voiceovers for your story?</span>
          <Switch v-model="isVoiceoverNeeded" class="cursor-pointer" />
        </div>

        <div v-if="isVoiceoverNeeded">
          <h4>Choose your voiceover</h4>
          <VoiceoverOptions
            @voiceover-selected="selectedVoiceover = $event"
            :selected-voiceover="selectedVoiceover"
          />
        </div>

        <div
          class="flex items-center justify-between w-full"
          v-if="isVoiceoverNeeded"
        >
          <span>Do you want to add subtitles for the voiceovers?</span>
          <Switch v-model="isSubtitlesNeeded" class="cursor-pointer" />
        </div>
      </div>

      <div class="w-full">
        <h3 class="font-medium">Choose a layout for publishing</h3>
        <div class="flex items-start justify-around w-full gap-4 mt-8">
          <div class="flex flex-col items-center gap-2">
            <button
              class="flex flex-col items-center justify-center w-32 border rounded-md cursor-pointer bg-stone-50 aspect-square"
              @click="selectedLayout = 'square'"
            >
              <h4 class="font-medium">Square</h4>
              <p class="text-sm text-muted-foreground">1:1</p>
            </button>
            <span class="text-xs text-muted-foreground">Default</span>
            <CircleCheck
              v-if="selectedLayout === 'square'"
              class="size-6 text-muted-foreground"
            />
          </div>

          <div class="flex flex-col items-center gap-2">
            <button
              class="flex flex-col bg-stone-50 rounded-md h-32 aspect-[16/9] justify-center items-center cursor-pointer border"
              @click="selectedLayout = 'landscape'"
            >
              <h4 class="font-medium">Landscape</h4>
              <p class="text-sm text-muted-foreground">16:9</p>
            </button>
            <CircleCheck
              v-if="selectedLayout === 'landscape'"
              class="size-6 text-muted-foreground"
            />
          </div>

          <div class="flex flex-col items-center gap-2">
            <button
              class="flex flex-col bg-stone-50 rounded-md w-32 aspect-[9/16] justify-center items-center cursor-pointer border"
              @click="selectedLayout = 'portrait'"
            >
              <h4 class="font-medium">Portrait</h4>
              <p class="text-sm text-muted-foreground">9:16</p>
            </button>
            <CircleCheck
              v-if="selectedLayout === 'portrait'"
              class="size-6 text-muted-foreground"
            />
          </div>
        </div>
      </div>

      <div v-if="!selectedVoiceover">
        <div class="flex items-center justify-between gap-2">
          <span class="">Choose how you want your characters to look</span>
          <Select v-model="selectedCharacter">
            <SelectTrigger class="p-2 text-xs border-none hover:bg-stone-100">
              <SelectValue placeholder="Character" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male" class="text-xs">Male</SelectItem>
              <SelectItem value="female" class="text-xs">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p class="text-sm text-gray-500">Custom characters are coming soon!</p>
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
        <Select v-model="selectedMode">
          <SelectTrigger class="p-2 text-xs border-none hover:bg-stone-100">
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="comic" class="text-xs">Comic Mode</SelectItem>
            <SelectItem value="video" class="text-xs">Video Mode</SelectItem>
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
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <SendHorizonal v-else />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CircleCheck } from "lucide-vue-next";
import { ref } from "vue";
import { toast } from "vue-sonner";
import type {
  Artform,
  StoryLayout,
  StoryMode,
  StoryPayload,
  Voiceover,
} from "~/types";

const emit = defineEmits(["story-generated"]);

const userInput = ref("");
const selectedMode = ref<StoryMode>("comic");
const loading = ref(false);
// State management
const selectedArtform = ref<Artform | null>(null);
const isRewritingNeeded = ref(false);
const isVoiceoverNeeded = ref(false);
const selectedVoiceover = ref<Voiceover | null>(null);
const isSubtitlesNeeded = ref(false);
const selectedLayout = ref<StoryLayout>("square");
const selectedCharacter = ref<"male" | "female" | null>(null);
const { session } = useAuth();

const canGenerate = computed(
  () =>
    userInput.value.trim().length > 0 &&
    selectedArtform.value &&
    selectedMode.value
);

const generateStory = async () => {
  if (!canGenerate.value) return;

  loading.value = true;
  const payload: StoryPayload = {
    input: userInput.value.trim(),
    mode: selectedMode.value,
    artformId: selectedArtform.value!.id,
    isRewritingNeeded: isRewritingNeeded.value,
    isVoiceoverNeeded: isVoiceoverNeeded.value,
    voiceoverName: selectedVoiceover.value?.name,
    isSubtitleNeeded: isSubtitlesNeeded.value,
    layout: selectedLayout.value,
  };

  try {
    const story = await $fetch("/api/generate-story", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.value?.access_token}`,
        "Content-Type": "application/json",
      },
      body: payload,
    });

    emit("story-generated", story);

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
</script>

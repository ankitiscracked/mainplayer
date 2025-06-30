<template>
  <div class="w-[80%] mx-auto p-6">
    <h1 class="text-2xl font-bold mb-6">Settings</h1>
    <div
      v-if="isLoadingSettings"
      class="flex justify-center items-center h-full"
    >
      <Loader2Icon class="w-8 h-8 animate-spin" />
    </div>
    <div v-else class="space-y-6 h-full">
      <div class="bg-white dark:bg-gray-800 rounded-lg">
        <h2 class="text-lg font-semibold mb-4">API Configuration</h2>

        <form @submit.prevent="handleSaveApiKey" class="space-y-4">
          <div>
            <label for="geminiApiKey" class="block text-sm font-medium mb-2">
              Gemini API Key
            </label>
            <div class="relative w-1/2">
              <Input
                id="geminiApiKey"
                v-model="apiKey"
                :type="showApiKey ? 'text' : 'password'"
                class="w-full px-3 py-2 rounded-md pr-10"
                placeholder="Enter your Gemini API key"
              />
              <button
                type="button"
                @click="showApiKey = !showApiKey"
                class="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
              >
                <EyeIcon v-if="!showApiKey" class="h-4 w-4 text-gray-400" />
                <EyeOffIcon v-else class="h-4 w-4 text-gray-400" />
              </button>
            </div>
            <p class="text-xs text-gray-500 mt-1">
              Your API key is encrypted and stored securely
            </p>
          </div>

          <div class="flex justify-between items-center">
            <Button
              type="submit"
              :disabled="isSaving || !apiKey.trim()"
              class="cursor-pointer"
              v-if="!settings?.apiKey"
            >
              Save API Key
              <Loader2Icon v-if="isSaving" class="w-4 h-4 animate-spin ml-2" />
            </Button>

            <Button
              v-if="settings?.apiKey"
              @click="handleRemoveApiKey"
              :disabled="isRemoving"
              class="cursor-pointer"
            >
              Remove Key
              <Loader2Icon
                v-if="isRemoving"
                class="w-4 h-4 animate-spin ml-2"
              />
              <TrashIcon v-else class="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { EyeIcon, EyeOffIcon, Loader2Icon, TrashIcon } from "lucide-vue-next";
import { ref } from "vue";

const {
  settings,
  isLoadingSettings,
  saveApiKey: saveApiKeyMutation,
  isSaving,
  removeApiKey: removeApiKeyMutation,
  isRemoving,
} = useApiKey();

const apiKey = ref("");
const showApiKey = ref(false);

watch(
  () => settings.value,
  (newSettings) => {
    apiKey.value = newSettings?.apiKey ?? "";
  },
  { immediate: true }
);

const handleSaveApiKey = async () => {
  await saveApiKeyMutation({ apiKey: apiKey.value });
};

const handleRemoveApiKey = async () => {
  await removeApiKeyMutation();
};
</script>

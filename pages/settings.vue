<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-2xl font-bold mb-6">Settings</h1>
    
    <div class="space-y-6">
      <div class="bg-white dark:bg-gray-800 rounded-lg border p-6">
        <h2 class="text-lg font-semibold mb-4">API Configuration</h2>
        
        <form @submit.prevent="saveApiKey" class="space-y-4">
          <div>
            <label for="geminiApiKey" class="block text-sm font-medium mb-2">
              Gemini API Key
            </label>
            <div class="relative">
              <input
                id="geminiApiKey"
                v-model="apiKey"
                :type="showApiKey ? 'text' : 'password'"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                placeholder="Enter your Gemini API key"
              />
              <button
                type="button"
                @click="showApiKey = !showApiKey"
                class="absolute inset-y-0 right-0 pr-3 flex items-center"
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
            <button
              type="submit"
              :disabled="saving || !apiKey.trim()"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ saving ? 'Saving...' : 'Save API Key' }}
            </button>
            
            <button
              v-if="hasExistingKey"
              type="button"
              @click="removeApiKey"
              class="px-4 py-2 text-red-600 border border-red-600 rounded-md hover:bg-red-50"
            >
              Remove Key
            </button>
          </div>
        </form>
        
        <div v-if="message" :class="messageClass" class="mt-4 p-3 rounded-md text-sm">
          {{ message }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { EyeIcon, EyeOffIcon } from 'lucide-vue-next'

const { user, getSession } = useAuth()

const apiKey = ref('')
const showApiKey = ref(false)
const saving = ref(false)
const hasExistingKey = ref(false)
const message = ref('')
const messageClass = ref('')

const showMessage = (text: string, type: 'success' | 'error') => {
  message.value = text
  messageClass.value = type === 'success' 
    ? 'bg-green-50 text-green-800 border border-green-200'
    : 'bg-red-50 text-red-800 border border-red-200'
  
  setTimeout(() => {
    message.value = ''
  }, 3000)
}

const loadSettings = async () => {
  if (!user.value) return
  
  try {
    const session = await getSession()
    const { data } = await $fetch('/api/settings', {
      headers: {
        Authorization: `Bearer ${session?.access_token}`
      }
    })
    
    if (data?.hasApiKey) {
      hasExistingKey.value = true
      apiKey.value = '••••••••••••••••' // Show masked version
    }
  } catch (error) {
    console.error('Error loading settings:', error)
  }
}

const saveApiKey = async () => {
  if (!user.value || !apiKey.value.trim()) return
  
  saving.value = true
  
  try {
    const session = await getSession()
    await $fetch('/api/settings', {
      method: 'POST',
      body: { apiKey: apiKey.value },
      headers: {
        Authorization: `Bearer ${session?.access_token}`
      }
    })
    
    hasExistingKey.value = true
    showMessage('API key saved successfully', 'success')
    apiKey.value = '••••••••••••••••'
  } catch (error) {
    showMessage('Failed to save API key', 'error')
    console.error('Error saving API key:', error)
  } finally {
    saving.value = false
  }
}

const removeApiKey = async () => {
  if (!user.value) return
  
  try {
    const session = await getSession()
    await $fetch('/api/settings', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${session?.access_token}`
      }
    })
    
    hasExistingKey.value = false
    apiKey.value = ''
    showMessage('API key removed successfully', 'success')
  } catch (error) {
    showMessage('Failed to remove API key', 'error')
    console.error('Error removing API key:', error)
  }
}

onMounted(() => {
  loadSettings()
})
</script>
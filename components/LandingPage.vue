<template>
  <div class="min-h-screen bg-slate-900 flex items-center justify-center px-4">
    <div class="max-w-4xl mx-auto text-center">
      <!-- Hero Section -->
      <div class="mb-12">
        <h1 class="text-5xl md:text-7xl font-bold text-white mb-6">
          mainplayer
        </h1>
        <p class="text-xl md:text-2xl text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
          turn your life into a story
        </p>
        
        <!-- Features Grid -->
        <div class="grid md:grid-cols-3 gap-8 mb-12 max-w-3xl mx-auto">
          <div class="bg-slate-800/60 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-slate-700">
            <div class="text-3xl mb-4">✨</div>
            <h3 class="font-semibold text-white mb-2">AI-Powered Stories</h3>
            <p class="text-slate-300 text-sm">Turn your thoughts into compelling visual narratives</p>
          </div>
          <div class="bg-slate-800/60 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-slate-700">
            <div class="text-3xl mb-4">🎨</div>
            <h3 class="font-semibold text-white mb-2">Beautiful Imagery</h3>
            <p class="text-slate-300 text-sm">Every story comes with stunning AI-generated visuals</p>
          </div>
          <div class="bg-slate-800/60 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-slate-700">
            <div class="text-3xl mb-4">💾</div>
            <h3 class="font-semibold text-white mb-2">Save & Share</h3>
            <p class="text-slate-300 text-sm">Keep your stories safe and share them with others</p>
          </div>
        </div>
      </div>

      <!-- CTA Section -->
      <div class="bg-slate-800/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-700 max-w-md mx-auto">
        <h2 class="text-2xl font-semibold mb-4 text-white">Ready to begin?</h2>
        <p class="text-slate-300 mb-6">Sign in with Google to start creating your visual stories</p>
        
        <Button 
          @click="handleSignIn"
          :disabled="loading"
          size="lg"
          class="w-full bg-white hover:bg-gray-100 text-slate-900 font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <Loader2 v-if="loading" class="w-5 h-5 mr-2 animate-spin" />
          <svg v-else class="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </Button>
        
        <p class="text-xs text-slate-400 mt-4">
          By signing in, you agree to our terms of service and privacy policy
        </p>
      </div>
      
      <!-- Footer -->
      <div class="mt-12 text-slate-400 text-sm">
        <p>&copy; 2024 mainplayer. Turn your life into a story.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

const { signInWithGoogle } = useAuth()
const loading = ref(false)

const handleSignIn = async () => {
  loading.value = true
  try {
    await signInWithGoogle()
  } catch (error) {
    console.error('Sign in error:', error)
    toast.error('Sign in failed', {
      description: 'Please try again or check your internet connection.'
    })
  } finally {
    loading.value = false
  }
}
</script>
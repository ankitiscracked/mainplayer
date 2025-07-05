<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Admin Login
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Sign in to access the admin dashboard
        </p>
      </div>
      
      <div class="mt-8 space-y-6">
        <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {{ error }}
        </div>
        
        <div>
          <Button 
            @click="handleGoogleLogin" 
            :disabled="loading"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <span v-if="loading">Signing in...</span>
            <span v-else>Sign in with Google</span>
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  login: []
}>();

const { signInWithGoogle } = useAuth();
const loading = ref(false);
const error = ref('');

const handleGoogleLogin = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    await signInWithGoogle();
    emit('login');
  } catch (err) {
    error.value = 'Failed to sign in. Please try again.';
    console.error('Login error:', err);
  } finally {
    loading.value = false;
  }
};
</script>
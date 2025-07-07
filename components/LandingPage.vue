<template>
  <div class="w-full">
    <!-- Hero Section with Background Images -->
    <div class="relative h-screen w-full overflow-hidden">
      <!-- Background Images -->
      <div class="absolute inset-0 z-0">
        <div
          v-for="(image, index) in backgroundImages"
          :key="index"
          class="absolute inset-0 bg-cover bg-center transition-opacity duration-2000"
          :style="{ backgroundImage: `url(${image})` }"
          :class="{
            'opacity-100': currentImageIndex === index,
            'opacity-0': currentImageIndex !== index,
          }"
        />
      </div>

      <!-- Radial Gradient Overlay -->
      <div
        class="absolute inset-0 z-10"
        style="
          background: radial-gradient(
            ellipse at center,
            rgba(0, 0, 0, 0.95) 0%,
            rgba(0, 0, 0, 0.9) 15%,
            rgba(0, 0, 0, 0.75) 35%,
            rgba(0, 0, 0, 0.5) 55%,
            rgba(0, 0, 0, 0.25) 75%,
            rgba(0, 0, 0, 0.1) 90%,
            transparent 100%
          );
        "
      />

      <!-- Hero Content -->
      <div
        class="relative z-20 flex flex-col gap-1 items-center justify-center h-full text-white text-center px-8"
      >
        <div class="flex items-center justify-center gap-4">
          <img src="/assets/mainplayer_logo.png" class="w-10 h-10 rounded-lg" />
          <h1 class="text-3xl md:text-5xl font-semibold">mainplayer</h1>
        </div>
        <p class="text-xl md:text-lg mb-8 font-light opacity-70">
          turn your life into a story
        </p>

        <Button
          @click="handleSignIn"
          :disabled="loading"
          class="bg-white text-black hover:bg-gray-200 px-8 py-3 text-sm opacity-90"
        >
          <Loader2 v-if="loading" class="w-5 h-5 mr-2 animate-spin" />
          <svg v-else class="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </Button>
      </div>
    </div>

    <!-- Regular Content Sections (will push background up as you scroll) -->
    <div class="bg-white text-gray-900">
      <!-- Features Section -->
      <div class="py-20 px-8">
        <div class="max-w-4xl mx-auto text-center">
          <h2 class="text-4xl font-bold mb-12 text-gray-900">
            Why Choose mainplayer?
          </h2>
          <div class="grid md:grid-cols-3 gap-8">
            <div
              class="bg-gray-50 rounded-xl p-8 border border-gray-200 shadow-sm"
            >
              <div class="text-5xl mb-6">✨</div>
              <h3 class="text-2xl font-semibold mb-4 text-gray-900">
                AI-Powered Stories
              </h3>
              <p class="text-lg text-gray-600">
                Transform your thoughts and experiences into compelling visual
                narratives using cutting-edge artificial intelligence.
              </p>
            </div>
            <div
              class="bg-gray-50 rounded-xl p-8 border border-gray-200 shadow-sm"
            >
              <div class="text-5xl mb-6">🎨</div>
              <h3 class="text-2xl font-semibold mb-4 text-gray-900">
                Beautiful Imagery
              </h3>
              <p class="text-lg text-gray-600">
                Every story comes with stunning AI-generated visuals that bring
                your narratives to life in vivid detail.
              </p>
            </div>
            <div
              class="bg-gray-50 rounded-xl p-8 border border-gray-200 shadow-sm"
            >
              <div class="text-5xl mb-6">💾</div>
              <h3 class="text-2xl font-semibold mb-4 text-gray-900">
                Save & Share
              </h3>
              <p class="text-lg text-gray-600">
                Keep your stories safe in the cloud and share them with friends,
                family, or the world.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- How It Works Section -->
      <div class="py-20 px-8 bg-gray-50">
        <div class="max-w-4xl mx-auto text-center">
          <h2 class="text-4xl font-bold mb-12 text-gray-900">How It Works</h2>
          <div class="space-y-12">
            <div class="flex items-center justify-center">
              <div
                class="bg-white rounded-xl p-8 border border-gray-200 shadow-sm max-w-2xl"
              >
                <div class="text-4xl mb-4">1️⃣</div>
                <h3 class="text-2xl font-semibold mb-4 text-gray-900">
                  Share Your Story
                </h3>
                <p class="text-lg text-gray-600">
                  Tell us about your day, your dreams, your experiences. Just
                  type what's on your mind.
                </p>
              </div>
            </div>
            <div class="flex items-center justify-center">
              <div
                class="bg-white rounded-xl p-8 border border-gray-200 shadow-sm max-w-2xl"
              >
                <div class="text-4xl mb-4">2️⃣</div>
                <h3 class="text-2xl font-semibold mb-4 text-gray-900">
                  AI Creates Magic
                </h3>
                <p class="text-lg text-gray-600">
                  Our AI transforms your words into a beautiful visual story
                  with images and narrative.
                </p>
              </div>
            </div>
            <div class="flex items-center justify-center">
              <div
                class="bg-white rounded-xl p-8 border border-gray-200 shadow-sm max-w-2xl"
              >
                <div class="text-4xl mb-4">3️⃣</div>
                <h3 class="text-2xl font-semibold mb-4 text-gray-900">
                  Enjoy & Share
                </h3>
                <p class="text-lg text-gray-600">
                  View your personalized story and share it with the world or
                  keep it as a personal memory.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="py-12 px-8 text-center bg-gray-900 text-white">
        <div class="max-w-4xl mx-auto">
          <p class="text-sm opacity-60">
            &copy; 2024 mainplayer. Turn your life into a story.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-vue-next";
import { toast } from "vue-sonner";
import { ref, onMounted, onUnmounted } from "vue";

const { signInWithGoogle } = useAuth();
const loading = ref(false);

// Background images for landing page
const backgroundImages = ref([
  "https://pub-3de922b242e04601873d668b4353f682.r2.dev/landing_1.png",
  "https://pub-3de922b242e04601873d668b4353f682.r2.dev/landing_2.png",
  "https://pub-3de922b242e04601873d668b4353f682.r2.dev/landing_3.png",
  "https://pub-3de922b242e04601873d668b4353f682.r2.dev/landing_4.png",
  "https://pub-3de922b242e04601873d668b4353f682.r2.dev/landing_5.png",
]);

const currentImageIndex = ref(0);
let imageInterval: NodeJS.Timeout | null = null;

// Image rotation logic
onMounted(() => {
  imageInterval = setInterval(() => {
    currentImageIndex.value =
      (currentImageIndex.value + 1) % backgroundImages.value.length;
  }, 5000);
});

onUnmounted(() => {
  if (imageInterval) {
    clearInterval(imageInterval);
  }
});

const handleSignIn = async () => {
  loading.value = true;
  try {
    await signInWithGoogle();
  } catch (error) {
    console.error("Sign in error:", error);
    toast.error("Sign in failed", {
      description: "Please try again or check your internet connection.",
    });
  } finally {
    loading.value = false;
  }
};
</script>

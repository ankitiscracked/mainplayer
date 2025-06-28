<template>
  <div
    style="display: flex; height: 100%; width: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); position: relative;"
  >
    <!-- Background image if available -->
    <img
      v-if="props.imageUrl"
      :src="props.imageUrl"
      style="width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0; opacity: 0.3;"
      alt="Story background"
    />
    
    <!-- Content overlay -->
    <div
      style="position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 60px; width: 100%; text-align: center; background: rgba(0, 0, 0, 0.4);"
    >
      <!-- Title -->
      <h1
        style="font-size: 56px; font-weight: bold; color: white; margin-bottom: 20px; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8); line-height: 1.2; max-width: 90%;"
      >
        {{ props.title }}
      </h1>
      
      <!-- Theme badge -->
      <div
        style="background: rgba(255, 255, 255, 0.9); color: #333; padding: 12px 24px; border-radius: 24px; font-size: 24px; font-weight: 600; text-transform: capitalize; margin-bottom: 20px;"
      >
        {{ props.theme }} Story
      </div>
      
      <!-- Branding -->
      <div
        style="color: rgba(255, 255, 255, 0.8); font-size: 20px; font-weight: 500;"
      >
        MainPlayer Stories
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string;
  theme?: string;
  imageUrl?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Story Title',
  theme: 'story',
  imageUrl: undefined,
});
</script>
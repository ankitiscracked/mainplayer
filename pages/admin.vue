<template>
  <div class="min-h-screen bg-gray-50">
    <AdminLogin v-if="!isAdminLoggedIn" @login="handleLogin" />
    <AdminDashboard v-else />
  </div>
</template>

<script setup lang="ts">
import AdminLogin from '~/components/AdminLogin.vue';
import AdminDashboard from '~/components/AdminDashboard.vue';

definePageMeta({
  layout: false,
});

const { user, session, loading, initialize, setupAuthListener } = useAuth();
const isAdminLoggedIn = ref(false);

const checkAdminAccess = () => {
  if (!user.value || !session.value) {
    isAdminLoggedIn.value = false;
    return;
  }

  // Check for is_admin custom claim in the JWT token
  const token = session.value.access_token;
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      isAdminLoggedIn.value = payload.is_admin === true;
    } catch (error) {
      console.error('Error parsing JWT token:', error);
      isAdminLoggedIn.value = false;
    }
  } else {
    isAdminLoggedIn.value = false;
  }
};

const handleLogin = () => {
  checkAdminAccess();
};

onMounted(async () => {
  await initialize();
  setupAuthListener();
  checkAdminAccess();
});

watch([user, session], () => {
  checkAdminAccess();
});
</script>
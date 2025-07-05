<template>
  <div class="min-h-screen bg-white">
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <h1 class="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <Button @click="handleSignOut" variant="outline">
          Sign Out
        </Button>
      </div>
    </header>
    
    <main class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0">
        <div class="border-4 border-dashed border-gray-200 rounded-lg p-8">
          <div class="text-center">
            <h2 class="text-2xl font-semibold text-gray-900 mb-4">
              Welcome to the Admin Dashboard
            </h2>
            <p class="text-gray-600 mb-8">
              You have successfully authenticated as an admin user. This is where you can manage your application.
            </p>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div class="bg-blue-50 p-6 rounded-lg">
                <h3 class="text-lg font-semibold text-blue-900 mb-2">User Management</h3>
                <p class="text-blue-700">Manage user accounts and permissions</p>
              </div>
              
              <div class="bg-green-50 p-6 rounded-lg">
                <h3 class="text-lg font-semibold text-green-900 mb-2">Story Analytics</h3>
                <p class="text-green-700">View story generation metrics and usage</p>
              </div>
              
              <div class="bg-purple-50 p-6 rounded-lg">
                <h3 class="text-lg font-semibold text-purple-900 mb-2">System Settings</h3>
                <p class="text-purple-700">Configure application settings and features</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const { signOut } = useAuth();

const handleSignOut = async () => {
  await signOut();
};
</script>
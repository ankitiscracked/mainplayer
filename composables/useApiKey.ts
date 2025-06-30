import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { toast } from "vue-sonner";

interface ApiKeyData {
  apiKey: string;
}

export const useApiKey = () => {
  const queryClient = useQueryClient();
  const { user, session } = useAuth();

  // Fetch API key settings
  const { data: settings, isLoading: isLoadingSettings } = useQuery({
    queryKey: ["apiKey", user.value?.id],
    queryFn: async (): Promise<ApiKeyData> => {
      return await $fetch("/api/settings", {
        headers: {
          Authorization: `Bearer ${session.value?.access_token}`,
        },
      });
    },
    enabled: !!user.value,
  });

  // Save/Update API key mutation
  const { mutateAsync: saveApiKey, isPending: isSaving } = useMutation({
    mutationFn: async (apiKeyData: ApiKeyData) => {
      return await $fetch("/api/settings", {
        method: "POST",
        body: apiKeyData,
        headers: {
          Authorization: `Bearer ${session.value?.access_token}`,
        },
      });
    },
    onSuccess: () => {
      toast.success("API key saved successfully");
      queryClient.invalidateQueries({ queryKey: ["apiKey", user.value?.id] });
    },
    onError: (error) => {
      toast.error("Failed to save API key");
      console.error(error);
    },
  });

  // Remove API key mutation
  const { mutateAsync: removeApiKey, isPending: isRemoving } = useMutation({
    mutationFn: async () => {
      return await $fetch("/api/settings", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.value?.access_token}`,
        },
      });
    },
    onSuccess: () => {
      toast.success("API key removed successfully");
      queryClient.invalidateQueries({ queryKey: ["apiKey", user.value?.id] });
    },
    onError: (error) => {
      toast.error("Failed to remove API key");
      console.error(error);
    },
  });

  return {
    // Query data
    settings,
    isLoadingSettings,

    // Mutations
    saveApiKey,
    isSaving,

    removeApiKey,
    isRemoving,
  };
};

import { profileService } from "@/services/profileService";
import type { ProfileMultipartRequest } from "@/types/profile";
import type { SupportedLocale } from "@/i18n";
import { useI18nStore } from "@/stores/i18nStores";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed } from "vue";

export const profileKeys = {
  all: ["profile"] as const,
  // * `locale` di key biar tiap bahasa punya cache sendiri (field terjemahan di-resolve backend)
  detail: (locale: SupportedLocale) => [...profileKeys.all, locale] as const,
};

// * Dipakai banyak komponen sekaligus (Home, About, Contact, Socials, Footer) - TanStack Query
// nge-dedupe request-nya, jadi cuma 1 fetch per locale.
export const useProfileQuery = () => {
  const i18nStore = useI18nStore();

  return useQuery({
    queryKey: computed(() => profileKeys.detail(i18nStore.currentLocale)),
    queryFn: () => profileService.getProfile(),
    select: (response) => response.data,
    staleTime: 5 * 60 * 1000,
  });
};

export const useProfileUpdateMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ProfileMultipartRequest) => profileService.updateProfile(request),
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: profileKeys.all, refetchType: "all" });
    },
  });
};

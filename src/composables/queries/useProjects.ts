import { projectService } from "@/services/projectService";
import type {
  ProjectMultipartRequest,
  ProjectQueryParams,
  ProjectRequest,
  UpdateProjectMultipartRequest,
} from "@/types/project";
import type { SupportedLocale } from "@/i18n";
import { useI18nStore } from "@/stores/i18nStores";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";

export const projectKeys = {
  all: ["projects"] as const,
  lists: () => [...projectKeys.all, "list"] as const,
  // * `locale` wajib di sini biar tiap locale punya cache & fetch sendiri-sendiri.
  // Key buat invalidateQueries (lists()/detail() tanpa locale) tetep match semua locale
  // karena TanStack Query nge-match queryKey secara prefix.
  list: (params: ProjectQueryParams, locale: SupportedLocale) =>
    [...projectKeys.lists(), params, locale] as const,
  details: () => [...projectKeys.all, "detail"] as const,
  detail: (id: string, locale?: SupportedLocale) =>
    locale
      ? ([...projectKeys.details(), id, locale] as const)
      : ([...projectKeys.details(), id] as const),
};

export const useProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newProjectData: ProjectRequest) => {
      return projectService.createProject(newProjectData);
    },
    // * `refetchType: "all"` - lihat komentar panjang di useDeleteProjectMutation().
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: projectKeys.lists(),
        refetchType: "all",
      });
    },
  });
};

export const useProjectMultipartMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newProjectData: ProjectMultipartRequest) => {
      return projectService.createProjectMultipart(newProjectData);
    },
    // * `refetchType: "all"` - lihat komentar panjang di useDeleteProjectMutation().
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: projectKeys.lists(),
        refetchType: "all",
      });
    },
  });
};

export const useProjectsQuery = (params: MaybeRefOrGetter<ProjectQueryParams>) => {
  const i18nStore = useI18nStore();

  return useQuery({
    queryKey: computed(() => projectKeys.list(toValue(params), i18nStore.currentLocale)),
    queryFn: () => {
      return projectService.getProjects(toValue(params));
    },
  });
};

// * Infinite scroll (halaman Projects publik): `page` di params diabaikan, diatur pageParam.
// Key tetap di bawah lists() biar ikut ke-invalidate bareng list biasa.
export const useInfiniteProjectsQuery = (params: MaybeRefOrGetter<ProjectQueryParams>) => {
  const i18nStore = useI18nStore();

  return useInfiniteQuery({
    queryKey: computed(
      () => [...projectKeys.lists(), "infinite", toValue(params), i18nStore.currentLocale] as const,
    ),
    queryFn: ({ pageParam }) => projectService.getProjects({ ...toValue(params), page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage ? lastPage.pagination.currentPage + 1 : undefined,
  });
};

export const useProjectQuery = (id: MaybeRefOrGetter<string>) => {
  const i18nStore = useI18nStore();

  return useQuery({
    queryKey: computed(() => projectKeys.detail(toValue(id), i18nStore.currentLocale)),
    queryFn: () => {
      return projectService.getProject(toValue(id));
    },
  });
};

export const useProjectUpdateMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProjectRequest }) => {
      return projectService.updateProject({ id, data });
    },
    // * `refetchType: "all"` - lihat komentar panjang di useDeleteProjectMutation().
    onSuccess: (_data, variables) => {
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.detail(variables.id),
          refetchType: "all",
        }),
        queryClient.invalidateQueries({ queryKey: projectKeys.lists(), refetchType: "all" }),
      ]);
    },
  });
};

export const useProjectUpdateMultipartMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProjectMultipartRequest) => {
      return projectService.updateProjectMultipart(data);
    },
    // * `refetchType: "all"` - lihat komentar panjang di useDeleteProjectMutation().
    onSuccess: (_data, variables) => {
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.detail(variables.id),
          refetchType: "all",
        }),
        queryClient.invalidateQueries({ queryKey: projectKeys.lists(), refetchType: "all" }),
      ]);
    },
  });
};

export const useProjectPinMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, pinned }: { id: string; pinned: boolean }) => {
      return projectService.setProjectPinned(id, pinned);
    },
    // * `refetchType: "all"` - lihat komentar panjang di useDeleteProjectMutation().
    onSuccess: (_data, variables) => {
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.detail(variables.id),
          refetchType: "all",
        }),
        queryClient.invalidateQueries({ queryKey: projectKeys.lists(), refetchType: "all" }),
      ]);
    },
  });
};

export const useDeleteProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      return projectService.deleteProject(id);
    },
    // * Sengaja di-`return` (bukan fire-and-forget) - TanStack Query nunggu promise ini
    // kelar sebelum mutateAsync() resolve, jadi caller (mis. ProjectListView.vue) baru
    // nganggep "delete selesai" pas list query BENERAN udah ke-refetch, bukan pas
    // invalidateQueries() cuma di-trigger. Tanpa ini, UI yang gantungin deleting-state ke
    // mutateAsync() (buat nyembunyiin spinner/disable tombol) bakal nyembunyiin loading-nya
    // duluan sebelum grid sempet re-render tanpa item yang baru kehapus.
    //
    // * `refetchType: "all"` - defaultnya invalidateQueries() cuma REFETCH query yang lagi
    // "active" (ada observer/komponen yang mount & pake queryKey itu SAAT INI). Query yang
    // lagi "inactive" (mis. list query pas kita masih di FormView, belum balik ke
    // ProjectListView) cuma ditandain stale TANPA beneran di-refetch - baru kefetch ulang pas
    // komponennya mount lagi nanti. Efeknya: promise di atas resolve INSTAN buat query yang
    // inactive (gak ada yang beneran ditunggu), terus pas ProjectListView mount balik, dia
    // sempet nampilin data lama dari cache dulu (isLoading udah false karena ada cache),
    // baru diam-diam refetch di background & tiba-tiba ganti - persis "data lama dulu, abis
    // itu keedit/kehapus/muncul tanpa loading" yang dikeluh user. `refetchType: "all"`
    // maksa TanStack beneran refetch (dan promise-nya BENERAN ditunggu) walau query-nya lagi
    // inactive, jadi cache-nya udah fresh SEBELUM kita pindah halaman/`router.push`.
    onSuccess: (_data, id) => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: projectKeys.detail(id), refetchType: "all" }),
        queryClient.invalidateQueries({ queryKey: projectKeys.lists(), refetchType: "all" }),
      ]);
    },
  });
};

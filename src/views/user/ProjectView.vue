<script setup lang="ts">
import { computed, ref, useTemplateRef, watch, watchEffect } from "vue";
import { refDebounced, useIntersectionObserver } from "@vueuse/core";
import { useInfiniteProjectsQuery, useProjectsQuery } from "@/composables/queries/useProjects";
import type { ProjectQueryParams } from "@/types/project";
import PinnedProjectCard from "@/components/user/PinnedProjectCard.vue";
import ProjectPlaceholder from "@/components/user/ProjectPlaceholder.vue";
import AppTechStackList from "@/components/shared/AppTechStackList.vue";
import ProjectQuickLinks from "@/components/user/ProjectQuickLinks.vue";
import StatusDot from "@/components/user/StatusDot.vue";
import AppError from "@/components/shared/AppError.vue";
import AppSorting from "@/components/shared/AppSorting.vue";
import AppAdvancedFilters from "@/components/shared/AppAdvancedFilters.vue";
import { advancedFilterDefaults, getFilterFields } from "@/utils/advancedFilters";
import AppButton from "@/components/shared/AppButton.vue";
import { Search as IconSearch } from "@lucide/vue";
import { fadeUp, staggerDelay } from "@/composables/useMotionPresets";
import { useT } from "@/composables/useT";
import { useQuerySync } from "@/composables/useQuerySync";
import { useLocalizedPath } from "@/composables/useLocalizedPath";
import { formatEnumLabel, sortPinned } from "@/utils/project";

// * Namespace translation buat view ini, ikutin path file JSON-nya:
// src/locales/<locale>/views/user/ProjectView.json
const t = useT("views.user.ProjectView");
const tCard = useT("components.user.PinnedProjectCard");
const { withLocale } = useLocalizedPath();

const queryParams = ref<ProjectQueryParams>({
  ...advancedFilterDefaults("projects"),
  page: 1,
  size: 12,
  search: "",
  sortBy: ["createdAt"],
  sortDir: ["desc"],
});

// * Sinkronin queryParams <-> URL query string SEBELUM bikin ref UI di bawah,
// biar ref-nya ke-seed dari value yang udah di-override sama URL awal.
useQuerySync(queryParams, { persistFilters: { resource: "projects" } });

const searchInput = ref(queryParams.value.search ?? "");
const debouncedSearch = refDebounced(searchInput, 500);

watch(debouncedSearch, (newVal) => {
  queryParams.value.search = newVal;
  queryParams.value.page = 1;
});

const filterKeys = getFilterFields("projects").map(({ key }) => key);
const isFiltering = computed(() => {
  const params = queryParams.value as Record<string, unknown>;
  return (
    Boolean(queryParams.value.search?.trim()) ||
    filterKeys.some(
      (key) => params[key] !== undefined && params[key] !== null && params[key] !== "",
    )
  );
});

// * Tanpa search/filter: pinned tampil besar di atas, katalog di bawahnya tanpa pinned (biar gak
// dobel). Pakai search/filter: satu daftar hasil, pinned ikut di dalamnya.
const showPinned = computed(() => !isFiltering.value);
const { data: pinnedResponse, isLoading: isPinnedLoading } = useProjectsQuery({
  page: 1,
  size: 6,
  pinned: true,
});
const pinned = computed(() => sortPinned(pinnedResponse.value?.data ?? []));

// * Infinite scroll: `page` di queryParams diabaikan (diatur useInfiniteQuery)
const listParams = computed<ProjectQueryParams>(() => {
  const params = { ...queryParams.value, page: undefined };
  return isFiltering.value ? params : { ...params, pinned: false };
});
const {
  data: listData,
  isLoading,
  isError,
  error,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
} = useInfiniteProjectsQuery(listParams);
const projects = computed(() => listData.value?.pages.flatMap((page) => page.data) ?? []);
const total = computed(() => listData.value?.pages[0]?.pagination.total ?? 0);

const loadMore = () => {
  if (hasNextPage.value && !isFetchingNextPage.value) fetchNextPage();
};

// * Sentinel di bawah daftar: masuk viewport (dengan margin) -> muat halaman berikutnya.
// Berhenti otomatis kalau muat terakhir gagal, biar gak spam request; tombol tetap ada.
// Dicek ulang tiap selesai muat: sentinel yang masih terlihat (layar tinggi) lanjut muat lagi.
const sentinel = useTemplateRef<HTMLElement>("sentinel");
const isSentinelVisible = ref(false);
useIntersectionObserver(
  sentinel,
  ([entry]) => {
    isSentinelVisible.value = entry?.isIntersecting ?? false;
  },
  { rootMargin: "600px 0px" },
);
watchEffect(() => {
  if (isSentinelVisible.value && !isFetchNextPageError.value) loadMore();
});

// * Grid pinned: 2 & 4 kartu = 2 kolom, selebihnya 3 kolom - kartu selalu sama tinggi
const pinnedGridClass = computed(() => {
  const count = pinned.value.length;
  if (count === 1) return "grid-cols-1";
  if (count === 2 || count === 4) return "md:grid-cols-2";
  return "md:grid-cols-2 lg:grid-cols-3";
});
const pinnedExcerpt = computed(() => [1, 2, 4].includes(pinned.value.length));

const clearFilters = () => {
  const next: Record<string, unknown> = { ...queryParams.value, page: 1, search: "" };
  for (const key of filterKeys) next[key] = undefined;
  queryParams.value = next as ProjectQueryParams;
  searchInput.value = "";
};
</script>

<template>
  <section class="mt-8 mb-20 md:mt-12">
    <div class="flex flex-col gap-6 mb-10 md:flex-row md:items-end md:justify-between">
      <div class="flex-1 min-w-0">
        <h1 class="mb-4 text-3xl font-extrabold md:text-5xl text-content">{{ t("title") }}</h1>
        <p class="max-w-2xl text-lg text-content/80">
          {{ t("subtitle") }}
        </p>
      </div>

      <div class="flex items-center w-full gap-2 md:w-auto shrink-0">
        <label class="relative flex-1 min-w-0 sm:w-64 md:flex-none group">
          <span class="sr-only">{{ t("searchLabel") }}</span>
          <span
            class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-content/60 group-focus-within:text-primary"
          >
            <IconSearch class="w-5 h-5" aria-hidden="true" />
          </span>
          <input
            v-model="searchInput"
            type="search"
            :placeholder="t('searchPlaceholder')"
            class="w-full pl-10 pr-4 py-2.5 bg-surface/50 border border-border/50 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 transition-colors text-content placeholder:text-content/50"
          />
        </label>

        <AppSorting v-model="queryParams" resource="projects" compact />
      </div>
    </div>

    <AppAdvancedFilters v-model="queryParams" resource="projects" />

    <!-- * Pinned: tampil besar selama tidak ada search/filter, di halaman pertama -->
    <section
      v-if="showPinned && (isPinnedLoading || pinned.length)"
      aria-labelledby="pinned-title"
      class="mt-10 mb-16"
    >
      <h2 id="pinned-title" class="mb-6 text-2xl font-bold md:text-3xl text-content">
        {{ t("pinnedTitle") }}
      </h2>
      <div v-if="isPinnedLoading" class="grid gap-6 md:grid-cols-2" aria-hidden="true">
        <div v-for="i in 2" :key="i" class="h-80 rounded-2xl bg-surface/50 animate-pulse"></div>
      </div>
      <ul v-else class="grid grid-cols-1 gap-6" :class="pinnedGridClass">
        <li
          v-for="(project, index) in pinned"
          :key="project.id"
          v-motion="fadeUp(staggerDelay(index))"
          class="min-w-0"
        >
          <PinnedProjectCard :project="project" :excerpt="pinnedExcerpt" :eager="index < 2" />
        </li>
      </ul>
    </section>

    <section :aria-labelledby="showPinned && pinned.length ? 'catalogue-title' : undefined">
      <h2
        v-if="showPinned && pinned.length"
        id="catalogue-title"
        class="mb-3 text-2xl font-bold md:text-3xl text-content"
      >
        {{ t("catalogueTitle") }}
      </h2>

      <p v-if="listData" class="mb-3 text-sm tabular-nums text-content/70" aria-live="polite">
        {{
          isFiltering ? t("resultCount", { count: total }) : t("catalogueCount", { count: total })
        }}
        <button
          v-if="isFiltering"
          type="button"
          class="ml-3 font-semibold rounded-md text-primary hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
          @click="clearFilters"
        >
          {{ t("clearFilters") }}
        </button>
      </p>

      <AppError
        v-if="isError && !projects.length"
        :title="t('errorLoad')"
        :message="error?.message"
      />

      <div v-else-if="isLoading" class="space-y-2" aria-hidden="true">
        <div v-for="i in 6" :key="i" class="h-20 rounded-xl bg-surface/50 animate-pulse"></div>
      </div>

      <div
        v-else-if="!projects.length"
        v-motion="fadeUp()"
        class="py-16 text-center border border-dashed rounded-2xl border-border/50 text-content/70"
      >
        <IconSearch class="w-12 h-12 mx-auto mb-4 opacity-30" aria-hidden="true" />
        <p class="text-lg font-medium">{{ t("empty.title") }}</p>
        <p class="text-sm">{{ t("empty.subtitle") }}</p>
      </div>

      <template v-else>
        <!-- * Katalog: baris thumbnail · nama + jenis + logo stack · status -->
        <ol
          class="overflow-hidden border divide-y rounded-2xl border-border/30 divide-border/30 bg-surface/20"
        >
          <li
            v-for="project in projects"
            :key="project.id"
            class="relative grid grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)_auto] gap-3 sm:gap-5 items-center p-3 sm:px-5 sm:py-4 transition-colors group hover:bg-surface/60"
          >
            <div class="relative overflow-hidden aspect-video rounded-lg bg-surface">
              <img
                v-if="project.imageUrls?.[0]"
                :src="project.imageUrls[0]"
                :alt="tCard('imageAlt', { name: project.name })"
                loading="lazy"
                decoding="async"
                class="absolute inset-0 object-contain w-full h-full"
              />
              <ProjectPlaceholder v-else :project="project" size="sm" />
            </div>
            <div class="min-w-0">
              <h3
                class="text-base font-bold leading-snug wrap-break-word transition-colors sm:text-lg text-content group-hover:text-primary"
              >
                <!-- * Stretched link: seluruh baris bisa diklik, link cepat & logo duduk di atasnya -->
                <RouterLink
                  :to="withLocale(`/projects/${project.id}`)"
                  class="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
                >
                  {{ project.name }}
                </RouterLink>
              </h3>
              <p v-if="project.projectTypes.length" class="mt-0.5 text-sm truncate text-content/70">
                {{ project.projectTypes.map(formatEnumLabel).join(" · ") }}
              </p>
              <AppTechStackList
                :tech-stack="project.techStack"
                size="sm"
                :max="8"
                class="relative z-10 mt-2 gap-1.5! w-fit max-w-full"
              />
              <!-- * Mobile: status & link cepat pindah ke bawah (kolom kanan cuma muncul mulai sm) -->
              <div class="flex items-center justify-between gap-2 mt-2 sm:hidden">
                <span
                  class="inline-flex items-center gap-1.5 text-xs font-semibold text-content/75"
                >
                  <StatusDot :project="project" />
                  {{ tCard(`status.${project.status}`) }}
                </span>
                <ProjectQuickLinks :project="project" />
              </div>
            </div>
            <div class="flex-col items-end hidden gap-1 sm:flex">
              <span
                class="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-content/80"
              >
                <StatusDot :project="project" />
                {{ tCard(`status.${project.status}`) }}
              </span>
              <ProjectQuickLinks :project="project" class="-mr-2" />
            </div>
          </li>
        </ol>

        <!-- * Infinite scroll: sentinel memicu muat otomatis; tombol untuk keyboard/screen reader
             dan untuk coba lagi kalau gagal -->
        <div ref="sentinel" class="flex flex-col items-center gap-3 mt-8">
          <p v-if="isFetchNextPageError" class="text-sm text-danger" role="alert">
            {{ t("loadMoreError") }}
          </p>
          <AppButton
            v-if="hasNextPage"
            variant="secondary"
            size="md"
            :disabled="isFetchingNextPage"
            @click="loadMore"
          >
            {{ isFetchingNextPage ? t("loadingMore") : t("loadMore") }}
          </AppButton>
          <p v-else-if="projects.length > 12" class="text-sm text-content/60">
            {{ t("allLoaded", { count: total }) }}
          </p>
        </div>
      </template>
    </section>
  </section>
</template>

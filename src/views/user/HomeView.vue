<script setup lang="ts">
import { useProjectsQuery } from "@/composables/queries/useProjects";
// import { useBlogsQuery } from "@/composables/queries/useBlogs";
import SocialsWidget from "@/components/user/SocialsWidget.vue";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useSecretTap } from "@/composables/useSecretTap";
import type { ProjectQueryParams } from "@/types/project";
// import type { BlogQueryParams } from "@/types/blog";
import AppSkeleton from "@/components/shared/AppSkeleton.vue";
import AppError from "@/components/shared/AppError.vue";
import AppButton from "@/components/shared/AppButton.vue";
// import BlogCard from "@/components/user/BlogCard.vue";
import PinnedProjectCard from "@/components/user/PinnedProjectCard.vue";
import {
  ArrowRight as IconArrowRight,
  Download as IconDownload,
  Eye as IconEye,
} from "@lucide/vue";
import { useCvFile } from "@/composables/useCvFile";
import { sortPinned } from "@/utils/project";
import { fadeUp, staggerDelay } from "@/composables/useMotionPresets";
import { useT } from "@/composables/useT";
import { useLocalizedPath } from "@/composables/useLocalizedPath";
import { useProfileQuery } from "@/composables/queries/useProfile";

// * Namespace translation buat view ini, ikutin path file JSON-nya:
// src/locales/<locale>/views/user/HomeView.json
const t = useT("views.user.HomeView");
const { withLocale } = useLocalizedPath();

// const blogQueryParams = ref<BlogQueryParams>({ page: 1, size: 4 });
// const {
//   data: blogResponse,
//   isLoading: isBlogLoading,
//   isError: isBlogError,
//   error: blogError,
// } = useBlogsQuery(blogQueryParams);

// * Mode page backend selalu naruh project yang di-pin paling atas (pinnedAt desc), lalu sisanya
// project terbaru. Ambil 6 biar pinned yang paling awal di-pin tetap kebagian, lalu tampilkan 3.
// Belum ada yang di-pin -> otomatis 3 project terbaru.
const projectQueryParams = ref<ProjectQueryParams>({ page: 1, size: 6 });
const {
  data: projectResponse,
  isLoading: isProjectLoading,
  isError: isProjectError,
  error: projectError,
} = useProjectsQuery(projectQueryParams);
const pinnedProjects = computed(() =>
  sortPinned((projectResponse.value?.data ?? []).filter((project) => project.pinned)),
);
const hasPinned = computed(() => pinnedProjects.value.length > 0);
const shownProjects = computed(() =>
  (hasPinned.value ? pinnedProjects.value : (projectResponse.value?.data ?? [])).slice(0, 3),
);

// * Ke admin: tap foto profil 5x beruntun buat ke halaman
// login admin, tanpa nambah tombol/link admin yang keliatan di UI publik.
const router = useRouter();
const { handleTap: handleAvatarTap } = useSecretTap(() => {
  router.push({ name: "AdminLogin" });
});

// * Konten hero (nama, role, deskripsi, foto, CV) diatur dari admin lewat GET /profile
const { data: profile, isLoading: isProfileLoading } = useProfileQuery();
// * Foto statis dipakai selama profile belum punya avatar dari admin
const DEFAULT_AVATAR = "/images/profile.jpg";

const { cvUrl, view: viewCv, download: downloadCv } = useCvFile();
</script>

<template>
  <!-- * Pake motion jadi harus punya 1 root element aja -->
  <div>
    <section class="p-6 mt-8 rounded-3xl bg-surface/30 md:mt-12 md:p-10">
      <div class="flex flex-col-reverse items-center justify-between gap-10 md:flex-row">
        <div>
          <div v-if="isProfileLoading" class="space-y-4 animate-pulse" aria-hidden="true">
            <div class="w-64 h-8 rounded-lg bg-surface"></div>
            <div class="h-14 rounded-lg w-80 bg-surface"></div>
            <div class="w-full max-w-2xl h-24 rounded-lg bg-surface"></div>
          </div>
          <template v-else-if="profile">
            <h1 class="mb-2 text-lg font-semibold leading-tight md:text-3xl text-content">
              {{ t("hero.greeting") }}
              <strong class="font-bold text-primary">{{ profile.displayName }}</strong>
            </h1>
            <!-- * Gradient merah -> maroon (ngikutin gradasi rambut Kita dari merah terang
               ke ujung yang lebih gelap), bukan cuma solid text-primary -->
            <h2
              class="mb-6 text-4xl font-extrabold leading-tight text-transparent md:text-6xl bg-linear-to-r from-primary to-danger bg-clip-text"
            >
              <strong>{{ profile.role }}</strong>
            </h2>
            <p
              class="max-w-2xl mb-8 text-base font-normal leading-relaxed md:text-lg text-content/80"
            >
              {{ profile.heroDescription }}
            </p>
          </template>

          <div class="flex flex-wrap items-center gap-3 sm:gap-4">
            <RouterLink :to="withLocale('/about')">
              <AppButton
                variant="primary"
                size="lg"
                class="transition-shadow rounded-full shadow-sm hover:shadow-md"
              >
                {{ t("hero.moreButton") }}
              </AppButton>
            </RouterLink>
            <template v-if="cvUrl">
              <AppButton
                variant="secondary"
                size="lg"
                class="gap-2 transition-shadow rounded-full shadow-sm hover:shadow-md"
                @click="downloadCv"
              >
                <IconDownload class="size-4" aria-hidden="true" />
                {{ t("hero.downloadCVButton") }}
              </AppButton>
              <AppButton
                variant="secondary"
                size="lg"
                class="gap-2 transition-shadow rounded-full shadow-sm hover:shadow-md"
                @click="viewCv"
              >
                <IconEye class="size-4" aria-hidden="true" />
                {{ t("hero.viewCVButton") }}
              </AppButton>
            </template>
          </div>
        </div>
        <div class="relative shrink-0 group">
          <!-- * Glow dobel: gold di belakang (lebih lebar & difus) + merah di depan -
               biar kayak lighting panggung, gak cuma satu warna polos -->
          <div
            class="absolute transition-all rounded-full -inset-4 bg-warning/10 blur-3xl group-hover:bg-warning/20"
          ></div>
          <div
            class="absolute inset-0 transition-all rounded-full bg-primary/20 blur-2xl group-hover:bg-primary/30"
          ></div>

          <img
            :src="profile?.avatarUrl || DEFAULT_AVATAR"
            :alt="profile?.displayName ?? 'Rizqiansyah Ramadhan'"
            width="1024"
            height="1024"
            fetchpriority="high"
            decoding="async"
            class="relative object-cover rounded-full shadow-xl size-40 md:size-72 ring-4 ring-background select-none"
            @click="handleAvatarTap"
          />
        </div>
      </div>

      <SocialsWidget />
    </section>

    <!-- * Latest Blog - background di-tint maroon (danger - pita/sepatu Kita), beda dari
         hero (netral) & Selected Projects (hijau-kuning), biar tiap section kerasa
         identitasnya sendiri-sendiri -->
    <!-- <section class="p-6 mt-20 rounded-3xl bg-danger/8 md:mt-32 md:p-10">
      <div class="flex items-end justify-between mb-6">
        <h2 class="flex items-center gap-2.5 text-2xl font-bold md:text-3xl">
          <span class="rounded-full size-2.5 bg-danger shrink-0" aria-hidden="true"></span>
          {{ t("latestBlogs.title") }}
        </h2>
        <RouterLink
          to="/blogs"
          class="inline-flex items-center gap-1.5 text-sm font-medium transition-colors group text-danger hover:brightness-110"
        >
          {{ t("latestBlogs.viewAll") }}
          <IconArrowRight class="transition-transform size-4 group-hover:translate-x-1" />
        </RouterLink>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AppSkeleton v-if="isBlogLoading" variant="card" :count="4" />
        <AppError
          v-else-if="isBlogError"
          :title="t('latestBlogs.errorLoad')"
          :message="blogError?.message"
        />
        <BlogCard
          v-else
          v-for="(blog, index) in blogResponse?.data"
          :key="blog.id"
          v-motion="fadeUp(staggerDelay(index))"
          :blog="blog"
        />
      </div>
    </section> -->

    <!-- * Selected Project - background di-tint tipis pake success (hijau-kuning, mata
         Kita), bukan surface abu-abu netral, biar section ini punya identitas warna sendiri -->
    <section class="p-6 mt-20 mb-20 rounded-3xl bg-danger/8 md:mt-32 md:p-10">
      <div class="flex items-end justify-between mb-6">
        <!-- * Aksen success (hijau-kuning, mata Kita) khusus buat identitas section Projects -->
        <h2 class="flex items-center gap-2.5 text-2xl font-bold md:text-3xl">
          <span class="rounded-full size-2.5 bg-danger shrink-0" aria-hidden="true"></span>
          {{
            hasPinned || isProjectLoading
              ? t("latestProjects.title")
              : t("latestProjects.latestTitle")
          }}
        </h2>
        <RouterLink
          :to="withLocale('/projects')"
          class="inline-flex items-center gap-1.5 text-sm font-medium transition-colors group text-danger hover:brightness-110"
        >
          {{ t("latestProjects.viewAll") }}
          <IconArrowRight class="transition-transform size-4 group-hover:translate-x-1" />
        </RouterLink>
      </div>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AppSkeleton v-if="isProjectLoading" variant="card" :count="3" />
        <AppError
          v-else-if="isProjectError"
          :title="t('latestProjects.errorLoad')"
          :message="projectError?.message"
        />
        <PinnedProjectCard
          v-else
          v-for="(project, index) in shownProjects"
          :key="project.id"
          v-motion="fadeUp(staggerDelay(index))"
          :project="project"
        />
      </div>
    </section>
  </div>
</template>

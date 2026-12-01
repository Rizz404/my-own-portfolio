<script setup lang="ts">
import { useProjectsQuery } from "@/composables/queries/useProjects";
// import { useBlogsQuery } from "@/composables/queries/useBlogs";
import SocialsWidget from "@/components/user/SocialsWidget.vue";
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useSecretTap } from "@/composables/useSecretTap";
import type { ProjectQueryParams } from "@/types/project";
// import type { BlogQueryParams } from "@/types/blog";
import AppSkeleton from "@/components/shared/AppSkeleton.vue";
import AppError from "@/components/shared/AppError.vue";
import AppButton from "@/components/shared/AppButton.vue";
// import BlogCard from "@/components/user/BlogCard.vue";
import ProjectCard from "@/components/user/ProjectCard.vue";
import {
  ArrowRight as IconArrowRight,
  Download as IconDownload,
  User as IconUser,
} from "@lucide/vue";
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
// project terbaru - jadi 4 teratas = project unggulan, otomatis fallback ke yang terbaru.
const projectQueryParams = ref<ProjectQueryParams>({ page: 1, size: 4 });
const {
  data: projectResponse,
  isLoading: isProjectLoading,
  isError: isProjectError,
  error: projectError,
} = useProjectsQuery(projectQueryParams);

// * Ke admin: tap foto profil 5x beruntun buat ke halaman
// login admin, tanpa nambah tombol/link admin yang keliatan di UI publik.
const router = useRouter();
const { handleTap: handleAvatarTap } = useSecretTap(() => {
  router.push({ name: "AdminLogin" });
});

// * Konten hero (nama, role, deskripsi, foto, CV) diatur dari admin lewat GET /profile
const { data: profile, isLoading: isProfileLoading } = useProfileQuery();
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
            <a
              v-if="profile?.cvUrl"
              :href="profile.cvUrl"
              target="_blank"
              rel="noopener noreferrer"
            >
              <AppButton
                variant="secondary"
                size="lg"
                class="gap-2 transition-shadow rounded-full shadow-sm hover:shadow-md"
              >
                <IconDownload class="size-4" />
                {{ t("hero.downloadCVButton") }}
              </AppButton>
            </a>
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
            v-if="profile?.avatarUrl"
            :src="profile.avatarUrl"
            :alt="profile.displayName"
            class="relative object-cover rounded-full shadow-xl size-40 md:size-72 ring-4 ring-background select-none"
            @click="handleAvatarTap"
          />
          <!-- * Placeholder kalau profile belum punya foto (atau gagal dimuat) -->
          <div
            v-else
            role="img"
            :aria-label="profile?.displayName"
            class="relative flex items-center justify-center rounded-full shadow-xl select-none size-40 md:size-72 ring-4 ring-background bg-surface"
            @click="handleAvatarTap"
          >
            <IconUser class="size-16 md:size-28 text-content/30" />
          </div>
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
          {{ t("latestProjects.title") }}
        </h2>
        <RouterLink
          :to="withLocale('/projects')"
          class="inline-flex items-center gap-1.5 text-sm font-medium transition-colors group text-danger hover:brightness-110"
        >
          {{ t("latestProjects.viewAll") }}
          <IconArrowRight class="transition-transform size-4 group-hover:translate-x-1" />
        </RouterLink>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AppSkeleton v-if="isProjectLoading" variant="card" :count="4" />
        <AppError
          v-else-if="isProjectError"
          :title="t('latestProjects.errorLoad')"
          :message="projectError?.message"
        />
        <ProjectCard
          v-else
          v-for="(project, index) in projectResponse?.data"
          :key="project.id"
          v-motion="fadeUp(staggerDelay(index))"
          :project="project"
        />
      </div>
    </section>
  </div>
</template>

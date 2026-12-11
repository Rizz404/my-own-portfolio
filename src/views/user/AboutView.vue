<script setup lang="ts">
import AppButton from "@/components/shared/AppButton.vue";
import SocialsWidget from "@/components/user/SocialsWidget.vue";
import ExperienceTile from "@/components/user/ExperienceTile.vue";
import SkillBadge from "@/components/user/SkillBadge.vue";
import AppSkeleton from "@/components/shared/AppSkeleton.vue";
import AppError from "@/components/shared/AppError.vue";
import { useExperiencesQuery } from "@/composables/queries/useExperiences";
import { useSkillsQuery } from "@/composables/queries/useSkills";
import type { ExperienceQueryParams } from "@/types/experience";
import type { Skill, SkillQueryParams } from "@/types/skill";
import { computed, ref } from "vue";
import { useT } from "@/composables/useT";
import { useLocalizedPath } from "@/composables/useLocalizedPath";
import { fadeUp, revealUp, staggerDelay } from "@/composables/useMotionPresets";
import { useProfileQuery } from "@/composables/queries/useProfile";
import { toDisplayHtml } from "@/utils/richText";

// * Judul, isi (rich text dari editor admin), galeri, & CV diatur lewat GET /profile.
// Isi disanitasi dulu sebelum v-html, sama kayak deskripsi project.
const { data: profile, isLoading: isProfileLoading } = useProfileQuery();
const aboutBodyHtml = computed(() => toDisplayHtml(profile.value?.aboutBody));
const galleryImages = computed(() => profile.value?.galleryImages ?? []);

const params = ref<ExperienceQueryParams>({ page: 1, size: 10 });
const { data, isLoading, isError, error } = useExperiencesQuery(params);

const skillParams = ref<SkillQueryParams>({ page: 1, size: 100 });
const {
  data: skillResponse,
  isLoading: isSkillLoading,
  isError: isSkillError,
  error: skillError,
} = useSkillsQuery(skillParams);

// * Kelompokin skills per kategori dengan urutan tetap (bahasa -> framework -> database ->
// tool -> other), bukan urutan response - biar "Other" gak nongol paling atas. Kategori
// yang gak dikenal ditaruh paling akhir.
const CATEGORY_ORDER = ["programming_language", "framework", "database", "tool", "other"];
const categoryRank = (category: string) => {
  const rank = CATEGORY_ORDER.indexOf(category);
  return rank === -1 ? CATEGORY_ORDER.length : rank;
};
const skillsByCategory = computed(() => {
  const groups = new Map<string, Skill[]>();
  for (const skill of skillResponse.value?.data ?? []) {
    const key = String(skill.category);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(skill);
  }
  return new Map([...groups].sort(([a], [b]) => categoryRank(a) - categoryRank(b)));
});

const formatCategoryLabel = (category: string) => {
  return category.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};

// * Tiap kategori skill dapet warna dot beda-beda (gilir dari palet Kita: merah rambut,
// hijau-kuning mata, kuning kancing, maroon pita/sepatu), biar daftar skill gak keliatan
// monoton - urutannya ngikutin urutan kemunculan kategori (sama kayak skillsByCategory).
const categoryDotColors = ["bg-primary", "bg-success", "bg-warning", "bg-danger"];
const categoryDotClass = (index: number) => categoryDotColors[index % categoryDotColors.length];

// * Namespace translation buat view ini, ikutin path file JSON-nya:
// src/locales/<locale>/views/user/AboutView.json
const t = useT("views.user.AboutView");
const { withLocale } = useLocalizedPath();
</script>

<template>
  <div class="mt-8 md:mt-12">
    <section class="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start">
      <div class="space-y-6 text-base font-normal leading-relaxed md:text-lg text-content/80">
        <div v-if="isProfileLoading" class="space-y-4 animate-pulse" aria-hidden="true">
          <div class="w-3/4 h-12 rounded-lg bg-surface"></div>
          <div class="w-full h-40 rounded-lg bg-surface"></div>
        </div>
        <template v-else-if="profile">
          <h1 class="mb-6 text-4xl font-extrabold leading-tight md:text-5xl text-content">
            {{ profile.aboutTitle }} <br class="hidden md:block" />
            <span class="text-primary">{{ profile.aboutHighlight }}</span>
          </h1>

          <div class="space-y-6 about-body" v-html="aboutBodyHtml"></div>
        </template>

        <p>
          {{ t("hero.usesPagePrefix") }}
          <RouterLink
            :to="withLocale('/uses')"
            class="underline transition-colors text-primary hover:text-primary/80"
            >{{ t("hero.usesPageLink") }}</RouterLink
          >.
        </p>
      </div>

      <div v-motion="fadeUp(0.15)" class="grid grid-cols-2 gap-4 mt-8 lg:mt-0 lg:sticky lg:top-24">
        <!-- * Foto terakhir dilebarin 2 kolom kalau jumlahnya ganjil, biar grid-nya gak bolong -->
        <img
          v-for="(url, index) in galleryImages"
          :key="url"
          :src="url"
          :alt="profile?.displayName"
          class="object-cover w-full h-56 transition-transform duration-500 shadow-lg rounded-xl md:h-72 hover:scale-105"
          :class="{
            'col-span-2': galleryImages.length % 2 === 1 && index === galleryImages.length - 1,
          }"
        />
        <!-- * Foto statis dipakai selama galeri profile masih kosong -->
        <template v-if="!galleryImages.length">
          <img
            src="/images/about-workspace.webp"
            :alt="t('gallery.workingSetupAlt')"
            width="768"
            height="768"
            decoding="async"
            class="w-full h-56 object-cover transition-transform duration-500 shadow-lg rounded-xl md:h-72 hover:scale-105 bg-surface"
          />
          <img
            src="/images/about-coding.webp"
            :alt="t('gallery.codingSessionAlt')"
            width="768"
            height="768"
            decoding="async"
            class="w-full h-56 object-cover transition-transform duration-500 shadow-lg rounded-xl md:h-72 hover:scale-105 bg-surface"
          />
          <img
            src="/images/about-outdoor.webp"
            :alt="t('gallery.outdoorWorkspaceAlt')"
            width="1600"
            height="800"
            loading="lazy"
            decoding="async"
            class="w-full h-48 col-span-2 object-cover transition-transform duration-500 shadow-lg rounded-xl md:h-64 hover:scale-105 bg-surface"
          />
        </template>
      </div>
    </section>

    <!-- * Skills -->
    <section class="mt-24">
      <h2 class="mb-8 text-2xl font-bold md:text-3xl text-content">{{ t("skills.title") }}</h2>

      <div v-if="isSkillLoading" class="flex flex-wrap gap-3">
        <AppSkeleton variant="pill" :count="10" />
      </div>
      <AppError
        v-else-if="isSkillError"
        :title="t('skills.loadError')"
        :message="skillError?.message"
      />

      <div v-else class="space-y-8">
        <div
          v-for="([category, skills], index) in skillsByCategory"
          :key="category"
          v-motion="revealUp()"
        >
          <h3
            class="flex items-center gap-2 mb-4 text-sm font-semibold tracking-wide uppercase text-content/60"
          >
            <span
              class="rounded-full size-2 shrink-0"
              :class="categoryDotClass(index)"
              aria-hidden="true"
            ></span>
            {{ formatCategoryLabel(category) }}
          </h3>
          <div class="flex flex-wrap gap-3">
            <SkillBadge
              v-for="(skill, index) in skills"
              :key="skill.id"
              v-motion="fadeUp(staggerDelay(index))"
              :skill="skill"
            />
          </div>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-1 gap-12 mt-24 mb-20 lg:grid-cols-3">
      <div v-motion="revealUp()" class="lg:col-span-2">
        <div class="flex items-center justify-between mb-8">
          <h2 class="text-2xl font-bold md:text-3xl text-content">{{ t("experience.title") }}</h2>
          <a v-if="profile?.cvUrl" :href="profile.cvUrl" target="_blank" rel="noopener noreferrer">
            <AppButton size="sm" variant="secondary" class="rounded-full shadow-sm hover:shadow-md">
              {{ t("experience.downloadResume") }}
            </AppButton>
          </a>
        </div>

        <AppSkeleton v-if="isLoading" variant="tile" :count="4" />
        <AppError
          v-else-if="isError"
          :title="t('experience.loadError')"
          :message="error?.message"
        />

        <div class="flex flex-col gap-3" v-else>
          <ExperienceTile
            v-for="(experience, index) in data?.data"
            :key="experience.id"
            v-motion="fadeUp(staggerDelay(index))"
            :experience="experience"
          />
        </div>
      </div>

      <div v-motion="revealUp(0.1)" class="lg:col-span-1">
        <!-- * Aksen warning (emas, kancing seragam Kita) buat card ini, biar beda
             dari section Experience di sebelahnya yang netral -->
        <div class="p-6 border rounded-2xl border-warning/25 bg-warning/5">
          <h2 class="flex items-center gap-2 mb-2 text-xl font-bold text-content">
            <span class="rounded-full size-2 bg-warning shrink-0" aria-hidden="true"></span>
            {{ t("connect.title") }}
          </h2>
          <p class="mb-6 text-sm text-content/70">
            {{ t("connect.description") }}
          </p>

          <SocialsWidget class="flex-col items-start! gap-4! mt-0!" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* * Tampilan isi about tetap sama kayak versi hardcoded: paragraf pertama (sapaan) lebih
   tegas, teks bold (mis. tech stack) pakai warna konten penuh. */
.about-body :deep(p:first-child),
.about-body :deep(strong) {
  color: var(--color-content);
}
.about-body :deep(p:first-child) {
  font-weight: 500;
}
.about-body :deep(a) {
  color: var(--color-primary);
  text-decoration: underline;
}
</style>

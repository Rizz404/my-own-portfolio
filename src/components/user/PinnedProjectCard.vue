<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import type { Project } from "@/types/project";
import { useT } from "@/composables/useT";
import { useLocalizedPath } from "@/composables/useLocalizedPath";
import { htmlToPlainText } from "@/utils/richText";
import AppTechStackList from "@/components/shared/AppTechStackList.vue";
import ProjectPlaceholder from "@/components/user/ProjectPlaceholder.vue";
import { formatEnumLabel, projectTechNames, statusDotClass, statusTone } from "@/utils/project";

// * Kartu proyek pinned (Home & Projects): screenshot di sumur rounded, lalu label fakta
// (status, nama, Jenis/Teknologi). Tanpa gambar -> ProjectPlaceholder sesuai jenis proyek. Hover cuma ganti warna border & judul.
const props = withDefaults(
  defineProps<{
    project: Project;
    headingLevel?: "h2" | "h3";
    // * Kartu besar di Projects nampilin cuplikan deskripsi
    excerpt?: boolean;
    eager?: boolean;
  }>(),
  { headingLevel: "h3", excerpt: false, eager: false },
);

const t = useT("components.user.PinnedProjectCard");
const { withLocale } = useLocalizedPath();

const image = computed(() => props.project.imageUrls?.[0] ?? null);
const types = computed(() => props.project.projectTypes.map(formatEnumLabel).join(" · "));
const hasStack = computed(() => projectTechNames(props.project).length > 0);
const excerptText = computed(() =>
  props.excerpt ? htmlToPlainText(props.project.description) : "",
);
</script>

<template>
  <RouterLink
    :to="withLocale(`/projects/${project.id}`)"
    class="flex flex-col h-full min-w-0 gap-4 p-3 transition-colors duration-300 border sm:p-4 rounded-2xl border-border/20 bg-surface/30 hover:border-primary/40 hover:bg-surface/50 group focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
  >
    <div class="relative overflow-hidden aspect-video rounded-xl bg-surface">
      <img
        v-if="image"
        :src="image"
        :alt="t('imageAlt', { name: project.name })"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
        class="absolute inset-0 object-contain w-full h-full"
      />
      <ProjectPlaceholder v-else :project="project" />
    </div>

    <div class="flex flex-col flex-1 min-w-0 px-1">
      <div class="flex items-center gap-3 text-xs">
        <span class="inline-flex items-center gap-1.5 font-semibold text-content/80">
          <span
            class="rounded-full size-2 shrink-0"
            :class="statusDotClass[statusTone(project)]"
            aria-hidden="true"
          ></span>
          {{ t(`status.${project.status}`) }}
        </span>
      </div>

      <component
        :is="headingLevel"
        class="mt-1.5 text-lg font-bold leading-snug transition-colors wrap-break-word text-balance text-content group-hover:text-primary"
      >
        {{ project.name }}
      </component>

      <p
        v-if="excerptText"
        class="mt-2 text-sm leading-relaxed wrap-break-word text-content/75 line-clamp-3"
      >
        {{ excerptText }}
      </p>

      <dl v-if="types || hasStack" class="mt-3 text-[0.8125rem] leading-snug">
        <div
          v-if="types"
          class="grid grid-cols-[5.5rem_1fr] gap-2 py-1.5 border-t border-border/40"
        >
          <dt class="text-content/60">{{ t("type") }}</dt>
          <dd class="text-content/90">{{ types }}</dd>
        </div>
        <div
          v-if="hasStack"
          class="grid grid-cols-[5.5rem_1fr] gap-2 py-1.5 border-t border-border/40"
        >
          <dt class="pt-1 text-content/60">{{ t("stack") }}</dt>
          <dd class="min-w-0">
            <AppTechStackList :tech-stack="project.techStack" variant="text" size="sm" :max="6" />
          </dd>
        </div>
      </dl>
    </div>
  </RouterLink>
</template>

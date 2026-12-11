<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import type { Project } from "@/types/project";
import { useT } from "@/composables/useT";
import { useLocalizedPath } from "@/composables/useLocalizedPath";
import { htmlToPlainText } from "@/utils/richText";
import AppTechStackList from "@/components/shared/AppTechStackList.vue";
import ProjectPlaceholder from "@/components/user/ProjectPlaceholder.vue";
import ProjectQuickLinks from "@/components/user/ProjectQuickLinks.vue";
import StatusDot from "@/components/user/StatusDot.vue";
import { formatEnumLabel } from "@/utils/project";

// * Kartu proyek pinned (Home & Projects): screenshot di sumur rounded, lalu status + link cepat,
// nama, Jenis, dan deretan logo stack. Seluruh kartu bisa diklik lewat stretched link di judul
// (after:inset-0); link cepat duduk di atasnya (z-10) biar gak ada link di dalam link.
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
const excerptText = computed(() =>
  props.excerpt ? htmlToPlainText(props.project.description) : "",
);
</script>

<template>
  <article
    class="relative flex flex-col h-full min-w-0 gap-4 p-3 transition-colors duration-300 border sm:p-4 rounded-2xl border-border/20 bg-surface/30 hover:border-primary/40 hover:bg-surface/50 group has-[a:focus-visible]:border-primary/60"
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
      <div class="flex items-center justify-between gap-3 -my-1 text-xs">
        <span class="inline-flex items-center gap-1.5 font-semibold text-content/80">
          <StatusDot :project="project" />
          {{ t(`status.${project.status}`) }}
        </span>
        <ProjectQuickLinks :project="project" />
      </div>

      <component
        :is="headingLevel"
        class="mt-1.5 text-lg font-bold leading-snug transition-colors wrap-break-word text-balance text-content group-hover:text-primary"
      >
        <RouterLink
          :to="withLocale(`/projects/${project.id}`)"
          class="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-primary focus-visible:after:outline-offset-2"
        >
          {{ project.name }}
        </RouterLink>
      </component>

      <p
        v-if="excerptText"
        class="mt-2 text-sm leading-relaxed wrap-break-word text-content/75 line-clamp-3"
      >
        {{ excerptText }}
      </p>

      <dl v-if="types" class="mt-3 text-[0.8125rem] leading-snug">
        <div class="grid grid-cols-[5.5rem_1fr] gap-2 py-1.5 border-t border-border/40">
          <dt class="text-content/60">{{ t("type") }}</dt>
          <dd class="text-content/90">{{ types }}</dd>
        </div>
      </dl>

      <!-- * Logo stack tanpa label: nama muncul sebagai tooltip saat hover -->
      <div v-if="project.techStack" class="pt-3 mt-auto border-t border-border/40">
        <AppTechStackList
          :tech-stack="project.techStack"
          size="sm"
          :max="10"
          class="relative z-10 max-w-full gap-1.5! w-fit"
        />
      </div>
    </div>
  </article>
</template>

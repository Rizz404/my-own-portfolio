<script setup lang="ts">
import { computed } from "vue";
import type { Project } from "@/types/project";
import { statusDotClass, statusTone } from "@/utils/project";

// * Titik status. Proyek yang masih berjalan (active/maintenance) diberi denyut halus biar
// langsung menonjol; mati otomatis kalau prefers-reduced-motion.
const props = defineProps<{ project: Pick<Project, "status"> }>();
const tone = computed(() => statusTone(props.project));
</script>

<template>
  <span class="relative inline-flex rounded-full size-2 shrink-0" aria-hidden="true">
    <span
      v-if="tone === 'live'"
      class="absolute inset-0 rounded-full status-pulse"
      :class="statusDotClass[tone]"
    ></span>
    <span class="relative rounded-full size-2" :class="statusDotClass[tone]"></span>
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";

// * Dipakai bareng di PinnedProjectCard.vue, ProjectView.vue, AdminProjectCard.vue &
// ProjectDetailView.vue biar tampilan logo tech stack seragam.
const props = withDefaults(
  defineProps<{
    techStack?: Record<string, string> | null;
    size?: "sm" | "md";
    variant?: "icon" | "text";
    // * Batas jumlah yang ditampilkan; sisanya jadi "+N"
    max?: number;
  }>(),
  { techStack: null, size: "md", variant: "icon", max: undefined },
);

const entries = computed(() => Object.entries(props.techStack ?? {}));
const shown = computed(() => (props.max ? entries.value.slice(0, props.max) : entries.value));
const hidden = computed(() => entries.value.slice(shown.value.length).map(([name]) => name));
</script>

<template>
  <div v-if="entries.length" class="flex flex-wrap items-center gap-2">
    <template v-for="[name, logoUrl] in shown" :key="name">
      <span
        v-if="variant === 'text'"
        class="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-md bg-surface border-border/50 text-content/80"
      >
        <img
          :src="logoUrl"
          alt=""
          loading="lazy"
          class="object-contain shrink-0 dark:rounded-sm dark:bg-content/90 dark:p-px"
          :class="size === 'sm' ? 'size-3.5' : 'size-4'"
        />
        {{ name }}
      </span>
      <!-- * Logo-logo gelap (GitHub, Express, Next.js, WordPress) ilang di dark mode kalau
           ditaruh langsung di surface gelap - makanya dikasih alas terang di dark mode -->
      <div
        v-else
        role="img"
        :aria-label="name"
        class="relative flex items-center justify-center p-1 rounded-md group/tech bg-surface-raised dark:bg-content/90"
      >
        <img
          :src="logoUrl"
          alt=""
          loading="lazy"
          class="object-contain"
          :class="size === 'sm' ? 'size-3.5' : 'size-4'"
        />
        <span
          class="absolute z-10 px-2 py-1 mb-1.5 text-xs font-medium tracking-wide whitespace-nowrap -translate-x-1/2 -translate-y-1 rounded-md shadow-sm pointer-events-none opacity-0 bottom-full left-1/2 bg-content text-background transition-all duration-150 group-hover/tech:opacity-100 group-hover/tech:translate-y-0"
          aria-hidden="true"
        >
          {{ name }}
        </span>
      </div>
    </template>
    <span
      v-if="hidden.length"
      class="px-1.5 text-xs font-semibold tabular-nums text-content/70"
      :title="hidden.join(', ')"
    >
      +{{ hidden.length }}<span class="sr-only">: {{ hidden.join(", ") }}</span>
    </span>
  </div>
</template>

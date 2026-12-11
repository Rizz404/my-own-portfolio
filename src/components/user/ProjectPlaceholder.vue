<script setup lang="ts">
import { computed } from "vue";
import {
  AppWindow as IconAppWindow,
  Package as IconPackage,
  Smartphone as IconSmartphone,
  SquareTerminal as IconTerminal,
} from "@lucide/vue";
import type { Project } from "@/types/project";

// * Pengganti screenshot untuk proyek tanpa gambar (kebanyakan backend/API & mobile): bingkai
// sesuai jenis proyek, diisi nama + logo tech stack asli. Dekoratif (aria-hidden) karena nama &
// stack sudah ada di label kartu/baris.
const props = withDefaults(
  defineProps<{
    project: Pick<Project, "name" | "projectTypes" | "techStack" | "logoUrl">;
    // * lg = kartu (bingkai + nama + logo), sm = thumbnail katalog (bingkai + ikon)
    size?: "lg" | "sm";
  }>(),
  { size: "lg" },
);

type Kind = "terminal" | "mobile" | "package" | "window";

const kind = computed<Kind>(() => {
  const types = props.project.projectTypes.map((type) => String(type));
  if (types.includes("mobile")) return "mobile";
  if (types.includes("library")) return "package";
  if (types.includes("api") || types.includes("backend")) return "terminal";
  return "window";
});

const kindIcon = {
  terminal: IconTerminal,
  mobile: IconSmartphone,
  package: IconPackage,
  window: IconAppWindow,
};

const logos = computed(() => Object.entries(props.project.techStack ?? {}).slice(0, 4));
</script>

<template>
  <div
    class="absolute inset-0 flex items-center justify-center overflow-hidden bg-surface placeholder-dots"
    aria-hidden="true"
  >
    <!-- * Thumbnail kecil: cuma bingkai + ikon jenis -->
    <div
      v-if="size === 'sm'"
      class="flex items-center justify-center border shadow-sm bg-background border-border/60 text-content/60"
      :class="kind === 'mobile' ? 'h-[78%] aspect-[9/16] rounded-md' : 'w-[62%] h-[66%] rounded-md'"
    >
      <component :is="kindIcon[kind]" class="size-5" />
    </div>

    <!-- * Mobile: bingkai HP, logo proyek / huruf awal di layar -->
    <div
      v-else-if="kind === 'mobile'"
      class="flex flex-col items-center h-[84%] aspect-[9/17] rounded-[1.4rem] border-2 border-border bg-background shadow-md px-2 pt-2 pb-3"
    >
      <span class="w-1/3 h-1.5 rounded-full bg-border/70"></span>
      <div class="flex flex-col items-center justify-center flex-1 w-full gap-2 px-1">
        <img
          v-if="project.logoUrl"
          :src="project.logoUrl"
          alt=""
          loading="lazy"
          class="object-contain size-10 rounded-xl"
        />
        <span
          v-else
          class="flex items-center justify-center text-lg font-extrabold text-white size-10 rounded-xl bg-primary"
        >
          {{ project.name.charAt(0) }}
        </span>
        <span
          class="text-[0.65rem] font-semibold leading-tight text-center text-content/80 line-clamp-2"
        >
          {{ project.name }}
        </span>
      </div>
      <div class="flex gap-1">
        <img
          v-for="[name, logo] in logos"
          :key="name"
          :src="logo"
          alt=""
          loading="lazy"
          class="object-contain p-0.5 rounded size-4 bg-surface-raised dark:bg-content/90"
        />
      </div>
    </div>

    <!-- * Terminal / jendela app / paket: jendela dengan bilah judul -->
    <div
      v-else
      class="flex flex-col w-[82%] h-[74%] overflow-hidden border rounded-xl border-border bg-background shadow-md"
    >
      <div class="flex items-center gap-1.5 px-3 py-2 border-b border-border/60 bg-surface/60">
        <span class="rounded-full size-2 bg-primary"></span>
        <span class="rounded-full size-2 bg-warning"></span>
        <span class="rounded-full size-2 bg-success"></span>
        <component :is="kindIcon[kind]" class="ml-auto size-3.5 text-content/50" />
      </div>
      <div class="flex flex-col justify-between flex-1 min-h-0 gap-3 p-3 md:p-4">
        <p
          class="font-semibold leading-snug text-content line-clamp-2"
          :class="kind === 'terminal' ? 'font-mono text-sm' : 'text-base'"
        >
          <span v-if="kind === 'terminal'" class="text-primary">$ </span>{{ project.name
          }}<span v-if="kind === 'terminal'" class="text-primary">_</span>
        </p>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="[name, logo] in logos"
            :key="name"
            class="inline-flex items-center gap-1 px-1.5 py-1 text-[0.65rem] font-medium border rounded-md border-border/50 bg-surface text-content/80"
          >
            <img
              :src="logo"
              alt=""
              loading="lazy"
              class="object-contain size-3 dark:rounded-sm dark:bg-content/90 dark:p-px"
            />
            {{ name }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Pola titik halus dari warna konten, ikut tema */
.placeholder-dots {
  background-image: radial-gradient(
    color-mix(in oklab, var(--color-content) 12%, transparent) 1px,
    transparent 1px
  );
  background-size: 14px 14px;
}
</style>

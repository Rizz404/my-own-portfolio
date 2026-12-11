<script setup lang="ts">
import { computed, useTemplateRef } from "vue";
import { useElementSize } from "@vueuse/core";
import { useRoute } from "vue-router";
import halftones from "@/assets/kita-halftones.json";

// * Tekstur halftone Kita (dibuat oleh scripts/kita-halftone.mjs) yang disebar samar di belakang
// konten. Posisinya "acak" tapi di-seed dari nama route: tiap halaman beda, tapi konsisten tiap
// dibuka (gak lompat-lompat). Murni dekorasi: aria-hidden & pointer-events-none.

type Halftone = { name: string; width: number; height: number };
const textures = halftones as Halftone[];

const route = useRoute();

// mulberry32: PRNG kecil yang deterministik dari seed angka
function seededRandom(seedText: string) {
  let seed = 0;
  for (const char of seedText) seed = (Math.imul(31, seed) + char.charCodeAt(0)) | 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// * Batas: maks 5 potong, satu per ~700px tinggi halaman (halaman pendek cukup 1-2), di HP maks 2
const MAX_PIECES = 5;
const SPACING = 700; // px
const layer = useTemplateRef<HTMLElement>("layer");
const { height } = useElementSize(layer);

// * Kandidat dibuat sekali per route dengan posisi piksel tetap (bukan %), jadi potong yang sudah
// tampil gak bergeser waktu halaman memanjang setelah data termuat; yang baru tinggal muncul.
const candidates = computed(() => {
  if (!textures.length) return [];
  const random = seededRandom(String(route.name ?? route.path));
  const between = (min: number, max: number) => min + random() * (max - min);
  const firstSide = random() < 0.5 ? "left" : "right";
  const pool = [...textures];

  return Array.from({ length: MAX_PIECES }, (_, index) => {
    if (!pool.length) pool.push(...textures);
    const texture = pool.splice(Math.floor(random() * pool.length), 1)[0]!;
    const side = index % 2 === 0 ? firstSide : firstSide === "left" ? "right" : "left";
    const top = index * SPACING + between(40, 380);
    const size = between(12, 34); // rem
    // * Potong besar lebih banyak keluar layar, yang kecil lebih masuk ke dalam
    const offset = size * between(0.15, 0.4);
    return {
      key: `${index}-${texture.name}`,
      top,
      // * HP: cuma potong ke-0 dan ke-2
      mobileHidden: index % 2 === 1 || index > 2,
      style: {
        top: `${top}px`,
        [side]: `${-offset}rem`,
        width: `${size}rem`,
        aspectRatio: `${texture.width} / ${texture.height}`,
        transform: `rotate(${between(-14, 14).toFixed(1)}deg)${side === "right" ? " scaleX(-1)" : ""}`,
        maskImage: `url(/images/kita/halftone/${texture.name}.svg)`,
        WebkitMaskImage: `url(/images/kita/halftone/${texture.name}.svg)`,
      },
    };
  });
});

// * Tampil hanya yang mulai di dalam halaman (sisakan ruang 200px di bawah), minimal 1
const pieces = computed(() =>
  candidates.value.filter((piece, index) => index === 0 || piece.top < height.value - 200),
);
</script>

<template>
  <div
    v-if="candidates.length"
    ref="layer"
    class="absolute inset-0 overflow-hidden pointer-events-none -z-10"
    aria-hidden="true"
  >
    <div
      v-for="piece in pieces"
      :key="piece.key"
      class="absolute bg-primary kita-halftone opacity-[0.11] dark:opacity-[0.16]"
      :class="{ 'hidden md:block': piece.mobileHidden }"
      :style="piece.style"
    ></div>
  </div>
</template>

<style scoped>
.kita-halftone {
  mask-size: contain;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
}
</style>

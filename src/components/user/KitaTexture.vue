<script setup lang="ts">
import { computed } from "vue";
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

const pieces = computed(() => {
  if (!textures.length) return [];
  const random = seededRandom(String(route.name ?? route.path));
  const between = (min: number, max: number) => min + random() * (max - min);
  const firstSide = random() < 0.5 ? "left" : "right";

  // * Tiga potong per halaman, selang-seling kiri/kanan di pita ketinggian berbeda (atas, tengah,
  // bawah) dan gambar yang gak berulang. Di layar kecil cuma potong pertama biar gak menumpuk di
  // belakang teks.
  const bands: [number, number][] = [
    [2, 18],
    [35, 52],
    [65, 82],
  ];
  const pool = [...textures];
  return bands.map(([from, to], index) => {
    const texture = pool.splice(Math.floor(random() * pool.length), 1)[0] ?? textures[0]!;
    const side = index % 2 === 0 ? firstSide : firstSide === "left" ? "right" : "left";
    const top = between(from, to);
    const size = between(22, 32); // rem
    return {
      key: `${index}-${texture.name}`,
      mobileHidden: index > 0,
      style: {
        top: `${top}%`,
        [side]: `${-between(2, 7)}rem`,
        width: `${size}rem`,
        aspectRatio: `${texture.width} / ${texture.height}`,
        transform: `rotate(${between(-12, 12).toFixed(1)}deg)${side === "right" ? " scaleX(-1)" : ""}`,
        maskImage: `url(/images/kita/halftone/${texture.name}.svg)`,
        WebkitMaskImage: `url(/images/kita/halftone/${texture.name}.svg)`,
      },
    };
  });
});
</script>

<template>
  <div
    v-if="pieces.length"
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

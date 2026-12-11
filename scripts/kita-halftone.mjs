// Turns the cut-out images in assets/kita/ into halftone SVGs used as faint background
// textures (see src/components/user/KitaTexture.vue).
//
//   bun run textures   (node scripts/kita-halftone.mjs)
//
// Each image is downscaled with ffmpeg to a grid; every cell becomes a dot whose area follows
// how dark (and how opaque) that cell is. Output: public/images/kita/halftone/<name>.svg plus
// src/assets/kita-halftones.json (name + grid size) for the component. Transparent PNG cut-outs
// give the cleanest silhouettes; opaque images use a threshold so light backgrounds drop out.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";

// Sources stay outside public/: only the generated halftones are deployed
const SOURCE_DIR = "assets/kita";
const OUT_DIR = "public/images/kita/halftone";
const MANIFEST = "src/assets/kita-halftones.json";
const COLUMNS = 72;
// Ink below this is treated as background (light paper/sky in opaque images)
const THRESHOLD = 0.18;
const MIN_RADIUS = 0.06;

function readPixels(file) {
  const raw = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", file, "-vf", `scale=${COLUMNS}:-1:flags=area,format=rgba`, "-frames:v", "1", "-f", "rawvideo", "-"],
    { maxBuffer: 16 * 1024 * 1024 },
  );
  const rows = raw.length / (COLUMNS * 4);
  assert.ok(Number.isInteger(rows) && rows > 0, `unexpected pixel buffer for ${file}`);
  return { raw, rows };
}

export function halftoneSvg(raw, columns, rows) {
  const circles = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const i = (y * columns + x) * 4;
      const luminance = (0.2126 * raw[i] + 0.7152 * raw[i + 1] + 0.0722 * raw[i + 2]) / 255;
      const ink = (1 - luminance) * (raw[i + 3] / 255);
      const level = Math.max(0, (ink - THRESHOLD) / (1 - THRESHOLD));
      // Dot area follows ink, so radius follows its square root; 0.5 = touching neighbours
      // Quantised to 8 steps: smaller file, and gzip/brotli compress the repeats well
      const radius = Math.round(0.5 * Math.sqrt(level) * 16) / 16;
      if (radius < MIN_RADIUS) continue;
      circles.push(`<circle cx="${x}" cy="${y}" r="${String(radius).replace(/^0\./, ".")}"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-0.5 -0.5 ${columns} ${rows}">${circles.join("")}</svg>\n`;
  return { svg, dots: circles.length };
}

// Self-check on a synthetic 2x1 image: one black opaque pixel (full dot), one white (no dot)
{
  const sample = Buffer.from([0, 0, 0, 255, 255, 255, 255, 255]);
  const { svg, dots } = halftoneSvg(sample, 2, 1);
  assert.equal(dots, 1);
  assert.match(svg, /viewBox="-0.5 -0.5 2 1"/);
  assert.match(svg, /r=".5"/);
}

mkdirSync(SOURCE_DIR, { recursive: true });
const sources = readdirSync(SOURCE_DIR, { withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(png|jpe?g|webp)$/i.test(entry.name))
  .map((entry) => entry.name)
  .sort();

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

const manifest = [];
for (const file of sources) {
  const name = path.parse(file).name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const { raw, rows } = readPixels(path.join(SOURCE_DIR, file));
  const { svg, dots } = halftoneSvg(raw, COLUMNS, rows);
  writeFileSync(path.join(OUT_DIR, `${name}.svg`), svg);
  manifest.push({ name, width: COLUMNS, height: rows });
  console.log(`${file} -> halftone/${name}.svg (${dots} dots, ${(svg.length / 1024).toFixed(1)} KiB)`);
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${manifest.length} texture(s) written to ${MANIFEST}`);

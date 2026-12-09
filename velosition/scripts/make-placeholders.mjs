// Génère les images provisoires grises à pois (une par œuvre de data/works.json),
// en attendant les vraies photos. Ne remplace jamais une vraie image déjà présente,
// sauf avec l'option --force.
// Usage : node make-placeholders.mjs [--force]
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const works = JSON.parse(await readFile(path.join(root, "data/works.json"), "utf8"));
const force = process.argv.includes("--force");
const LABELS = { photo: "Photographie", painting: "Peinture", sculpture: "Sculpture", video: "Vidéo" };
const exists = f => access(f).then(() => true, () => false);

function svg(w, h, label) {
  const step = Math.round(w / 80); // même densité de pois que la maquette
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><pattern id="p" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
    <circle cx="${step / 2}" cy="${step / 2}" r="${step * 0.12}" fill="rgba(20,28,68,.16)"/></pattern></defs>
  <rect width="100%" height="100%" fill="#efe8dc"/><rect width="100%" height="100%" fill="url(#p)"/>
  <text x="${w * 0.04}" y="${h - w * 0.04}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700"
    font-size="${Math.round(w * 0.028)}" letter-spacing="${w * 0.004}" fill="rgba(20,28,68,.62)">${label}</text></svg>`;
}

for (const work of works) {
  for (const size of [1000, 2400]) {
    const file = path.join(root, `${work.image}-${size}.webp`);
    if (!force && (await exists(file))) continue;
    const w = work.ratio >= 1 ? size : Math.round(size * work.ratio);
    const h = work.ratio >= 1 ? Math.round(size / work.ratio) : size;
    const label = `${LABELS[work.type].toUpperCase()} · ${String(work.id).padStart(2, "0")}`;
    await sharp(Buffer.from(svg(w, h, label))).webp({ quality: 70 }).toFile(file);
  }
}
console.log(`Images provisoires prêtes pour ${works.length} œuvres.`);

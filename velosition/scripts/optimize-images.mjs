// Convertit un dossier de JPG / PNG / TIFF en WebP, en deux tailles :
//   <nom>-1000.webp  (parcours)   et   <nom>-2400.webp  (cartel complet, zoom)
// Usage : node optimize-images.mjs [dossier source] [dossier de sortie]
// Par défaut : ../images/originals → ../images/works
// Astuce : nommez les fichiers source 01.jpg, 02.jpg… pour qu'ils remplacent directement les images provisoires.
import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(process.argv[2] || path.join(here, "../images/originals"));
const dest = path.resolve(process.argv[3] || path.join(here, "../images/works"));
const SIZES = [1000, 2400]; // côté le plus long, en pixels
const QUALITY = 80;

await mkdir(dest, { recursive: true });
const files = (await readdir(src)).filter(f => /\.(jpe?g|png|tiff?|webp)$/i.test(f));
if (!files.length) {
  console.error(`Aucune image trouvée dans ${src}`);
  process.exit(1);
}

for (const file of files) {
  const name = path.parse(file).name;
  const input = sharp(path.join(src, file)).rotate(); // .rotate() applique l'orientation EXIF
  const meta = await input.metadata();
  // orientation EXIF 5 à 8 : l'image est tournée d'un quart de tour, largeur et hauteur s'inversent
  const [width, height] = (meta.orientation || 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height];
  for (const size of SIZES) {
    await input
      .clone()
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(path.join(dest, `${name}-${size}.webp`));
  }
  // Le ratio est à reporter dans data/works.json (champ "ratio" = largeur / hauteur)
  const ratio = Math.round((width / height) * 100) / 100;
  console.log(`✓ ${file} → ${name}-1000.webp, ${name}-2400.webp   ratio : ${ratio}`);
}

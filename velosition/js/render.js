/* =====================================================================
   Construction du parcours à partir des données :
   data/works.json (œuvres), data/quotes.json (citations), data/layout.json (mise en page).
   Les textes portent des attributs data-* pour pouvoir changer de langue
   sans reconstruire la page (et donc sans perdre la position de défilement).
   ===================================================================== */
import { blockDoodles, edge, BIKE_ICON } from "./doodles.js";
import { UI, pick } from "./i18n.js";

export const pad = n => String(n).padStart(2, "0");
export const CAPTION_POSITIONS = ["b", "br", "bo", "t", "r", "l", "rt"];
const MAX_WRAP = 1240; // doit correspondre à --wrap

/* chemins des deux tailles d'une image (voir scripts/optimize-images.mjs) */
/* IMG_V : à changer quand on remplace une image par une autre du même nom,
   pour que les navigateurs ne gardent pas l'ancienne en cache */
export const IMG_V = "2026-12-15";
export const imageSet = base => ({ small: `${base}-1000.webp?v=${IMG_V}`, large: `${base}-2400.webp?v=${IMG_V}` });

/* images d'une œuvre : une seule, ou une série (2 ou 3 images, en ligne ou empilées) */
export const mediaItems = work => work.series?.items ?? [{ image: work.image, ratio: work.ratio, alt: work.alt }];

/* proportion globale de l'œuvre (largeur ÷ hauteur), série comprise (espaces entre images non comptés) */
export function workRatio(work) {
  if (!work.series) return work.ratio;
  const items = work.series.items;
  if (work.series.layout === "stack") return 1 / items.reduce((s, it) => s + 1 / it.ratio, 0);
  // en grille, chaque ligne a la même hauteur : largeur = ligne la plus large
  if (work.series.layout === "grid" && work.series.justify) return 1 / gridRows(work.series).reduce((s, r) => s + 1 / sumRatio(r), 0);
  if (work.series.layout === "grid") return Math.max(...gridRows(work.series).map(sumRatio)) / work.series.rows.length;
  // en ligne, toutes les images ont la même hauteur : les largeurs s'additionnent
  return items.reduce((s, it) => s + it.ratio, 0);
}

const sumRatio = items => items.reduce((s, it) => s + it.ratio, 0);
/* découpe une série "grid" en lignes, selon "rows" (ex. [3, 4, 3]) */
export function gridRows(series) {
  let i = 0;
  return series.rows.map(n => series.items.slice(i, (i += n))).filter(r => r.length);
}

/* largeur sur mobile : élargie par défaut, ou valeur "wm" fixée dans layout.json */
export const mobileWidth = b => b.wm ?? Math.min(100, Math.max(b.type === "quote" ? 80 : 52, Math.round(b.w * (b.type === "quote" ? 1.9 : 1.7))));

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ===== Mini-cartel ===== */
function caption(work, lang, num) {
  const title = pick(work.title, lang);
  return `<figcaption class="cap">
    <div class="txt"><span class="n">(${pad(num ?? work.id)})</span><span class="ti" data-w="${work.id}" data-f="title">${esc(title)}</span><span class="ar">${esc(work.artist)} · ${work.year}</span></div>
    <button class="bike" type="button" data-open="${work.id}" data-w="${work.id}" data-f="open" aria-label="${esc(`${UI[lang].open} ${title}`)}">${BIKE_ICON}</button>
  </figcaption>`;
}

/* ===== Une image ===== */
function picture(work, item, k, { share, block, eager, lang }) {
  const { small, large } = imageSet(item.image);
  const w = item.ratio >= 1 ? 1000 : Math.round(1000 * item.ratio);
  const h = item.ratio >= 1 ? Math.round(1000 / item.ratio) : 1000;
  // largeur affichée approximative, pour que le navigateur choisisse la bonne taille d'image
  const vwDesk = Math.max(10, Math.round(block.w * share * 0.9));
  const vwMob = Math.max(30, Math.round(mobileWidth(block) * share * 0.9));
  const px = Math.round((MAX_WRAP * block.w * share) / 100);
  const sizes = `(max-width: 720px) ${vwMob}vw, min(${vwDesk}vw, ${px}px)`;
  return `<img src="${small}" srcset="${small} 1000w, ${large} 2400w" sizes="${sizes}" width="${w}" height="${h}"
    alt="${esc(pick(item.alt, lang))}" data-w="${work.id}" data-f="alt" data-k="${k}" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
}

/* ===== Une œuvre ===== */
function figure(work, pos, { accent, share, block, eager, lang, num }) {
  const ratio = workRatio(work);
  const frameCls = `frame${accent ? " bk" : ""}${work.type === "video" ? " v" : ""}`;
  let media;
  if (work.series) {
    const layout = work.series.layout;
    const sub = (it, k, subShare) =>
      `<div class="si" data-k="${k}" style="--r:${it.ratio}">${picture(work, it, k, { share: subShare, block, eager: eager && k === 0, lang })}</div>`;
    let subs;
    if (layout === "grid") {
      // lignes de même hauteur, centrées : la largeur de chaque ligne suit la somme de ses proportions
      // "justify" : chaque ligne occupe toute la largeur (une ligne de peu d'images est donc plus haute)
      const rows = gridRows(work.series), max = Math.max(...rows.map(sumRatio)), just = !!work.series.justify;
      let k = 0;
      subs = rows.map(r => {
        const tot = just ? sumRatio(r) : max;
        return `<div class="srow" style="width:${just ? 100 : (sumRatio(r) / max * 100).toFixed(3)}%">${
          r.map(it => sub(it, k++, share * it.ratio / tot)).join("")}</div>`;
      }).join("");
    } else {
      subs = work.series.items.map((it, k) => sub(it, k, layout === "stack" ? share : share * (it.ratio / ratio))).join("");
    }
    const sg = work.series.gap != null ? ` style="--series-gap:${work.series.gap}rem"` : "";
    media = `<div class="${frameCls} series s-${layout === "stack" ? "stack" : layout === "grid" ? "grid" : "row"}" data-open="${work.id}"${sg}>${subs}</div>`;
  } else {
    // vidéo : lue en boucle, sans son, quand elle passe à l'écran (voir main.js)
    const loop = work.type === "video" && work.video?.src
      ? `<video class="loop" muted loop playsinline preload="none" data-src="${esc(work.video.src)}" aria-hidden="true"></video>` : "";
    media = `<div class="${frameCls}" data-open="${work.id}">${picture(work, mediaItems(work)[0], 0, { share, block, eager, lang })}${loop}</div>`;
  }
  // œuvre mise en avant : texte du cartel affiché sous l'œuvre
  const ftxt = block.feature && pick(work.text, lang)
    ? `<p class="ftxt" data-w="${work.id}" data-f="text">${esc(pick(work.text, lang))}</p>` : "";
  return `<figure class="fig c-${pos}${block.feature ? " feat" : ""}" data-i="${work.id}" style="--r:${ratio}">
    ${media}
    ${caption(work, lang, num)}${ftxt}
  </figure>`;
}

/* ===== Un bloc (1 à 3 œuvres, ou une citation) ===== */
export function blockHTML(block, data, { lang, first = false, editable = false, index = 0 }) {
  const style = `--w:${block.w};--wm:${mobileWidth(block)};--x:${block.x};--g:${block.gap}`;
  const seed = block.type === "quote" ? 1000 + block.id : block.ids[0] * 31 + block.ids.length;
  // autocollant sur le coin haut gauche, ou haut droit si un cartel occupe le haut à gauche
  const corner = block.captions?.[0] === "t" ? "tr" : "tl";
  // pas de gribouillis sur le tout premier bloc : il suit directement la bande « Voir le catalogue »
  const dd = editable || index === 0 ? "" : blockDoodles(seed, block.gap, { stickers: block.type !== "quote", corner });
  const attrs = `class="blk${block.type === "quote" ? " q" : ""}" style="${style}" data-b="${index}"`;

  if (block.type === "quote") {
    const q = data.quotes.find(x => x.id === block.id);
    if (!q) return "";
    return `<div ${attrs}>${dd}<blockquote>
      <p data-q="${q.id}" data-f="text">${esc(UI[lang].quote(pick(q.text, lang)))}</p>
      <footer data-q="${q.id}" data-f="who">${esc(pick(q.who, lang))}</footer>
    </blockquote></div>`;
  }

  const works = block.ids.map(id => data.works.find(w => w.id === id)).filter(Boolean);
  const total = works.reduce((s, w) => s + workRatio(w), 0);
  const figs = works.map((w, k) => figure(w, block.captions?.[k] || "b", {
    accent: (block.accent || []).includes(w.id),
    share: works.length > 1 ? workRatio(w) / total : 1,
    block, lang, eager: first && k === 0, num: data.nums?.get(w.id)
  })).join("");
  const inner = works.length > 1 ? `<div class="grp${works.length > 2 ? " g3" : ""}">${figs}</div>` : figs;
  return `<div ${attrs}>${dd}${inner}</div>`;
}

/**
 * Construit tout le parcours dans `container`.
 * @param {HTMLElement} container
 * @param {{works:Array, quotes:Array, layout:{zones:Array}}} data
 * @param {{lang:string, editable?:boolean}} opt
 */
export function renderRoute(container, data, { lang, editable = false }) {
  let index = 0;
  // numéro affiché = position dans le parcours (et non l'identifiant de l'œuvre)
  data = { ...data, nums: new Map(routeOrder(data.layout).map((id, i) => [id, i + 1])) };
  container.innerHTML = data.layout.zones.map((zone, z) => {
    const blocks = zone.blocks.map(b => blockHTML(b, data, { lang, editable, first: index === 0, index: index++ })).join("");
    return `<section class="zone${z ? " e" : ""}${zone.dark ? " dark" : ""}" data-zone="${zone.color}" data-z="${z}" style="--zb:var(--c-${zone.color});--edge:${edge(z + 3)}">
      <div class="wrap">${blocks}</div>
    </section>`;
  }).join("");
}

/* Change la langue des textes du parcours, sans reconstruire */
export function translateRoute(root, data, lang) {
  const u = UI[lang];
  const byId = new Map(data.works.map(w => [w.id, w]));
  root.querySelectorAll("[data-w]").forEach(el => {
    const w = byId.get(+el.dataset.w);
    if (!w) return;
    const title = pick(w.title, lang);
    if (el.dataset.f === "title") el.textContent = title;
    else if (el.dataset.f === "alt") el.alt = pick(mediaItems(w)[+el.dataset.k || 0].alt, lang);
    else if (el.dataset.f === "text") el.textContent = pick(w.text, lang);
    else if (el.dataset.f === "open") el.setAttribute("aria-label", `${u.open} ${title}`);
  });
  root.querySelectorAll("[data-q]").forEach(el => {
    const q = data.quotes.find(x => x.id === +el.dataset.q);
    if (!q) return;
    el.textContent = el.dataset.f === "text" ? u.quote(pick(q.text, lang)) : pick(q.who, lang);
  });
}

/* Liste des œuvres dans l'ordre du parcours (pour le compteur et « précédente / suivante ») */
export function routeOrder(layout) {
  return layout.zones.flatMap(z => z.blocks.filter(b => b.type === "works").flatMap(b => b.ids));
}

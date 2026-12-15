/* =====================================================================
   Textes de l'interface, en français et en anglais.
   Les textes des œuvres et des citations sont dans /data.
   La traduction anglaise est une proposition, à relire.
   ===================================================================== */

export const LANGS = ["fr", "en"];
const STORE_KEY = "velosition-lang";

export const UI = {
  fr: {
    metaTitle: "Vélo'sition – Étage Voltaire",
    metaDesc: "Vélo'sition, exposition virtuelle de l'Étage Voltaire : une vingtaine d'œuvres autour du vélo en ville, présentées du 18 au 29 novembre 2026 au 210 Bd Voltaire, Paris 11.",
    ogLocale: "fr_FR",
    skip: "Aller au parcours",
    langGroup: "Langue",
    sub: "Une exposition intimiste pour les amoureux.ses du vélo et de ce qu'il représente : liberté, créativité, évasion.",
    more: "En savoir plus",
    pill: "Exposition virtuelle",
    retro: "La rétrospective",
    date: "Du 18 au 29 novembre 2026",
    addr1: "ÉTAGE VOLTAIRE,",
    addr2: "210 Bd Voltaire, Paris 11.",
    c1: "Sortir du vélo-sport, voire vélo-performance, et célébrer le tous.tes-à-vélo, toujours-vélo. Du vélo-matin à la vélo-balade, en vélo-mocassins, ou en vélib-couinant. Vélo-vélo-vélo.",
    c2: "Telle était l'ambition de la Vélo'sition, qui a exposé une vingtaine d'œuvres soigneusement sélectionnées pour leur illustration des plus diverses de la pratique cycliste urbaine.",
    enter: "Entrer dans l'expo",
    carousel: "Photos de l'exposition",
    prevPhoto: "Photo précédente",
    nextPhoto: "Photo suivante",
    ph1: "Une quinzaine de personnes rassemblées autour d'une table basse, papiers et ciseaux en main, sous des dessins de vélos accrochés au mur.",
    ph2: "Cinq visiteurs debout, bras croisés ou mains dans les poches, regardent attentivement une œuvre.",
    ph3: "Une personne, verre à la main, parle devant les œuvres accrochées au mur.",
    ph4: "Accrochage au mur : plusieurs photographies de cyclistes et leurs cartels.",
    route: "Le parcours des œuvres",
    thx: "Remerciements",
    t1: "Un immense merci à tous.tes les artistes qui ont confié leurs œuvres à la Vélo’sition, ainsi qu’à tous.tes les curieux.ses venu.e.s au vernissage.",
    t2: "Merci aussi à celles et ceux qui ont cru en ce projet dès la première idée : votre enthousiasme a été précieux pour donner vie à cette exposition, la première, je l’espère, d’une longue série.",
    rights: "Œuvres et photographies © les artistes",
    top: "Retour en haut",
    open: "Voir le cartel complet :",
    close: "Fermer",
    prev: "← Précédente",
    next: "Suivante →",
    zoom: "Zoomer",
    unzoom: "Dézoomer",
    zoomArea: "Image agrandie : utilisez les flèches pour vous déplacer",
    play: "Lire la vidéo",
    videoSoon: "Vidéo bientôt disponible",
    soundOn: "Activer le son",
    soundOff: "Couper le son",
    position: (n, total) => `Œuvre ${n} sur ${total}`,
    seriesGroup: "Images de la série",
    seriesItem: (k, n) => `Image ${k} sur ${n}`,
    quote: q => `« ${q} »`
  },
  en: {
    metaTitle: "Vélo'sition – Étage Voltaire",
    metaDesc: "Vélo'sition, a virtual exhibition by Étage Voltaire: around twenty works about cycling in the city, shown from 18 to 29 November 2026 at 210 Bd Voltaire, Paris 11.",
    ogLocale: "en_GB",
    skip: "Skip to the exhibition",
    langGroup: "Language",
    sub: "An intimate exhibition for lovers of cycling and of what it stands for: freedom, creativity, escape.",
    more: "Find out more",
    pill: "Virtual exhibition",
    retro: "The retrospective",
    date: "From 18 to 29 November 2026",
    addr1: "ÉTAGE VOLTAIRE,",
    addr2: "210 Bd Voltaire, Paris 11.",
    c1: "Stepping away from sport-cycling, even performance-cycling, and celebrating everybody-on-a-bike, always-on-a-bike. From morning-bike to leisure-ride, in loafer-bike, or on a squeaky-Vélib'. Bike-bike-bike.",
    c2: "Such was the ambition of Vélo'sition, which showed around twenty works carefully selected to illustrate the most varied forms of urban cycling.",
    enter: "Enter the exhibition",
    carousel: "Photos of the exhibition",
    prevPhoto: "Previous photo",
    nextPhoto: "Next photo",
    ph1: "Around fifteen people gathered round a coffee table, paper and scissors in hand, under bike drawings pinned to the wall.",
    ph2: "Five visitors standing, arms crossed or hands in pockets, looking closely at a work.",
    ph3: "A person, glass in hand, speaking in front of the works hung on the wall.",
    ph4: "Wall display: several photographs of cyclists with their labels.",
    route: "The exhibition route",
    thx: "Acknowledgements",
    t1: "A huge thank you to all the artists who entrusted their works to Vélo’sition, and to all the curious minds who came to the opening night.",
    t2: "Thanks also to everyone who believed in this project from the very first idea: your enthusiasm was invaluable in bringing this exhibition to life, the first, I hope, of a long series.",
    rights: "Works and photographs © the artists",
    top: "Back to top",
    open: "View the full label:",
    close: "Close",
    prev: "← Previous",
    next: "Next →",
    zoom: "Zoom in",
    unzoom: "Zoom out",
    zoomArea: "Enlarged image: use the arrow keys to move around",
    play: "Play the video",
    videoSoon: "Video coming soon",
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    position: (n, total) => `Work ${n} of ${total}`,
    seriesGroup: "Images in the series",
    seriesItem: (k, n) => `Image ${k} of ${n}`,
    quote: q => `“${q}”`
  }
};

/* langue de départ : ?lang= dans l'URL, sinon choix mémorisé, sinon langue du navigateur */
export function initialLang() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(fromUrl)) return fromUrl;
  let saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch { /* stockage indisponible (navigation privée) */ }
  if (LANGS.includes(saved)) return saved;
  return (navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function rememberLang(lang) {
  try { localStorage.setItem(STORE_KEY, lang); } catch { /* sans conséquence */ }
}

/* champ bilingue {fr, en} → texte dans la langue voulue (repli sur le français) */
export const pick = (value, lang) => (value && typeof value === "object" ? value[lang] ?? value.fr : value ?? "");

/**
 * Applique la langue aux textes fixes de la page :
 *   data-i18n="clé"            → textContent
 *   data-i18n-aria="clé"       → aria-label
 * et met à jour <html lang>, <title>, la description et Open Graph.
 */
export function applyStatic(lang, root = document) {
  const u = UI[lang];
  root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = u[el.dataset.i18n]; });
  root.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", u[el.dataset.i18nAria]));
  root.querySelectorAll("[data-i18n-alt]").forEach(el => { el.alt = u[el.dataset.i18nAlt]; });
  if (root !== document) return;
  document.documentElement.lang = lang;
  document.title = u.metaTitle;
  const set = (sel, val) => document.querySelector(sel)?.setAttribute("content", val);
  set('meta[name="description"]', u.metaDesc);
  set('meta[property="og:description"]', u.metaDesc);
  set('meta[name="twitter:description"]', u.metaDesc);
  set('meta[property="og:locale"]', u.ogLocale);
}

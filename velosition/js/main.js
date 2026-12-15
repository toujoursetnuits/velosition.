/* =====================================================================
   Démarrage : chargement des données, construction, apparitions au défilement,
   barre du haut (couleur du bloc, progression, compteur), langue.
   ===================================================================== */
import { initialLang, rememberLang, applyStatic, LANGS } from "./i18n.js";
import { renderRoute, translateRoute, routeOrder, pad } from "./render.js";
import { edge } from "./doodles.js";
import { initModal } from "./modal.js";

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let lang = initialLang();

/* chemins relatifs à ce fichier : la page fonctionne aussi dans un sous-dossier */
const dataUrl = f => new URL(`../data/${f}`, import.meta.url);
const load = f => fetch(dataUrl(f)).then(r => { if (!r.ok) throw new Error(`${f} : ${r.status}`); return r.json(); });

const [works, quotes, layout] = await Promise.all([load("works.json"), load("quotes.json"), load("layout.json")]);
const data = { works, quotes, layout };
const order = routeOrder(layout);

/* ===== Construction ===== */
const route = document.getElementById("route");
renderRoute(route, data, { lang });
document.querySelectorAll("[data-edge]").forEach(el => el.style.setProperty("--edge", edge(+el.dataset.edge)));
applyStatic(lang);
syncLangButtons();

/* ===== Apparitions au défilement ===== */
const reveal = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); }
}, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
const revealables = document.querySelectorAll(".blk, .dd");
if (reduceMotion.matches) revealables.forEach(el => el.classList.add("in"));
else revealables.forEach(el => reveal.observe(el));

/* ===== Vidéos du parcours : lecture automatique (sans son) quand elles sont à l'écran ===== */
const loops = [...document.querySelectorAll("video.loop")];
if (loops.length && !reduceMotion.matches) {
  const vio = new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        v.play().then(() => v.parentElement.classList.add("playing")).catch(() => {});
      } else if (!v.paused) v.pause();
    }
  }, { threshold: 0.5 });
  loops.forEach(v => vio.observe(v));
  // en pause pendant que le cartel est ouvert, reprise à la fermeture
  const dlg = document.getElementById("dlg");
  new MutationObserver(() => {
    loops.forEach(v => {
      if (dlg.open) v.pause();
      else if (v.src) { vio.unobserve(v); vio.observe(v); } // l'observateur relance si elle est à l'écran
    });
  }).observe(dlg, { attributes: true, attributeFilter: ["open"] });
}

/* ===== Carrousel « Rétrospective » ===== */
(function carousel() {
  const box = document.querySelector(".carrousel");
  if (!box) return;
  const slides = [...box.querySelectorAll(".diapo")];
  let cur = 0, paused = false;
  const show = n => {
    slides[cur].classList.remove("active");
    cur = (n + slides.length) % slides.length; // revient au début après la dernière
    slides[cur].classList.add("active");
    slides[cur].querySelector("img").loading = "eager";
  };
  box.querySelector(".fleche-gauche").addEventListener("click", () => show(cur - 1));
  box.querySelector(".fleche-droite").addEventListener("click", () => show(cur + 1));
  // défilement automatique toutes les 4 secondes, en pause au survol ou au clavier
  if (reduceMotion.matches) return;
  setInterval(() => { if (!paused && !document.hidden) show(cur + 1); }, 4000);
  box.addEventListener("mouseenter", () => (paused = true));
  box.addEventListener("mouseleave", () => (paused = false));
  box.addEventListener("focusin", () => (paused = true));
  box.addEventListener("focusout", () => (paused = false));
})();

/* ===== Barre : couleur du bloc courant, progression, compteur ===== */
const zones = [...document.querySelectorAll(".zone")];
const figs = [...document.querySelectorAll(".fig")];
const prog = document.getElementById("prog");
const cnt = document.getElementById("cnt");
const bar = document.querySelector(".bar");
let ticking = false;

function update() {
  ticking = false;
  const barH = bar.offsetHeight;
  // lectures groupées, puis écritures (évite les recalculs de mise en page)
  let zone = zones[0];
  for (const el of zones) if (el.getBoundingClientRect().top <= barH) zone = el;
  let seen = 0;
  const line = innerHeight * 0.55;
  for (const f of figs) if (f.getBoundingClientRect().top < line) seen++;
  const max = Math.max(1, root.scrollHeight - innerHeight);
  const p = Math.min(1, Math.max(0, scrollY / max));

  root.style.setProperty("--bgc", `var(--c-${zone.dataset.zone})`);
  // ton du bloc (clair / sombre) déclaré en CSS par --tone : la barre suit
  const tone = getComputedStyle(zone).getPropertyValue("--tone").trim() || "light";
  if (root.dataset.tone !== tone) root.dataset.tone = tone;
  prog.style.transform = `scaleX(${p})`;
  cnt.textContent = seen ? `${pad(seen)} / ${pad(order.length)}` : "";
}
const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
addEventListener("scroll", requestUpdate, { passive: true });
addEventListener("resize", requestUpdate);
update();

/* ===== Cartel complet ===== */
const modal = initModal({ works, order, getLang: () => lang });
route.addEventListener("click", e => {
  const t = e.target.closest("[data-open]");
  // dans une série, on ouvre le cartel sur l'image cliquée
  if (t) modal.open(+t.dataset.open, t.closest("figure")?.querySelector(".bike"), +(e.target.closest(".si")?.dataset.k || 0));
});

/* ===== Langue ===== */
function syncLangButtons() {
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.l === lang)));
}
function setLang(next) {
  if (next === lang || !LANGS.includes(next)) return;
  // repère : premier bloc visible, pour le garder au même endroit si les textes changent de longueur
  const anchor = [...document.querySelectorAll(".blk, .zone")].find(el => el.getBoundingClientRect().bottom > 0);
  const before = anchor?.getBoundingClientRect().top;
  lang = next;
  rememberLang(lang);
  applyStatic(lang);
  translateRoute(route, data, lang);
  syncLangButtons();
  modal.refresh();
  if (anchor) {
    const diff = anchor.getBoundingClientRect().top - before;
    if (Math.abs(diff) > 1) scrollBy({ top: diff, behavior: "instant" });
  }
  // l'URL de partage reflète la langue sans recharger la page
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  update();
}
document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));

root.classList.add("ready");

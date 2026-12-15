/* =====================================================================
   Cartel complet : fenêtre <dialog> avec zoom, vidéo, précédente / suivante.
   ===================================================================== */
import { UI, pick } from "./i18n.js";
import { imageSet, pad, mediaItems } from "./render.js";

const PLAY_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5v15l12.5-7.5z"/></svg>`;
const FOCUSABLE = 'button:not([disabled]):not([hidden]), [href], video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * @param {{works:Array, order:number[], getLang:()=>string}} opt
 *   order : numéros des œuvres dans l'ordre du parcours
 */
export function initModal({ works, order, getLang }) {
  const $ = id => document.getElementById(id);
  const dlg = $("dlg"), zw = $("m-zoom"), zin = $("m-zin");
  const zbtn = $("m-zbtn"), sound = $("m-sound");
  const byId = new Map(works.map(w => [w.id, w]));
  let current = order[0];
  let sub = 0; // image affichée, pour une œuvre en série
  let opener = null; // élément qui a ouvert le cartel (le focus y revient)
  let video = null;

  const u = () => UI[getLang()];
  const isZoomed = () => zw.classList.contains("zoomed");

  /* ----- zoom ----- */
  function setZoom(on, fx = 0.5, fy = 0.5) {
    zw.classList.toggle("zoomed", on);
    zbtn.setAttribute("aria-pressed", String(on));
    zbtn.textContent = on ? u().unzoom : u().zoom;
    // au zoom, la zone devient défilable au clavier (flèches) et reçoit un nom
    if (on) {
      // au zoom, on force la grande image
      if (img?.dataset.large && img.srcset) { img.removeAttribute("srcset"); img.src = img.dataset.large; }
      zw.tabIndex = 0;
      zw.setAttribute("role", "region");
      zw.setAttribute("aria-label", u().zoomArea);
      // centre la vue sur le point cliqué
      zw.scrollLeft = fx * (zw.scrollWidth - zw.clientWidth);
      zw.scrollTop = fy * (zw.scrollHeight - zw.clientHeight);
    } else {
      zw.tabIndex = -1;
      zw.removeAttribute("role");
      zw.removeAttribute("aria-label");
      zw.scrollLeft = zw.scrollTop = 0;
    }
  }
  const ratioIn = e => {
    const b = zw.getBoundingClientRect();
    return [Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (e.clientY - b.top) / b.height))];
  };
  zw.addEventListener("click", e => {
    if (zw.classList.contains("is-video")) return;
    if (isZoomed()) setZoom(false);
    else setZoom(true, ...ratioIn(e));
  });
  // à la souris, l'image zoomée suit le pointeur ; au doigt, on fait glisser normalement
  zw.addEventListener("pointermove", e => {
    if (!isZoomed() || e.pointerType !== "mouse") return;
    const [fx, fy] = ratioIn(e);
    zw.scrollLeft = fx * (zw.scrollWidth - zw.clientWidth);
    zw.scrollTop = fy * (zw.scrollHeight - zw.clientHeight);
  });
  zbtn.addEventListener("click", () => {
    setZoom(!isZoomed());
    if (isZoomed()) zw.focus();
  });

  /* ----- vidéo : lancée au clic seulement, muette par défaut ----- */
  function stopVideo() {
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); video = null; }
    sound.hidden = true;
  }
  function startVideo(work) {
    const v = work.video;
    video = document.createElement("video");
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.poster = v.poster || imageSet(work.image).large;
    video.src = v.src;
    const captions = pick(v.captions, getLang());
    if (captions) {
      const track = document.createElement("track");
      Object.assign(track, { kind: "captions", src: captions, srclang: getLang(), label: getLang().toUpperCase(), default: true });
      video.append(track);
    }
    zin.replaceChildren(video);
    if (v.hasSound) { sound.hidden = false; updateSound(); }
    video.addEventListener("volumechange", updateSound);
    video.play().catch(() => { /* lecture bloquée : les contrôles restent disponibles */ });
    video.focus();
  }
  function updateSound() {
    if (!video) return;
    sound.setAttribute("aria-pressed", String(!video.muted));
    sound.textContent = video.muted ? u().soundOn : u().soundOff;
  }
  sound.addEventListener("click", () => { if (video) { video.muted = !video.muted; updateSound(); } });

  /* ----- contenu ----- */
  let img = null; // image affichée dans le cartel

  function fillMedia() {
    const work = byId.get(current), t = u();
    const items = mediaItems(work), item = items[sub] || items[0];
    stopVideo();
    setZoom(false);
    const { small, large } = imageSet(item.image);
    const isVideo = work.type === "video" && !!work.video;
    zw.style.setProperty("--r", item.ratio);
    drawSeriesNav(items.length);
    zw.classList.toggle("is-video", isVideo);
    zbtn.hidden = isVideo;

    img = new Image();
    img.decoding = "async";
    img.dataset.large = large;
    if (isVideo && work.video.poster) img.src = work.video.poster;
    else {
      img.srcset = `${small} 1000w, ${large} 2400w`;
      img.sizes = "(max-width: 720px) 94vw, 560px";
      img.src = large;
    }
    zin.replaceChildren(img);

    if (isVideo) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "play";
      if (work.video.src) {
        btn.innerHTML = PLAY_ICON;
        btn.setAttribute("aria-label", t.play);
        btn.addEventListener("click", () => startVideo(work));
      } else {
        btn.disabled = true;
        btn.textContent = t.videoSoon;
      }
      zin.append(btn);
    }
  }

  /* boutons 1, 2, 3 pour passer d'une image à l'autre dans une série */
  function drawSeriesNav(n) {
    const nav = $("m-series");
    nav.hidden = n < 2;
    nav.setAttribute("aria-label", u().seriesGroup);
    nav.replaceChildren(...(n < 2 ? [] : Array.from({ length: n }, (_, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pillbtn";
      b.textContent = k + 1;
      b.setAttribute("aria-label", u().seriesItem(k + 1, n));
      b.setAttribute("aria-pressed", String(k === sub));
      b.addEventListener("click", () => { sub = k; fillMedia(); fillText(); nav.children[k].focus(); });
      return b;
    })));
  }

  function fillText() {
    const work = byId.get(current), lang = getLang(), t = UI[lang];
    const items = mediaItems(work);
    if (img) img.alt = pick((items[sub] || items[0]).alt, lang);
    $("m-num").textContent = `(${pad(order.indexOf(current) + 1)}) / ${pad(order.length)}`;
    $("m-num").setAttribute("aria-label", t.position(order.indexOf(current) + 1, order.length));
    $("m-title").textContent = pick(work.title, lang);
    $("m-artist").textContent = `${work.artist} · ${work.year}`;
    $("m-tech").textContent = pick(work.technique, lang);
    $("m-text").textContent = pick(work.text, lang);
  }

  function fill() { fillMedia(); fillText(); }

  /* libellés des boutons (aussi appelé au changement de langue) */
  function labels() {
    const t = u();
    $("m-close").setAttribute("aria-label", t.close);
    $("m-prev").textContent = t.prev;
    $("m-next").textContent = t.next;
    zbtn.textContent = isZoomed() ? t.unzoom : t.zoom;
    updateSound();
  }

  function go(step) {
    const i = order.indexOf(current);
    current = order[(i + step + order.length) % order.length];
    sub = 0;
    fill();
    $("m-live").textContent = `${pick(byId.get(current).title, getLang())}, ${u().position(order.indexOf(current) + 1, order.length)}`;
  }

  /* ----- ouverture / fermeture ----- */
  function open(id, trigger, k = 0) {
    if (!byId.has(id)) return;
    current = id;
    sub = k;
    opener = trigger || document.activeElement;
    labels();
    fill();
    // bloque le défilement de la page (en compensant la barre de défilement)
    document.documentElement.style.paddingRight = `${innerWidth - document.documentElement.clientWidth}px`;
    document.documentElement.classList.add("locked");
    dlg.showModal();
    $("m-close").focus();
  }
  dlg.addEventListener("close", () => {
    stopVideo();
    setZoom(false);
    document.documentElement.classList.remove("locked");
    document.documentElement.style.paddingRight = "";
    $("m-live").textContent = "";
    if (opener?.isConnected) opener.focus();
  });
  $("m-close").addEventListener("click", () => dlg.close());
  $("m-prev").addEventListener("click", () => go(-1));
  $("m-next").addEventListener("click", () => go(1));
  // clic sur le fond sombre (en dehors du contenu)
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

  dlg.addEventListener("keydown", e => {
    // flèches : naviguer entre les œuvres, sauf si l'image zoomée ou la vidéo a le focus
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !(isZoomed() && e.target === zw) && e.target.tagName !== "VIDEO") {
      e.preventDefault();
      go(e.key === "ArrowLeft" ? -1 : 1);
    }
    // piège du focus : Tab reste dans le cartel
    if (e.key === "Tab") {
      const items = [...dlg.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null || el === zw);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  return {
    open,
    /* changement de langue pendant que le cartel est ouvert : on met à jour sans rouvrir */
    refresh() { labels(); if (dlg.open) { fillText(); drawSeriesNav(mediaItems(byId.get(current)).length); } }
  };
}

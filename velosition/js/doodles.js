/* =====================================================================
   Gribouillis dessinés à la main (SVG) et bords déchirés des blocs.
   Tout est décoratif : aria-hidden, pas d'interaction.
   ===================================================================== */

/* générateur pseudo-aléatoire à graine : la page est identique à chaque visite */
export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* bord irrégulier (découpe en dents, comme du papier déchiré) */
export function edge(seed) {
  const r = rng(seed * 97 + 5);
  const pts = ["0% 100%"];
  let x = 0;
  while (x < 100) { pts.push(`${x.toFixed(1)}% ${(8 + r() * 78).toFixed(0)}%`); x += 2.5 + r() * 6; }
  pts.push(`100% ${(8 + r() * 60).toFixed(0)}%`, "100% 100%");
  return `polygon(${pts.join(",")})`;
}

/* ===== Formes ===== */
const P = d => `<path d="${d}" pathLength="1"/>`;
const C = (x, y, r, i) =>
  `<circle class="f" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" style="transition-delay:${(i * 0.07).toFixed(2)}s"/>`;

const SHAPES = {
  dots: r => [[18, 24, 9], [50, 14, 5], [78, 30, 11], [32, 56, 6], [64, 68, 8], [16, 80, 5], [88, 82, 6]]
    .map((a, i) => C(a[0] + (r() - 0.5) * 8, a[1] + (r() - 0.5) * 8, a[2] * (0.8 + r() * 0.5), i)).join(""),
  grid: r => {
    let s = "";
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) s += C(20 + x * 30 + (r() - 0.5) * 5, 20 + y * 30 + (r() - 0.5) * 5, 7 + r() * 2.5, y * 3 + x);
    return s;
  },
  polka: r => C(50, 50, 30 + r() * 8, 0) + C(88, 16, 7, 1) + C(12, 86, 5, 2),
  ring: () => P("M52 10 C78 8 94 30 90 54 C86 78 60 92 38 86 C14 80 6 54 16 32 C24 16 44 8 62 14") + P("M58 20 C74 24 84 40 80 58 C76 74 58 82 42 78"),
  squig: () => P("M6 58 C16 26 28 26 33 54 S50 86 58 54 S75 24 83 50 S93 72 97 56"),
  spiral: () => P("M50 50 C54 45 60 52 55 57 C48 64 38 55 43 45 C50 33 66 40 64 57 C61 75 38 74 31 57 C24 38 40 22 60 25 C82 29 90 56 76 76"),
  sun: r => {
    let s = C(50, 50, 9, 0);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283 + (r() - 0.5) * 0.25, r1 = 17 + r() * 4, r2 = 34 + r() * 14;
      s += P(`M${(50 + Math.cos(a) * r1).toFixed(1)} ${(50 + Math.sin(a) * r1).toFixed(1)} L${(50 + Math.cos(a) * r2).toFixed(1)} ${(50 + Math.sin(a) * r2).toFixed(1)}`);
    }
    return s;
  },
  wheel: () => P("M50 10 C73 9 91 28 90 51 C89 74 70 91 48 90 C26 89 9 71 10 49 C11 28 28 11 52 10") + P("M50 14 L49 86") + P("M13 49 L88 51") + P("M24 24 L76 77") + P("M77 23 L23 76") + P("M50 42 C57 42 58 56 50 57 C43 57 43 43 50 42"),
  ast: () => P("M50 8 L52 92") + P("M12 28 L88 72") + P("M88 26 L14 74"),
  hatch: r => [0, 1, 2, 3, 4].map(i => P(`M${14 + i * 16 + r() * 4} ${84 - r() * 6} L${36 + i * 16 + r() * 4} ${14 + r() * 6}`)).join(""),
  loops: () => P("M4 62 C18 20 38 20 31 50 C24 82 6 62 30 40 C50 22 62 42 52 60 C46 74 34 66 46 50 C60 30 80 36 74 58 C70 72 84 78 96 48"),
  star: () => P("M50 8 L58 38 L90 40 L64 58 L74 90 L48 70 L22 90 L32 58 L8 38 L40 36 Z"),
  cross: () => P("M50 14 L50 86") + P("M14 50 L86 50")
};
const KINDS = ["dots", "dots", "grid", "grid", "polka", "ring", "squig", "spiral", "sun", "wheel", "ast", "hatch", "loops", "star", "cross"];
const STICKERS = ["dots", "polka", "ring", "star", "cross", "grid"];

/**
 * Un gribouillis.
 * @param {string} kind  forme (clé de SHAPES)
 * @param {number} size  taille en px (multipliée par --ds)
 * @param {"a"|"i"} col  a = couleur d'accent, i = couleur d'encre
 * @param {number} rot   rotation en degrés
 * @param {string} pos   positionnement CSS (left/top/right/bottom)
 * @param {object} opt   { sticker, rough, r }
 */
export function doodle(kind, size, col, rot, pos, { sticker = false, rough = false, r = rng(11) } = {}) {
  const cls = `dd${sticker ? " st" : ""}${rough ? " rough" : ""}`;
  const c = col === "a" ? "var(--accent)" : "var(--ink)";
  return `<span class="${cls}" aria-hidden="true" style="--s:${size};--c:${c};--rot:${rot}deg;${pos}"><svg viewBox="0 0 100 100" focusable="false">${SHAPES[kind](r)}</svg></span>`;
}

/**
 * Gribouillis d'un bloc du parcours. La graine dépend du bloc (et non de sa place),
 * pour que les dessins suivent le bloc quand on réordonne avec « Agencer ».
 * @param {number} seed
 * @param {number} gap     espace au-dessus du bloc (rem) : les dessins libres s'y logent
 * @param {object} opt     stickers : autoriser les autocollants ; corner : coin de l'œuvre ("tl" ou "tr")
 */
export function blockDoodles(seed, gap, { stickers = true, corner = "tl" } = {}) {
  const r = rng(seed);
  let out = "";
  let stuck = false;
  const n = r() < 0.6 ? 2 : 1;
  for (let k = 0; k < n; k++) {
    const sticker = stickers && !stuck && r() < 0.3;
    const list = sticker ? STICKERS : KINDS;
    const kind = list[Math.floor(r() * list.length)];
    const size = Math.round((sticker ? 40 : 50) + r() * (sticker ? 50 : 100));
    const col = r() < 0.65 ? "a" : "i";
    const rot = Math.round(-30 + r() * 60);
    let pos;
    if (sticker) {
      // autocollant posé à cheval sur un coin de l'œuvre
      stuck = true;
      const off = `calc(${-Math.round(size * 0.38)}px * var(--ds))`;
      pos = `${corner === "tr" ? "right" : "left"}:${off};top:${off}`;
    } else {
      // dessin libre, dans l'espace vide au-dessus du bloc
      const left = Math.round(-8 + r() * 100);
      const lift = (gap * (0.1 + r() * 0.5)).toFixed(1);
      pos = `left:${left}%;top:calc(${-size}px * var(--ds) - ${lift}rem * var(--gm))`;
    }
    // seuls les autocollants reçoivent le filtre « tremblé » (performance)
    out += doodle(kind, size, col, rot, pos, { sticker, rough: sticker, r });
  }
  return out;
}

/* ===== Compositions fixes (hero, mot de la commissaire, remerciements) ===== */
export const SCENES = {
  hero: () =>
    doodle("sun", 190, "a", 6, "top:8%;right:5vw", { rough: true }) +
    doodle("grid", 110, "a", 0, "top:14%;left:40vw") +
    doodle("squig", 160, "i", -8, "top:24%;left:5vw", { rough: true }) +
    doodle("ring", 90, "i", 12, "top:26%;right:30vw") +
    doodle("polka", 120, "a", 0, "top:36%;right:12vw"),
  intro: () =>
    doodle("hatch", 90, "a", 0, "top:3rem;right:9vw") +
    doodle("loops", 190, "i", -6, "bottom:-2rem;left:8vw", { rough: true }) +
    doodle("dots", 100, "a", 0, "top:2.5rem;left:52vw"),
  thx: () =>
    doodle("sun", 200, "a", -8, "top:4rem;right:6vw", { rough: true }) +
    doodle("grid", 110, "a", 0, "bottom:9rem;left:5vw") +
    doodle("polka", 120, "a", 0, "bottom:1rem;right:4vw")
};

/* petite icône de vélo dessinée à la main (bouton du mini-cartel) */
export const BIKE_ICON = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M8 68 C7 56 18 49 28 51 C40 54 45 68 38 78 C30 88 13 86 9 75"/><path d="M60 68 C59 56 70 49 80 51 C92 54 97 68 90 78 C82 88 65 86 61 75"/><path d="M24 68 L44 38 L72 38 L78 68"/><path d="M24 68 L50 68 L72 38"/><path d="M44 38 L50 68"/><path d="M72 38 L70 27 L82 25"/><path d="M36 32 L52 31"/></svg>`;

# Vélo'sition – exposition virtuelle

Page d'archive de l'exposition **Vélo'sition**, présentée à l'Étage Voltaire (210 Bd Voltaire, Paris 11) du 18 au 29 novembre 2026.

Site statique : HTML, CSS et JavaScript, **sans framework ni étape de build**. Le dossier `velosition/` est autonome : il pourra devenir une page du futur site qui regroupera toutes les expositions virtuelles.

Le dépôt forme **un seul site** : l'ancien site reste à la racine (`/`) et l'exposition est servie sous `/velosition/`.

## Arborescence

```
velosition/
├── index.html            la page
├── css/style.css         styles ; couleurs, polices et échelles en tête de fichier
├── js/
│   ├── main.js           démarrage, apparitions, barre du haut (couleur, progression, compteur)
│   ├── render.js         construit le parcours à partir des données
│   ├── modal.js          cartel complet : zoom, vidéo, précédente / suivante
│   ├── i18n.js           textes de l'interface FR / EN
│   └── doodles.js        gribouillis SVG et bords déchirés
├── data/
│   ├── works.json        les œuvres (cartels FR / EN)
│   ├── quotes.json       les citations
│   └── layout.json       la mise en page du parcours
├── images/
│   ├── works/            images des œuvres (WebP, 2 tailles)
│   ├── og.jpg            image de partage (réseaux sociaux)
│   ├── favicon.svg, apple-touch-icon.png
├── fonts/                DM Sans et Permanent Marker (WOFF2, auto-hébergées)
├── admin/layout.html     outil interne « Agencer »
├── scripts/              outils locaux (non nécessaires en ligne)

(à la racine du dépôt : vercel.json et robots.txt, communs aux deux pages)
```

## Lancer en local

Les données sont chargées avec `fetch`, il faut donc un petit serveur (ouvrir `index.html` en double-cliquant ne suffit pas).

Depuis la racine du dépôt (comme en ligne) :

```bash
python3 -m http.server 8000
# ou : npx serve .
```

Puis ouvrir <http://localhost:8000/velosition/> (l'ancien site reste sur <http://localhost:8000/>). L'outil d'agencement est sur <http://localhost:8000/velosition/admin/layout.html>.

## Remplacer les images

Les images actuelles sont des **images provisoires** grises à pois. Chaque œuvre a deux fichiers WebP dans `images/works/` :

- `01-1000.webp` (environ 1000 px sur le grand côté, pour le parcours) ;
- `01-2400.webp` (environ 2400 px, pour le cartel complet et le zoom).

Pour remplacer une image, il suffit de déposer deux fichiers portant **le même nom**. Le plus simple est d'utiliser le script fourni :

1. Installer [Node.js](https://nodejs.org) (version 18 ou plus), une seule fois.
2. Mettre les photos d'origine (JPG, PNG ou TIFF) dans `images/originals/`, nommées `01.jpg`, `02.jpg`… selon le numéro de l'œuvre. Ce dossier n'est pas envoyé sur Git.
3. Lancer :
   ```bash
   cd velosition/scripts
   npm install        # une seule fois
   npm run images
   ```
4. Le script crée `01-1000.webp` et `01-2400.webp` dans `images/works/` et affiche le **ratio** (largeur ÷ hauteur) de chaque image : reportez-le dans le champ `"ratio"` de l'œuvre dans `data/works.json`, pour que la place réservée corresponde à l'image.

On peut aussi passer d'autres dossiers : `node optimize-images.mjs ../mes-photos ../images/works`.

Si le nombre d'œuvres change, `npm run placeholders` recrée les images provisoires manquantes (il ne touche jamais aux vraies images, sauf avec `--force`).

## Modifier les textes

| Quoi | Où |
|---|---|
| Cartels (titre, artiste, année, technique, texte, texte alternatif) | `data/works.json` |
| Citations et leur source | `data/quotes.json` |
| Textes de la page (sous-titre, « Rétrospective », remerciements, boutons, descriptions des photos du carrousel…) | `js/i18n.js` |

Chaque texte traduisible s'écrit `{ "fr": "…", "en": "…" }`. Si la version anglaise manque, la page affiche le français.

`index.html` contient aussi les textes français, mais seulement comme **repli** (page lisible avant le chargement du JavaScript, et pour les moteurs de recherche). La référence est `js/i18n.js` : si vous changez un texte, changez-le dans `i18n.js`, et dans `index.html` si vous voulez que le repli soit identique.

### Une œuvre dans `works.json`

```jsonc
{
  "id": 9,
  "type": "video",                       // photo | painting | sculpture | video
  "image": "images/works/09",            // sans la fin "-1000.webp"
  "ratio": 1.78,                         // largeur ÷ hauteur
  "alt": { "fr": "…", "en": "…" },       // description de l'image pour les lecteurs d'écran
  "title": { "fr": "…", "en": "…" },
  "artist": "Hugo Lefèvre",
  "year": 2025,
  "technique": { "fr": "…", "en": "…" },
  "text": { "fr": "…", "en": "…" },
  "video": { "src": "", "poster": "", "hasSound": true, "captions": "" }
}
```

### Vidéos

Le nombre de vidéos dépend uniquement des données : toute œuvre `"type": "video"` avec un bloc `"video"` devient une vidéo.

- `src` : adresse du fichier MP4. Les petites vidéos peuvent aller dans `videos/` (ex. `videos/26.mp4`, 5 Mo) ; au-delà de quelques dizaines de Mo, mieux vaut un hébergement externe (Vercel Blob, Cloudflare R2, Bunny…). Tant que `src` est vide, le cartel affiche « Vidéo bientôt disponible ».
- `poster` : image affichée avant la lecture. Vide = l'image de l'œuvre.
- `hasSound` : affiche le bouton « Activer le son ». La vidéo démarre toujours **au clic et sans son**.
- `captions` : fichier de sous-titres WebVTT (`.vtt`), soit une seule adresse, soit `{ "fr": "…", "en": "…" }`.

## Changer les couleurs, la police, les échelles

Tout est en tête de `css/style.css` :

- `--c-flyer`, `--c-blush`, `--c-rose`, `--c-lilac`, `--c-sky`, `--c-cobalt`, `--c-navy` : les blocs de couleur ;
- `--ink-light` / `--ink-dark` : couleur du texte sur blocs clairs / sombres ;
- `--accent-light` / `--accent-dark` : couleur d'accent (gribouillis, rectangles, barre de progression) ;
- `--font-marker` : l'écriture feutre. Pour la changer, déposer le fichier WOFF2 dans `fonts/`, modifier le `@font-face` « Permanent Marker » et cette variable ;
- `--ds` : taille des gribouillis ; `--gm` : espaces verticaux du parcours (tous deux réduits sur mobile) ;
- `--zoom` : grossissement du zoom (2,4 par défaut).

Les blocs du parcours (rose, lilas, ciel, cobalt) se choisissent dans `data/layout.json` par leur nom (`"color": "lilac"`) ; `"dark": true` passe le texte en clair. Le hero (rose flyer), « Rétrospective » (blanc), la bande « Voir le catalogue » (bleu ciel uni) et les remerciements (marine) sont fixes. Les vidéos du parcours se lisent seules, sans son, quand elles passent à l'écran. Le haut de la page reprend la mise en page du flyer : photos du carrousel dans `images/expo/` (WebP, 1000 et 1600 px), textes dans `js/i18n.js`.

Contraste vérifié (WCAG AA) : texte marine sur rose flyer 6,5:1, blush 13,9:1, rose 10,8:1, lilas 10,9:1, ciel 8,6:1 ; texte ivoire sur cobalt 8,2:1 et sur marine 15,4:1. Si vous changez une couleur, vérifiez-la, par exemple sur <https://webaim.org/resources/contrastchecker/>.

## Agencer le parcours

### `data/layout.json`

Le parcours est une suite de **blocs de couleur** (`zones`), chacun contenant des **blocs** :

```json
{"type":"works","ids":[3,4],"w":58,"x":0.32,"gap":10,"captions":["b","br"],"accent":[]}
{"type":"quote","id":1,"w":52,"x":0.08,"gap":12}
```

- `ids` : 1 à 3 œuvres côte à côte ; `id` : numéro de la citation ;
- `w` : largeur en % ; `x` : position horizontale de 0 (à gauche) à 1 (à droite) ; `gap` : espace au-dessus, en rem ;
- `wm` (facultatif) : largeur sur mobile en % (sinon calculée automatiquement) ;
- `captions` : position du mini-cartel pour chaque œuvre : `b` dessous, `br` dessous à droite, `bo` dessous décalé, `t` dessus, `r` à droite, `l` à gauche, `rt` à droite en haut ;
- `accent` : œuvres qui ont un rectangle de couleur décalé derrière elles.

Le numéro affiché « (07) » est l'`id` de l'œuvre ; « précédente / suivante » et le compteur suivent l'ordre du parcours.

### Outil « Agencer » (`admin/layout.html`)

Page interne, non liée depuis le site, qui affiche le parcours avec les vraies images :

- cliquer un bloc pour le choisir ; le faire glisser à gauche ou à droite ;
- poignée rose de droite : largeur ; poignée du haut : espace au-dessus ;
- panneau de droite : réglages précis, position des cartels, rectangle de couleur, monter / descendre, grouper / isoler des œuvres, couleur des blocs ;
- tout est enregistré automatiquement dans le navigateur ;
- **Exporter** télécharge `layout.json` : le copier dans `data/` (en remplaçant l'ancien), puis publier ;
- **Importer** recharge un fichier, **Réinitialiser** revient au fichier `data/layout.json`.

La page porte une balise `noindex` et Vercel envoie aussi un en-tête `X-Robots-Tag: noindex` sur `/velosition/admin/`. Elle reste cependant accessible à qui connaît l'adresse. Pour la **retirer du site en ligne**, créer à la racine du dépôt un fichier `.vercelignore` contenant :

```
velosition/admin
velosition/scripts
```

Elle restera utilisable en local.

## Déployer sur Vercel

Le projet Vercel existant sert tout le dépôt : **ne pas changer le Root Directory**. L'ancien site reste sur `/`, l'exposition est sur `/velosition/`. Aucun réglage supplémentaire : chaque `git push` sur la branche principale met les deux pages à jour.

Le fichier `vercel.json` à la racine du dépôt ajoute seulement des en-têtes pour `/velosition/` (cache des images une semaine, des polices un an, données toujours revalidées, `noindex` sur l'outil Agencer). Il ne change rien pour l'ancien site.

L'adresse de l'exposition doit finir par `/` (`/velosition/`) : si quelqu'un tape `/velosition`, la page s'y redirige d'elle-même.

### Nom de domaine

Adresse actuelle : `https://velosition-rust.vercel.app/velosition/`. En cas de nom de domaine personnalisé, remplacer `velosition-rust.vercel.app` dans `index.html` (balises `canonical`, `hreflang`, `og:url`, `og:image`, `twitter:image`). L'image de partage doit être une adresse complète pour s'afficher sur les réseaux.

## Langues

- Langue de départ : paramètre `?lang=fr` ou `?lang=en` dans l'adresse, sinon le dernier choix du visiteur, sinon la langue du navigateur (français si le navigateur est en français, anglais sinon).
- Le bouton FR / EN change les textes sans recharger la page ni perdre la position de lecture, et met à jour l'adresse (`?lang=en`) pour qu'un lien partagé s'ouvre dans la bonne langue.
- La traduction anglaise est une proposition, à relire.

## Accessibilité et performance

- Lien d'évitement « Aller au parcours », un seul `h1`, titres hiérarchisés, gribouillis masqués aux lecteurs d'écran.
- Chaque œuvre a un texte alternatif (`alt`) ; l'icône vélo porte un libellé « Voir le cartel complet : titre ».
- Cartel : focus piégé dans la fenêtre, retour au bouton d'origine à la fermeture, Échap pour fermer, flèches pour naviguer, bouton « Zoomer » utilisable au clavier (puis flèches pour se déplacer dans l'image).
- `prefers-reduced-motion` : tout est affiché d'emblée, sans animation.
- Images en WebP, deux tailles avec `srcset`, chargement différé, dimensions réservées ; polices auto-hébergées avec `font-display: swap` ; aucun script ni service tiers, aucun cookie.
- Lighthouse mobile (en local, images provisoires) : Performance 99, Accessibilité 100, Bonnes pratiques 100, SEO 100. À refaire avec les vraies photos.

# FishEye — Projet 3 OpenClassrooms

Application web présentant les portfolios de photographes freelances, développée dans le cadre du parcours **Développeur Full-Stack JavaScript** d'OpenClassrooms.

FishEye permet de consulter des profils et des galeries de photos et vidéos, de trier les médias, d'ajouter des likes et d'ouvrir un formulaire de contact. Le projet met l'accent sur **l'accessibilité**, la séparation des responsabilités et la manipulation de données avec Prisma.

## Technologies

| Technologie | Rôle |
| --- | --- |
| Next.js 16.4.6 — **Pages Router** | Routage, rendu serveur, routes API |
| React 19 | Composants et interactions |
| TypeScript | Typage |
| CSS Modules | Styles et mise en page responsive |
| Prisma ORM 6 | Accès aux données |
| SQLite | Stockage local des photographes, médias et likes |
| ESLint | Analyse statique |
| Git / GitHub | Versionnement |

## Fonctionnalités

### Accueil et profils

- [x] Accueil affichant les six photographes, leur portrait, leur ville, leur description et leur tarif horaire.
- [x] Navigation vers une page dynamique par photographe : `/photographe/[id]`.
- [x] Affichage des informations du photographe et de sa galerie d'images et de vidéos.
- [x] Page 404 pour les profils introuvables ou les identifiants invalides.
- [x] Titres HTML adaptés à chaque page.
- [x] Mise en page adaptée aux différentes largeurs d'écran.

### Galerie et interactions

- [x] Tri par **popularité**, **date** ou **titre**.
- [x] Likes enregistrés dans SQLite via une route API `POST`.
- [x] Mise à jour des compteurs et du total des likes sans rechargement.
- [x] Lightbox pour les images et les vidéos, avec navigation précédente/suivante.
- [x] Navigation dans la lightbox aux flèches du clavier et fermeture avec Échap.
- [x] Formulaire de contact en fenêtre modale avec validation HTML.

Le formulaire de contact **n'envoie pas de courriel** : sa soumission affiche les données dans la console, conformément au périmètre pédagogique. Les likes ne sont pas limités à un par visiteur ; aucune authentification n'est prévue.

## Architecture et schémas

L'application utilise le **Pages Router** de Next.js. Les pages récupèrent leurs données côté serveur ; les composants React prennent en charge l'affichage et les interactions côté navigateur.

Les schémas suivants sont écrits en **Mermaid** et s'affichent directement dans un README GitHub.

### 1. Routes et structure partagée

```mermaid
flowchart TD
    A["Next.js — Pages Router"] --> B["src/pages/_app.tsx"]
    B --> H["SiteHeader partagé"]
    B --> C["/ — index.tsx"]
    B --> D["/photographe/[id] — [id].tsx"]
    B --> E["/404 — 404.tsx"]
    A --> F["POST /api/media/[id]/like"]
```

`_app.tsx` fournit les éléments communs aux pages. La route API est un point d'entrée serveur distinct de l'interface.

### 2. Hiérarchie des composants

```mermaid
flowchart TD
    A["Accueil — index.tsx"] --> B["Grid"]
    B --> C["PhotographerCard × 6"]

    D["Profil — photographe/[id].tsx"] --> E["PhotographerHeader"]
    D --> F["MediaSort"]
    D --> G["Grid"]
    G --> I["MediaCard × N"]
    I --> J["MediaLike"]
    D --> K["MediaLightbox"]
    D --> L["ContactModal"]
    D --> M["PhotographerStats"]
```

Les composants reçoivent leurs données par **props**. Le composant de page conserve les états partagés (critère de tri, médias actualisés, média ouvert et ouverture du contact).

### 3. Chargement des données : serveur → navigateur

```mermaid
flowchart LR
    A["Requête HTTP vers un profil"] --> B["getServerSideProps"]
    B --> C["src/lib/prisma-db.ts"]
    C --> D[("SQLite — prisma/dev.db")]
    D --> C
    C --> B
    B --> E["Props : photographer, medias"]
    E --> F["PhotographerPage"]
    F --> G["Composants React et galerie"]
```

`getServerSideProps` s'exécute côté serveur à chaque requête vers une page de profil. Prisma lit la base SQLite, puis les données sont transmises à React via les props.

### 4. Flux d'un like : navigateur → API → base → React

```mermaid
flowchart TD
    A["Clic sur le cœur — MediaLike"] --> B["POST /api/media/[id]/like"]
    B --> C["addLike(mediaId) — Prisma"]
    C --> D[("SQLite")]
    D --> E["Réponse JSON : nouveau compteur"]
    E --> F["Callback onLikeUpdated"]
    F --> G["setCurrentMedias"]
    G --> H["Nouvel affichage du média"]
    G --> I["reduce() : total des likes"]
    I --> J["PhotographerStats"]
```

Le serveur réalise l'incrémentation. Le composant parent synchronise ensuite l'état React ; le total est **calculé à partir des médias**, sans état supplémentaire à maintenir.

## Organisation des fichiers

Arborescence simplifiée (les fichiers de styles ne sont pas détaillés) :

```text
fisheye/
├── generated/
│   └── prisma/                  # Client Prisma généré, ignoré par Git
├── prisma/
│   ├── schema.prisma            # Modèles Photographer et Media
│   └── dev.db                   # Base SQLite du projet
├── public/
│   └── assets/                  # Images et vidéos
├── src/
│   ├── components/
│   │   ├── media/               # MediaCard, MediaLike, MediaSort, MediaLightbox
│   │   ├── photographers/       # PhotographerCard, Header, Stats, ContactModal
│   │   └── ui/                  # Composants partagés, dont Grid
│   ├── lib/
│   │   └── prisma-db.ts         # Accès aux données Prisma
│   └── pages/
│       ├── _app.tsx             # Structure partagée
│       ├── index.tsx            # Accueil
│       ├── 404.tsx              # Page d'erreur
│       ├── photographe/
│       │   └── [id].tsx         # Profil dynamique
│       └── api/media/[id]/
│           └── like.ts          # Route API d'incrémentation
├── .env.example
├── package.json
└── README.md
```

## Base de données et Prisma

La base SQLite initiale contient **6 photographes** et **59 médias**. La relation est de type *un-à-plusieurs* : un `Photographer` possède plusieurs `Media`, chacun étant relié par `photographerId`.

Les fonctions principales sont regroupées dans `src/lib/prisma-db.ts` :

| Fonction | Responsabilité |
| --- | --- |
| `getPhotographers()` | Lire tous les photographes |
| `getPhotographerById(id)` | Lire un photographe par identifiant |
| `getMediasByPhotographerId(id)` | Lire ses médias |
| `addLike(mediaId)` | Incrémenter les likes d'un média |

Ces fonctions sont appelées **côté serveur**, jamais directement depuis le navigateur. La connexion SQLite de l'application utilise un chemin construit avec `process.cwd()` ; les commandes doivent donc être exécutées depuis la racine du projet.

## Installation locale

### Prérequis

- Node.js 22 (version **22.23.4** utilisée pendant le développement).
- npm et Git.

### 1. Cloner le dépôt

```bash
git clone https://github.com/auraweb74-S/P3-FishEye.git
cd P3-FishEye
```

### 2. Installer les dépendances

```bash
npm ci
```

### 3. Préparer l'environnement

```bash
cp .env.example .env
```

Contenu attendu :

```env
DATABASE_URL="file:./dev.db"
```

La base `prisma/dev.db` est fournie avec le projet. Aucun serveur SQL distinct ni migration n'est nécessaire pour lire les données initiales.

### 4. Générer le client Prisma

```bash
npx prisma generate
```

Le client est généré dans `generated/prisma/`, dossier non versionné.

### 5. Lancer l'application

```bash
npm run dev
```

Ouvrir **http://localhost:3000**.

Pour produire et exécuter une version optimisée :

```bash
npm run build
npm run start
```

## Accessibilité

L'accessibilité a été prise en compte lors du développement :

- HTML sémantique, titres de pages et alternatives textuelles des images.
- Contrôles accessibles au clavier, y compris les likes et le tri.
- Lightbox et formulaire utilisant l'élément natif `<dialog>`.
- Fermeture avec Échap et retour du focus après fermeture.
- Libellés de boutons et validation du formulaire.
- Tests de navigation au clavier et contrôle des avertissements de focus liés aux miniatures vidéo.

**Vérifications réalisées :** huit parcours clavier validés et contrôle AChecker effectué. Ces vérifications ne constituent pas une certification complète de conformité WCAG.

## Tests et qualité

### Vérifications techniques

```bash
npm run lint
npx tsc --noEmit
npm run build
```

ESLint, TypeScript et le build de production ont été exécutés avec succès sous Next.js 16.4.6.

### Tests fonctionnels manuels

- Affichage des photographes, profils, images et vidéos.
- Tri par popularité, date et titre.
- Like, mise à jour des compteurs et du total.
- Lightbox, navigation clavier et fermeture.
- Formulaire de contact et validation des champs.
- Affichage à différentes largeurs d'écran.
- Gestion des erreurs de la route API.

Exemples de requêtes **sans modification de la base** :

```bash
# Identifiant non numérique : HTTP 400
curl -i -X POST http://localhost:3000/api/media/abc/like

# Média inexistant : HTTP 404
curl -i -X POST http://localhost:3000/api/media/999999/like
```

Réponses constatées : `{"error":"Identifiant invalide"}` (400) et `{"error":"Média introuvable"}` (404).

Prisma Studio permet d'inspecter les données :

```bash
npx prisma studio
```

**Attention :** tester les likes ou modifier des données dans Prisma Studio change `prisma/dev.db`. Éviter d'inclure involontairement ces modifications de données dans un commit.

Le projet a été vérifié avec des contrôles statiques, un build et des tests manuels ; il ne revendique pas de suite automatisée de tests unitaires ou end-to-end.

## Choix techniques et documentation

- **Pages Router et `getServerSideProps`** : chargement serveur des données initiales.
- **Prisma** : centralisation des requêtes vers SQLite.
- **`useState`** : gestion des médias actualisés, du tri et des fenêtres modales.
- **Props et callbacks** : circulation explicite des données entre composants.
- **`toSorted()`** : tri sans mutation du tableau d'origine.
- **`reduce()`** : calcul du total des likes à partir des médias.
- **`useRef` et `useEffect`** : gestion de l'élément `<dialog>`.
- **JSDoc** : documentation des fonctions importantes, de leurs paramètres et de leur rôle.

## Ressources

- [Starter officiel OpenClassrooms](https://github.com/OpenClassrooms-Student-Center/P3-option-NextJS-D-veloppeur-Full-stack-Front-end-avanc-)
- [Maquettes FishEye sur Figma](https://www.figma.com/design/Q3yNeD7WTK9QHDldg9vaRl/UI-Design-FishEye-FR?node-id=0-1)
- [Next.js — Pages Router](https://nextjs.org/docs/pages)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Prisma](https://www.prisma.io/docs)
- [MDN — Accessibilité web](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- [W3C — WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/)

## Contexte

Projet pédagogique réalisé dans le cadre de la formation OpenClassrooms. **Développement fonctionnel terminé ; préparation de la revue pédagogique et de l'évaluation.**

*Dernière mise à jour : novembre 2026.*

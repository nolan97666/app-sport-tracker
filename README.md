# app-sport-tracker
Application de gestion des performances sportives en tout genre et nutritionelles.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Lucide React · Dexie (IndexedDB) · Recharts

## Démarrage

```bash
npm install       # installer les dépendances
npm run dev       # serveur de développement (http://localhost:5173)
npm run build     # vérification TypeScript + build de production
npm run preview   # prévisualiser le build
```

## Structure

```
src/
├── components/   # Composants réutilisables
│   ├── ui/         # Primitives : Card, Button, Field, Dialog, StatTile, ProgressRing…
│   ├── calendar/   # DayStrip (calendrier horizontal), MonthCalendar
│   ├── charts/     # TrendChart, ColumnChart (Recharts) + thème
│   └── body/       # BodyMap (corps humain SVG), ExerciseThumbnail
├── data/         # Données statiques : bibliothèque d'exercices, types d'activités, mesures
├── db/           # Base de données locale (Dexie / IndexedDB)
├── domain/       # Logique métier pure : performances, records, double progression, statistiques
├── services/     # Accès aux données (seule couche qui parle à la base)
├── hooks/        # Hooks React (hooks/data = lectures réactives de la base)
├── layouts/      # Coquille de l'application (AppLayout)
├── navigation/   # Sections (navItems.ts), routes, sidebar, tab bar mobile
├── pages/        # Une page / un dossier par module
├── sync/         # Compte et synchronisation avec Supabase
├── styles/       # CSS global + tokens de design (@theme Tailwind)
├── types/        # Types TypeScript partagés
└── utils/        # Fonctions utilitaires (dates, formats, images)
supabase/
└── migrations/   # Schéma Supabase
```

- **Ajouter une section** : la déclarer dans `src/navigation/navItems.ts`, créer sa page dans `src/pages/`, puis ses routes dans `src/navigation/router.tsx`.
- **Ajouter un exercice** : l'ajouter au fichier de sa région dans `src/data/exercises/` avec un `id` stable (ne jamais renommer un id existant).
- **Ajouter un type d'activité libre** : l'ajouter dans `src/data/activityTypes.ts`.
- **Aliments** : catalogue de démonstration dans `src/data/foods.ts` + catalogue personnel (aliments créés par l'utilisateur, table `customFoods`). Un repas enregistré garde une copie des valeurs : modifier ou supprimer un aliment personnel ne change pas l'historique.
- **Ajouter un sport Cardio** : l'ajouter dans `src/data/cardioSports.ts` (id stable, icône, valeur MET) et étendre `CardioSportId`.
- **Calories (règle)** : calories restantes = objectif − consommées. Les calories dépensées (somme des activités Cardio du jour, estimations MET × poids × durée, + saisie manuelle éventuelle) sont affichées à part et ne sont jamais ajoutées à l'objectif.
- **Brancher un nouveau module au calendrier du Dashboard** : écrire sa fonction source dans `src/domain/activities/sources.ts` et l'ajouter dans `src/hooks/data/useDayActivities.ts`.

- **Boxe** : séances de boxe fitness (`src/types/boxing.ts`, table `boxingSessions`, service `src/services/boxingService.ts`, statistiques dans `src/domain/boxing/stats.ts`). Ajouter un type de séance : `src/data/boxingTypes.ts`.
- **Suppressions** : chaque module permet de supprimer ses enregistrements (séances, activités, repas, aliments et exercices personnels, objectifs nutritionnels). En Progression, une valeur précise (ex. tour de bras d'une date) se supprime seule depuis l'historique ou le tableau des graphiques ; une entrée sans aucune valeur ni photo est supprimée.
- **GPS (prévu)** : types `GpsTrack` / `source` dans `src/types/cardio.ts` et calculs de distance dans `src/domain/cardio/geo.ts`. Aucun parcours n'est enregistré pour l'instant.

## iPhone (référence : iPhone 16 Plus, 430 × 932)

- **Navigation** : `src/navigation/mobileTabs.ts` (onglets), `QuickAddSheet.tsx` (bouton ＋), `MobileNavBar.tsx` (titre compact et retour). Les pages ne dessinent pas ces barres : elles les déclarent avec `useDocumentTitle`, `BackLink` / `useRegisterBack` et `ActionBar` / `FormActions` (voir `pageChrome.ts`).
- **Tailles** : tactiles par défaut (44 pt, champs à 16 px pour éviter le zoom de Safari). `desk:` = tailles compactes, écran large avec souris ; `md:` = mise en page. `hit` agrandit une zone tactile sans changer le rendu.
- **Zones de sécurité et clavier** : variables `--safe-*`, `--tabbar-*` et `--keyboard-inset` (mise à jour par `useKeyboardInset`).
- **Installation** : `public/manifest.webmanifest`, `public/icons/`, balises Apple dans `index.html`. Le service worker (`sw.js`) est généré à chaque build par `vite.config.ts` ; une nouvelle version s'applique après fermeture complète de l'application. HTTPS obligatoire sur l'iPhone.

## Design system « Liquid Glass »

Tout est défini dans `src/styles/index.css` :
- **Variables** : couleurs (`--color-*`, utilitaires Tailwind `bg-surface`, `text-muted`…) et verre (`--glass-fill`, `--glass-blur`, `--glass-border*`, `--glass-highlight`, `--glass-shadow*`).
- **Flou** : écrire uniquement `backdrop-filter` (une version `-webkit-` écrite à la main la fait supprimer par le minificateur). Sur téléphone, seules les couches flottantes sont floutées.
- **Utilitaires** : `glass-bar` (barres flottantes), `glass` (cartes, panneaux), `glass-strong` (fenêtres, feuilles, menus, infobulles), `glass-subtle` (éléments imbriqués).
- **Arrière-plan** : dégradés discrets + grain, fixés derrière le contenu.
- **Thèmes scopés** : la Nutrition (classe `nutrition-theme`, sombre par défaut, variante claire) redéfinit les mêmes variables.
- Ne pas mettre de `backdrop-filter` sur un conteneur de page : il décalerait les éléments `position: fixed` qu'il contient (toasts, minuteur).

## Données et persistance

L'application lit et écrit toujours dans **IndexedDB, sur l'appareil** : elle fonctionne hors ligne et sans compte.
Avec un compte (Paramètres), les données sont aussi copiées dans **Supabase** et partagées entre les appareils.
Les statistiques ne sont pas stockées : elles sont recalculées à partir des données enregistrées.

### Synchronisation

- `src/db/changeTracking.ts` : chaque écriture dans une table synchronisée est notée dans la table locale `outbox`, dans la même transaction. Les services n'ont rien à faire.
- `src/sync/engine.ts` : envoi de l'`outbox` (`push`) et lecture des nouveautés (`pull`). En cas de modification des deux côtés, la plus récente gagne.
- `src/sync/syncManager.ts` : compte et déclenchement (après une modification, à l'ouverture, au retour au premier plan ou du réseau, toutes les 5 minutes).
- `src/sync/tables.ts` : correspondance entre tables locales et tables Supabase.
- Une suppression vide la ligne en ligne et la marque `deleted_at`, pour que les autres appareils la suppriment aussi.
- Se déconnecter efface les données de l'appareil (pas celles du compte).

**Ajouter un champ** : type dans `src/types/`, colonne dans une nouvelle migration, nom dans `src/sync/tables.ts`.
**Ajouter une table** : idem, plus une `version(n + 1)` dans `src/db/database.ts` et son nom dans `SYNCED_TABLES`.
Appliquer la migration **avant** de publier l'application.

### Open Food Facts (Nutrition)

La recherche d'aliments trouve aussi des produits du commerce (Nutri-Score, NOVA, image) dans [Open Food Facts](https://openfoodfacts.org) (OFF, données sous licence ODbL : la mention « Données : Open Food Facts » accompagne chaque affichage).

- **Jamais d'appel direct depuis le navigateur** : OFF exige un User-Agent qui identifie l'appli. Tout passe par l'Edge Function `supabase/functions/off-lookup`, réservée aux utilisateurs connectés.
  - `{ barcode }` : un produit, lu dans le cache s'il a moins de 30 jours, sinon demandé à l'API v2 d'OFF (`/api/v2/product/<code>`). Si OFF est saturé (429/5xx), l'ancienne version en cache est renvoyée.
  - `{ query }` : recherche par nom, 20 résultats au plus, produits vendus en France d'abord. Passe par **Search-a-licious** (`search.openfoodfacts.org`) : l'ancienne recherche v1 `/cgi/search.pl` est réservée aux comptes OFF connectés, et les API v2/v3 n'ont pas de recherche plein texte. Les produits sans calories sont ignorés. Une limite de débit renvoie une erreur, jamais une liste vide.
- **`off_products`** (migration `20261215000000_off_products.sql`) : cache partagé entre tous les utilisateurs, rempli au fil des recherches (jamais d'import de toute la base). Lecture seule pour les utilisateurs connectés, écriture par la fonction seule (clé `service_role`, fournie par Supabase à la fonction et absente de l'appli). Pas de `rev` ni `deleted_at` : hors synchronisation.
- **Côté appli**, `src/services/offService.ts` est le seul point d'accès. Les résultats locaux (aliments personnels, catalogue, produits OFF déjà en cache) s'affichent pendant la frappe. La recherche OFF ne part que sur **Entrée**, car OFF limite fortement le débit des recherches. Une recherche déjà faite n'est pas renvoyée pendant la session.
- **Un aliment mangé garde sa copie des valeurs** dans `nutrition_entries` (`source = 'off'`, `food_id` = code-barres). Une correction ultérieure dans OFF ne change pas l'historique. Une valeur absente d'OFF (protéines, glucides, lipides, calories) doit être complétée à la main avant l'ajout : elle n'est jamais devinée.
- Hors connexion ou sans compte, la recherche locale fonctionne. La section OFF l'indique.
- Mode « Code-barres » : saisie manuelle. Le scan caméra se branchera sur `lookup()` dans `src/components/nutrition/off/BarcodePanel.tsx`.

### Configurer Supabase

1. Copier `.env.example` vers `.env` et le remplir. Définir les deux mêmes variables chez l'hébergeur.
2. Appliquer les migrations : `npx supabase link --project-ref <ref>` puis `npx supabase db push` (ou exécuter chaque fichier de `supabase/migrations/` dans l'éditeur SQL, dans l'ordre).
   Open Food Facts : `npx supabase secrets set OFF_CONTACT=<adresse de contact>` (ajoutée au User-Agent), puis `npx supabase functions deploy off-lookup`.
3. Authentication → URL Configuration : « Site URL » = adresse de l'application ; ajouter `/parametres` de cette adresse (et `http://localhost:5173/parametres`) aux « Redirect URLs ».
4. Authentication → SMTP : configurer un service d'envoi. Celui fourni par défaut n'écrit qu'aux membres du projet Supabase.

Sans ces variables, l'application reste entièrement locale.

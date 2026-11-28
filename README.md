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
├── styles/       # CSS global + tokens de design (@theme Tailwind)
├── types/        # Types TypeScript partagés
└── utils/        # Fonctions utilitaires (dates, formats, images)
supabase/
└── migrations/   # Schéma Supabase proposé (non appliqué)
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

## Design system « Liquid Glass »

Tout est défini dans `src/styles/index.css` :
- **Variables** : couleurs (`--color-*`, utilitaires Tailwind `bg-surface`, `text-muted`…) et verre (`--glass-fill`, `--glass-blur`, `--glass-border*`, `--glass-highlight`, `--glass-shadow*`).
- **Utilitaires** : `glass` (cartes, panneaux), `glass-strong` (fenêtres, feuilles, menus, infobulles), `glass-subtle` (éléments imbriqués).
- **Arrière-plan** : dégradés discrets + grain, fixés derrière le contenu.
- **Thèmes scopés** : la Nutrition (classe `nutrition-theme`, sombre par défaut, variante claire) redéfinit les mêmes variables.
- Ne pas mettre de `backdrop-filter` sur un conteneur de page : il décalerait les éléments `position: fixed` qu'il contient (toasts, minuteur).

## Données et persistance

Les données (séances, séries, exercices personnalisés, activités, activités Cardio, séances de boxe, journal alimentaire, aliments personnels, objectifs nutritionnels, mesures, photos) sont enregistrées
**dans IndexedDB, sur l'appareil et le navigateur utilisés**. Elles survivent à la fermeture et à
l'actualisation, mais ne sont ni synchronisées entre appareils ni sauvegardées en ligne.
Les statistiques ne sont pas stockées : elles sont recalculées à partir des données enregistrées.

Pour changer le schéma local : ajouter une nouvelle `version(n + 1)` dans `src/db/database.ts`.

### Supabase (proposé, non connecté)

`supabase/migrations/20261125000000_initial_schema.sql` contient le schéma relationnel prévu :
tables par utilisateur (séances → exercices → séries, mesures, photos, activités, nutrition),
politiques RLS (chaque utilisateur n'accède qu'à ses lignes) et bucket privé `progress-photos`.
La migration demande : un projet Supabase, l'authentification, les variables
`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, puis une implémentation Supabase de `src/services/`.

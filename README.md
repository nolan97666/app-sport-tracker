# app-sport-tracker
Application de gestion des performances sportives en tout genre et nutritionelles.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Lucide React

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
├── components/   # Composants réutilisables (ui/ = primitives : Card, Badge…)
├── hooks/        # Hooks React partagés
├── layouts/      # Coquille de l'application (AppLayout)
├── navigation/   # Sections (navItems.ts), routes, sidebar, tab bar mobile
├── pages/        # Une page par module (dashboard, nutrition, strength, boxing…)
├── styles/       # CSS global + tokens de design (@theme Tailwind)
├── types/        # Types TypeScript partagés
└── utils/        # Fonctions utilitaires
```

Pour ajouter une section : la déclarer dans `src/navigation/navItems.ts`, créer sa page dans `src/pages/`, puis l'associer dans `src/navigation/router.tsx`.

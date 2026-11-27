import type { ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { BoxingPage } from '../pages/boxing/BoxingPage';
import { CardioPage } from '../pages/cardio/CardioPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProgressLayout } from '../pages/progress/ProgressLayout';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { StrengthLayout } from '../pages/strength/StrengthLayout';
import type { SectionId } from '../types/navigation';
import { NAV_ITEMS } from './navItems';

/** Loads a page module on demand (code splitting per page). */
function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return async () => ({ Component: (await load())[name] });
}

/**
 * Routes of each section. Typed so a section can't be forgotten.
 * Paths must start with the section path declared in navItems.ts.
 */
const SECTION_ROUTES: Record<SectionId, RouteObject[]> = {
  dashboard: [{ path: '/', Component: DashboardPage }],
  nutrition: [
    {
      path: '/nutrition',
      lazy: page(() => import('../pages/nutrition/NutritionLayout'), 'NutritionLayout'),
      children: [
        { index: true, lazy: page(() => import('../pages/nutrition/JournalPage'), 'JournalPage') },
        { path: 'ajouter', lazy: page(() => import('../pages/nutrition/AddFoodPage'), 'AddFoodPage') },
        { path: 'recettes', lazy: page(() => import('../pages/nutrition/RecipesPage'), 'RecipesPage') },
        { path: 'objectifs', lazy: page(() => import('../pages/nutrition/GoalsPage'), 'GoalsPage') },
      ],
    },
  ],
  strength: [
    {
      path: '/musculation',
      Component: StrengthLayout,
      children: [
        { index: true, lazy: page(() => import('../pages/strength/sessions/SessionsPage'), 'SessionsPage') },
        { path: 'calendrier', lazy: page(() => import('../pages/strength/calendar/StrengthCalendarPage'), 'StrengthCalendarPage') },
        { path: 'exercices', lazy: page(() => import('../pages/strength/library/LibraryPage'), 'LibraryPage') },
        { path: 'statistiques', lazy: page(() => import('../pages/strength/stats/StrengthStatsPage'), 'StrengthStatsPage') },
      ],
    },
    { path: '/musculation/seances/:workoutId', lazy: page(() => import('../pages/strength/sessions/WorkoutDetailPage'), 'WorkoutDetailPage') },
    { path: '/musculation/seances/:workoutId/edition', lazy: page(() => import('../pages/strength/editor/WorkoutEditorPage'), 'WorkoutEditorPage') },
    { path: '/musculation/exercices/:exerciseId', lazy: page(() => import('../pages/strength/library/ExerciseDetailPage'), 'ExerciseDetailPage') },
  ],
  boxing: [{ path: '/boxe', Component: BoxingPage }],
  cardio: [{ path: '/cardio', Component: CardioPage }],
  free: [{ path: '/activite-libre', lazy: page(() => import('../pages/free/FreeActivityPage'), 'FreeActivityPage') }],
  progress: [
    {
      path: '/progression',
      Component: ProgressLayout,
      children: [
        { index: true, lazy: page(() => import('../pages/progress/MeasurementsPage'), 'MeasurementsPage') },
        { path: 'historique', lazy: page(() => import('../pages/progress/HistoryPage'), 'HistoryPage') },
        { path: 'graphiques', lazy: page(() => import('../pages/progress/ChartsPage'), 'ChartsPage') },
      ],
    },
    { path: '/progression/nouvelle', lazy: page(() => import('../pages/progress/MeasurementFormPage'), 'MeasurementFormPage') },
    { path: '/progression/entrees/:entryId', lazy: page(() => import('../pages/progress/MeasurementFormPage'), 'MeasurementFormPage') },
  ],
  settings: [{ path: '/parametres', Component: SettingsPage }],
};

export const router = createBrowserRouter([
  {
    Component: AppLayout,
    children: [...NAV_ITEMS.flatMap((item) => SECTION_ROUTES[item.id]), { path: '*', Component: NotFoundPage }],
  },
]);

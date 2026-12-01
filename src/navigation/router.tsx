import type { ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { RouteError } from '../components/RouteError';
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
  boxing: [
    {
      path: '/boxe',
      lazy: page(() => import('../pages/boxing/BoxingLayout'), 'BoxingLayout'),
      ErrorBoundary: RouteError,
      children: [
        { index: true, lazy: page(() => import('../pages/boxing/OverviewPage'), 'OverviewPage'), ErrorBoundary: RouteError },
        { path: 'historique', lazy: page(() => import('../pages/boxing/HistoryPage'), 'HistoryPage'), ErrorBoundary: RouteError },
        { path: 'statistiques', lazy: page(() => import('../pages/boxing/StatsPage'), 'StatsPage'), ErrorBoundary: RouteError },
      ],
    },
    { path: '/boxe/nouvelle', lazy: page(() => import('../pages/boxing/SessionFormPage'), 'SessionFormPage'), ErrorBoundary: RouteError },
    { path: '/boxe/seances/:sessionId', lazy: page(() => import('../pages/boxing/SessionDetailPage'), 'SessionDetailPage'), ErrorBoundary: RouteError },
    { path: '/boxe/seances/:sessionId/modifier', lazy: page(() => import('../pages/boxing/SessionFormPage'), 'SessionFormPage'), ErrorBoundary: RouteError },
  ],
  cardio: [
    {
      path: '/cardio',
      lazy: page(() => import('../pages/cardio/CardioLayout'), 'CardioLayout'),
      children: [
        { index: true, lazy: page(() => import('../pages/cardio/OverviewPage'), 'OverviewPage') },
        { path: 'enregistrer', lazy: page(() => import('../pages/cardio/RecordActivityPage'), 'RecordActivityPage') },
        { path: 'historique', lazy: page(() => import('../pages/cardio/HistoryPage'), 'HistoryPage') },
        { path: 'statistiques', lazy: page(() => import('../pages/cardio/CardioStatsPage'), 'CardioStatsPage') },
      ],
    },
    { path: '/cardio/activites/:activityId', lazy: page(() => import('../pages/cardio/ActivityDetailPage'), 'ActivityDetailPage') },
    { path: '/cardio/activites/:activityId/modifier', lazy: page(() => import('../pages/cardio/RecordActivityPage'), 'RecordActivityPage') },
  ],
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
    children: [
      ...NAV_ITEMS.flatMap((item) => SECTION_ROUTES[item.id]),
      // Phone tabs (see mobileTabs.ts)
      { path: '/activites', lazy: page(() => import('../pages/activities/ActivitiesPage'), 'ActivitiesPage') },
      { path: '/profil', lazy: page(() => import('../pages/profile/ProfilePage'), 'ProfilePage') },
      { path: '*', Component: NotFoundPage },
    ],
  },
]);

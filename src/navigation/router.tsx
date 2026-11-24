import type { ComponentType } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { BoxingPage } from '../pages/boxing/BoxingPage';
import { CardioPage } from '../pages/cardio/CardioPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { NutritionPage } from '../pages/nutrition/NutritionPage';
import { ProgressPage } from '../pages/progress/ProgressPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { StrengthPage } from '../pages/strength/StrengthPage';
import type { SectionId } from '../types/navigation';
import { NAV_ITEMS } from './navItems';

/** Page component of each section. Typed so a section can't be forgotten. */
const SECTION_PAGES: Record<SectionId, ComponentType> = {
  dashboard: DashboardPage,
  nutrition: NutritionPage,
  strength: StrengthPage,
  boxing: BoxingPage,
  cardio: CardioPage,
  progress: ProgressPage,
  settings: SettingsPage,
};

export const router = createBrowserRouter([
  {
    Component: AppLayout,
    children: [
      ...NAV_ITEMS.map((item) => ({ path: item.path, Component: SECTION_PAGES[item.id] })),
      { path: '*', Component: NotFoundPage },
    ],
  },
]);

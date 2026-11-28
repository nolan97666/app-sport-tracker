import {
  ChartLine,
  Dumbbell,
  HandFist,
  HeartPulse,
  LayoutGrid,
  Salad,
  Settings,
  Volleyball,
} from 'lucide-react';
import type { NavItem, SectionId } from '../types/navigation';

/**
 * Single source of truth for the app's sections.
 * Sidebar, mobile tab bar, page headers and routes all read from here.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: LayoutGrid,
    description: "Vue d'ensemble de votre activité.",
    mobilePrimary: true,
  },
  {
    id: 'nutrition',
    label: 'Nutrition',
    path: '/nutrition',
    icon: Salad,
    description: 'Journal alimentaire, calories et macronutriments.',
    mobilePrimary: true,
  },
  {
    id: 'strength',
    label: 'Musculation',
    path: '/musculation',
    icon: Dumbbell,
    description: 'Séances, exercices, séries et charges.',
    mobilePrimary: true,
  },
  {
    id: 'boxing',
    label: 'Boxe',
    path: '/boxe',
    icon: HandFist,
    description: 'Boxe fitness : séances, durée et intensité.',
    mobilePrimary: false,
  },
  {
    id: 'cardio',
    label: 'Cardio',
    path: '/cardio',
    icon: HeartPulse,
    description: 'Course, vélo, natation et sports d’endurance.',
    mobilePrimary: false,
  },
  {
    id: 'free',
    label: 'Activité libre',
    path: '/activite-libre',
    icon: Volleyball,
    description: 'Football, tennis, randonnée et autres sports.',
    mobilePrimary: false,
  },
  {
    id: 'progress',
    label: 'Progression',
    path: '/progression',
    icon: ChartLine,
    description: 'Mesures, photos et évolution physique.',
    mobilePrimary: true,
  },
  {
    id: 'settings',
    label: 'Paramètres',
    path: '/parametres',
    icon: Settings,
    description: 'Profil, objectifs et préférences.',
    mobilePrimary: false,
  },
];

export function getNavItem(id: SectionId): NavItem {
  const item = NAV_ITEMS.find((entry) => entry.id === id);
  if (!item) throw new Error(`Unknown section: ${id}`);
  return item;
}

/** Sections grouped for the desktop sidebar. */
export const NAV_GROUPS: ReadonlyArray<{ title: string | null; items: readonly NavItem[] }> = [
  { title: null, items: NAV_ITEMS.filter((item) => item.id === 'dashboard') },
  {
    title: 'Entraînement',
    items: NAV_ITEMS.filter((item) =>
      (['nutrition', 'strength', 'boxing', 'cardio', 'free'] as SectionId[]).includes(item.id),
    ),
  },
  {
    title: 'Analyse',
    items: NAV_ITEMS.filter((item) => item.id === 'progress'),
  },
];

export const SETTINGS_ITEM = getNavItem('settings');

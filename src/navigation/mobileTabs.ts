import { Activity, CircleUserRound, House, Salad, type LucideIcon } from 'lucide-react';

export interface MobileTab {
  label: string;
  path: string;
  icon: LucideIcon;
  /** Sections that keep this tab highlighted. */
  sections: readonly string[];
}

/**
 * Phone tabs (the "+" button sits in the middle).
 * Activités groups every sport, the shared calendar and the global statistics;
 * Profil groups body progression, goals and settings.
 */
export const MOBILE_TABS: readonly [MobileTab, MobileTab, MobileTab, MobileTab] = [
  { label: 'Accueil', path: '/', icon: House, sections: [] },
  {
    label: 'Activités',
    path: '/activites',
    icon: Activity,
    sections: ['/activites', '/musculation', '/boxe', '/cardio', '/activite-libre'],
  },
  { label: 'Nutrition', path: '/nutrition', icon: Salad, sections: ['/nutrition'] },
  { label: 'Profil', path: '/profil', icon: CircleUserRound, sections: ['/profil', '/progression', '/parametres'] },
];

export function isTabActive(tab: MobileTab, pathname: string): boolean {
  if (tab.path === '/') return pathname === '/';
  return tab.sections.some((section) => pathname === section || pathname.startsWith(`${section}/`));
}

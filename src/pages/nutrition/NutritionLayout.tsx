import { BookOpen, ChefHat, Moon, Search, Sun, Target } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useOutletContext, useSearchParams } from 'react-router-dom';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useNutritionTheme } from '../../hooks/useNutritionTheme';
import { getNavItem } from '../../navigation/navItems';
import { todayISO } from '../../utils/date';

const TABS: SubNavItem[] = [
  { to: '/nutrition', label: 'Journal', icon: BookOpen, end: true },
  { to: '/nutrition/ajouter', label: 'Ajouter', icon: Search },
  { to: '/nutrition/recettes', label: 'Recettes', icon: ChefHat },
  { to: '/nutrition/objectifs', label: 'Objectifs', icon: Target },
];

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export interface NutritionContext {
  /** Day whose journal is open (YYYY-MM-DD), shared by every tab. */
  date: string;
  setDate: (date: string) => void;
}

export function useNutritionContext() {
  return useOutletContext<NutritionContext>();
}

/**
 * Shell of the Nutrition module: emerald theme (light or dark), header and tabs.
 * The selected day is kept here so it survives switching tabs.
 */
export function NutritionLayout() {
  const section = getNavItem('nutrition');
  useDocumentTitle(section.label);
  const [params] = useSearchParams();
  const initial = params.get('date') ?? '';
  const [date, setDate] = useState(ISO_DAY.test(initial) ? initial : todayISO());
  const { mode, setMode, themeClass } = useNutritionTheme();
  const dark = mode === 'dark';
  const ThemeIcon = dark ? Sun : Moon;

  return (
    <div
      className={`${themeClass} -mx-2 rounded-[28px] bg-[var(--color-page)] px-4 py-6 transition-colors duration-300 ease-apple sm:mx-0 sm:px-7 sm:py-8`}
    >
      <header className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.025em] sm:text-[36px]">{section.label}</h1>
          <p className="mt-1 text-[14px] text-muted">{section.description}</p>
        </div>
        <button
          type="button"
          onClick={() => setMode(dark ? 'light' : 'dark')}
          aria-pressed={dark}
          aria-label={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          title={dark ? 'Mode clair' : 'Mode sombre'}
          className="flex h-10 shrink-0 items-center gap-2 rounded-full glass px-3.5 text-[13px] font-medium text-muted shadow-sm transition-colors hover:text-fg"
        >
          <ThemeIcon className="size-4 text-accent" aria-hidden />
          <span className="hidden sm:inline">{dark ? 'Mode clair' : 'Mode sombre'}</span>
        </button>
      </header>
      <SubNav items={TABS} label="Navigation Nutrition" />
      <Outlet context={{ date, setDate } satisfies NutritionContext} />
    </div>
  );
}

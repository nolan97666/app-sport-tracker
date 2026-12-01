import { BookOpen, ChefHat, Moon, Search, Sun, Target } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useOutletContext, useSearchParams } from 'react-router-dom';
import { AnimatedOutlet } from '../../components/AnimatedOutlet';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useNutritionTheme } from '../../hooks/useNutritionTheme';
import { useRegisterBack } from '../../navigation/pageChrome';
import { getNavItem } from '../../navigation/navItems';
import { todayISO } from '../../utils/date';

const TABS: SubNavItem[] = [
  { to: '/nutrition', label: 'Journal', icon: BookOpen, end: true },
  { to: '/nutrition/ajouter', label: 'Ajouter', icon: Search, desktopOnly: true },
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
  // On phones, adding a food is a full screen of its own
  const focused = useLocation().pathname === '/nutrition/ajouter';
  useRegisterBack(focused ? '/nutrition' : null);

  return (
    <div
      className={`${themeClass} nutrition-shell transition-colors duration-300 ease-apple`}
    >
      <div className={focused ? 'max-md:hidden' : undefined}>
      <header className="mb-4 flex items-center justify-between gap-4 md:mb-6 md:items-end">
        <div>
          <h1 className="text-[34px] font-bold leading-[1.15] tracking-[-0.03em] md:text-[36px] md:font-semibold md:tracking-[-0.025em]">{section.label}</h1>
          <p className="mt-1 hidden text-[14px] text-muted md:block">{section.description}</p>
        </div>
        <button
          type="button"
          onClick={() => setMode(dark ? 'light' : 'dark')}
          aria-pressed={dark}
          aria-label={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          title={dark ? 'Mode clair' : 'Mode sombre'}
          className="glass flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-3 desk:h-10 desk:px-3.5 text-[13px] font-medium text-muted shadow-sm transition-colors hover:text-fg"
        >
          <ThemeIcon className="size-4 text-accent" aria-hidden />
          <span className="hidden sm:inline">{dark ? 'Mode clair' : 'Mode sombre'}</span>
        </button>
      </header>
      <SubNav items={TABS} label="Navigation Nutrition" />
      </div>
      <AnimatedOutlet context={{ date, setDate } satisfies NutritionContext} />
    </div>
  );
}

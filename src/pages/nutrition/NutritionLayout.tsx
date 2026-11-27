import { BookOpen, ChefHat, Search, Target } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useOutletContext, useSearchParams } from 'react-router-dom';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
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
 * Shell of the Nutrition module: light emerald theme, header and tabs.
 * The selected day is kept here so it survives switching tabs.
 */
export function NutritionLayout() {
  const section = getNavItem('nutrition');
  useDocumentTitle(section.label);
  const [params] = useSearchParams();
  const initial = params.get('date') ?? '';
  const [date, setDate] = useState(ISO_DAY.test(initial) ? initial : todayISO());

  return (
    <div className="nutrition-theme -mx-2 rounded-[28px] bg-[var(--color-page)] px-4 py-6 sm:mx-0 sm:px-7 sm:py-8">
      <header className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.025em] sm:text-[36px]">{section.label}</h1>
          <p className="mt-1 text-[14px] text-muted">{section.description}</p>
        </div>
      </header>
      <SubNav items={TABS} label="Navigation Nutrition" />
      <Outlet context={{ date, setDate } satisfies NutritionContext} />
    </div>
  );
}

import { Barcode, Camera, Mic, PenLine, Search, type LucideIcon } from 'lucide-react';
import { cn } from '../../../utils/cn';

export type SearchMode = 'search' | 'camera' | 'barcode' | 'voice' | 'manual';

export const SEARCH_MODES: ReadonlyArray<{ id: SearchMode; label: string; icon: LucideIcon; available: boolean }> = [
  { id: 'search', label: 'Recherche', icon: Search, available: true },
  { id: 'camera', label: 'Caméra', icon: Camera, available: false },
  { id: 'barcode', label: 'Code-barres', icon: Barcode, available: false },
  { id: 'voice', label: 'Vocal / texte', icon: Mic, available: false },
  { id: 'manual', label: 'Manuel', icon: PenLine, available: true },
];

interface SearchModeTabsProps {
  value: SearchMode;
  onChange: (mode: SearchMode) => void;
}

/** Large icon tiles to pick how to add a food. */
export function SearchModeTabs({ value, onChange }: SearchModeTabsProps) {
  return (
    <div role="tablist" aria-label="Mode d’ajout" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
      {SEARCH_MODES.map(({ id, label, icon: Icon, available }) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={cn(
              'relative flex min-w-[88px] flex-1 flex-col items-center gap-2 rounded-2xl border px-3 py-3.5 transition-[background-color,border-color,color] duration-200 ease-apple',
              active ? 'border-accent bg-accent-soft text-accent' : 'border-hairline bg-surface text-muted hover:text-fg',
            )}
          >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
            <span className="text-[12px] font-semibold whitespace-nowrap">{label}</span>
            {!available && (
              <span className="absolute right-1.5 top-1.5 rounded-full bg-white/[0.06] px-1.5 text-[9px] font-semibold uppercase tracking-wide text-subtle">
                Bientôt
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

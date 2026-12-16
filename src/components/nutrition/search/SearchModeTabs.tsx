import { Barcode, Camera, Mic, PenLine, Search, type LucideIcon } from 'lucide-react';
import { cn } from '../../../utils/cn';

export type SearchMode = 'search' | 'camera' | 'barcode' | 'voice' | 'manual';

export const SEARCH_MODES: ReadonlyArray<{ id: SearchMode; label: string; icon: LucideIcon; available: boolean }> = [
  { id: 'search', label: 'Recherche', icon: Search, available: true },
  { id: 'camera', label: 'Caméra', icon: Camera, available: false },
  { id: 'barcode', label: 'Code-barres', icon: Barcode, available: true },
  { id: 'voice', label: 'Vocal', icon: Mic, available: false },
  { id: 'manual', label: 'Manuel', icon: PenLine, available: true },
];

interface SearchModeTabsProps {
  value: SearchMode;
  onChange: (mode: SearchMode) => void;
}

/** Large icon tiles to pick how to add a food. */
export function SearchModeTabs({ value, onChange }: SearchModeTabsProps) {
  return (
    <div role="tablist" aria-label="Mode d’ajout" className="grid grid-cols-5 gap-1.5 md:gap-2">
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
              'relative flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 md:gap-2 md:px-3 md:py-3.5 transition-[background-color,border-color,color] duration-200 ease-apple',
              active
                ? 'border-accent/40 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--tone-primary)_34%,transparent),color-mix(in_srgb,var(--tone-secondary)_10%,transparent))] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.14),var(--glow-accent)]'
                : 'border-hairline bg-surface text-muted hover:text-fg',
            )}
          >
            <Icon className={cn('size-5', active && 'text-accent')} strokeWidth={1.75} aria-hidden />
            <span className="max-w-full truncate text-[11px] font-semibold md:text-[12px]">{label}</span>
            {!available && (
              <span className="absolute right-1.5 top-1.5 rounded-full bg-white/[0.06] px-1.5 text-[11px] max-md:hidden font-semibold uppercase tracking-wide text-subtle">
                Bientôt
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

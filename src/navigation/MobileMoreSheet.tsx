import { ChevronRight, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IconTile } from '../components/ui/IconTile';
import type { NavItem } from '../types/navigation';

interface MobileMoreSheetProps {
  items: readonly NavItem[];
  onClose: () => void;
}

/** Bottom sheet listing the sections that don't fit in the mobile tab bar. */
export function MobileMoreSheet({ items, onClose }: MobileMoreSheetProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Plus">
      <div
        className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div className="absolute inset-x-0 bottom-0 animate-sheet-in rounded-t-[28px] border-t border-hairline bg-surface px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-3">
        <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-white/20" aria-hidden />

        <div className="mb-3 flex items-center justify-between px-2">
          <h2 className="text-[17px] font-semibold tracking-[-0.015em]">Plus</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-muted transition-colors hover:text-fg"
            aria-label="Fermer"
          >
            <X className="size-4" strokeWidth={2} />
          </button>
        </div>

        <ul className="overflow-hidden rounded-2xl bg-surface-raised">
          {items.map((item) => (
            <li key={item.id} className="border-b border-hairline last:border-b-0">
              <Link
                to={item.path}
                onClick={onClose}
                className="flex items-center gap-3.5 px-4 py-3.5 transition-colors active:bg-surface-hover"
              >
                <IconTile icon={item.icon} className="size-9 rounded-[10px]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium">{item.label}</p>
                  <p className="truncate text-[13px] text-subtle">{item.description}</p>
                </div>
                <ChevronRight className="size-4 text-subtle" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

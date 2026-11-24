import type { PreviewVisual } from '../../../types/dashboard';
import { cn } from '../../../utils/cn';

const WEEK_DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;

interface PreviewVisualViewProps {
  visual: PreviewVisual;
}

/** Purely decorative rendering of a card's static visual. */
export function PreviewVisualView({ visual }: PreviewVisualViewProps) {
  switch (visual.kind) {
    case 'progress':
      return (
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${Math.min(visual.ratio, 1) * 100}%` }}
          />
        </div>
      );

    case 'week':
      return (
        <div className="flex justify-between gap-1.5">
          {WEEK_DAYS.map((day, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={cn(
                  'size-2 rounded-full',
                  visual.activeDays[index] ? 'bg-accent' : 'bg-white/[0.08]',
                )}
              />
              <span className="text-[10px] font-medium text-subtle">{day}</span>
            </div>
          ))}
        </div>
      );

    case 'bars': {
      const max = Math.max(...visual.values, 1);
      return (
        <div className="flex h-12 items-end gap-1.5" aria-hidden>
          {visual.values.map((value, index) => (
            <div
              key={index}
              className={cn('flex-1 rounded-[3px]', value > 0 ? 'bg-fg/80' : 'bg-white/[0.06]')}
              style={{ height: `${Math.max((value / max) * 100, 8)}%` }}
            />
          ))}
        </div>
      );
    }
  }
}

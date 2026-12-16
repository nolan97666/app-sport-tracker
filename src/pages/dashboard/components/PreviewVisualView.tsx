import type { PreviewVisual } from '../../../types/dashboard';
import { cn } from '../../../utils/cn';
import { WEEKDAY_INITIALS } from '../../../utils/date';

interface PreviewVisualViewProps {
  visual: PreviewVisual;
}

/** Small visual at the bottom of a dashboard card. */
export function PreviewVisualView({ visual }: PreviewVisualViewProps) {
  switch (visual.kind) {
    case 'none':
      return null;

    case 'progress':
      return (
        <div className="track h-1.5 overflow-hidden rounded-full">
          <div className="bar-fill h-full rounded-full" style={{ width: `${Math.min(visual.ratio, 1) * 100}%` }} />
        </div>
      );

    case 'week':
      return (
        <div className="flex justify-between gap-1.5">
          {WEEKDAY_INITIALS.map((day, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={cn(
                  'size-2 rounded-full',
                  visual.activeDays[index] ? 'bg-accent shadow-[0_0_8px_var(--tone-secondary)]' : 'bg-white/[0.08]',
                )}
              />
              <span className="text-[11px] font-medium text-subtle">{day}</span>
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
              className={cn('flex-1 rounded-t-[5px] rounded-b-[2px]', value > 0 ? 'opacity-90' : 'bg-white/[0.06]')}
              style={{
                height: `${Math.max((value / max) * 100, 8)}%`,
                backgroundImage: value > 0 ? 'linear-gradient(180deg, var(--tone-tertiary), var(--tone-primary))' : undefined,
              }}
            />
          ))}
        </div>
      );
    }
  }
}

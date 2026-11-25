import type { ReactElement } from 'react';
import { MUSCLE_LABELS } from '../../data/exercises/labels';
import type { MuscleGroup } from '../../types/exercise';
import { cn } from '../../utils/cn';

/**
 * Stylized human figure drawn for the app (front + back views).
 * Each muscle region is filled according to an intensity between 0 and 1.
 * Shapes are drawn for the left half and mirrored for the right half.
 */

type View = 'front' | 'back';

interface Region {
  muscle: MuscleGroup;
  shape: (props: { className: string }) => ReactElement;
}

const FRONT: Region[] = [
  { muscle: 'traps', shape: (p) => <path d="M55 33 Q50 38 44 41 L54 42 Z" {...p} /> },
  { muscle: 'shoulders', shape: (p) => <ellipse cx="40" cy="48" rx="7.5" ry="8.5" {...p} /> },
  { muscle: 'chest', shape: (p) => <path d="M58.5 42 L58.5 62 Q50 66 44.5 60 Q42 51 46.5 44.5 Q52 41.5 58.5 42 Z" {...p} /> },
  { muscle: 'biceps', shape: (p) => <ellipse cx="35" cy="68" rx="5.2" ry="11" transform="rotate(8 35 68)" {...p} /> },
  { muscle: 'forearms', shape: (p) => <ellipse cx="30.5" cy="93" rx="4.8" ry="13" transform="rotate(10 30.5 93)" {...p} /> },
  {
    muscle: 'abs',
    shape: (p) => (
      <g>
        <rect x="51" y="65" width="8" height="39" rx="3.5" {...p} />
        <path d="M49 66 L45.5 63.5 Q43 80 47 98 L49.5 100 Z" {...p} />
      </g>
    ),
  },
  { muscle: 'adductors', shape: (p) => <path d="M58.8 110 Q54.5 126 56.5 141 L58.8 141 Z" {...p} /> },
  { muscle: 'quadriceps', shape: (p) => <path d="M47 106 Q41.5 128 44.5 156 Q49.5 163 54.5 156 Q56.5 134 55 109 Z" {...p} /> },
  { muscle: 'calves', shape: (p) => <ellipse cx="49" cy="190" rx="5.3" ry="17" {...p} /> },
];

const BACK: Region[] = [
  { muscle: 'traps', shape: (p) => <path d="M59 31 L59 72 L52 57 L44 43 Q52 38 59 31 Z" {...p} /> },
  { muscle: 'shoulders', shape: (p) => <ellipse cx="40" cy="48" rx="7.5" ry="8.5" {...p} /> },
  { muscle: 'back', shape: (p) => <path d="M51 57 L58.8 74 L58.8 85 Q50 86.5 46 80 Q42 66 45.5 53 Z" {...p} /> },
  { muscle: 'triceps', shape: (p) => <ellipse cx="35" cy="68" rx="5.2" ry="11" transform="rotate(8 35 68)" {...p} /> },
  { muscle: 'forearms', shape: (p) => <ellipse cx="30.5" cy="93" rx="4.8" ry="13" transform="rotate(10 30.5 93)" {...p} /> },
  { muscle: 'lowerBack', shape: (p) => <rect x="51.5" y="88" width="7.3" height="16" rx="3" {...p} /> },
  { muscle: 'glutes', shape: (p) => <ellipse cx="51" cy="116" rx="8.3" ry="10" {...p} /> },
  { muscle: 'hamstrings', shape: (p) => <ellipse cx="50" cy="146" rx="7.3" ry="19.5" {...p} /> },
  { muscle: 'calves', shape: (p) => <ellipse cx="49" cy="186" rx="6.3" ry="15" {...p} /> },
];

/** Non-muscle parts (head, hands, knees, feet). */
function Skeleton({ view }: { view: View }) {
  const cls = 'fill-white/[0.05]';
  return (
    <g>
      <ellipse cx="60" cy="17" rx="9.5" ry="11.5" className={cls} />
      <rect x="55.5" y="27" width="9" height="8" rx="3" className={cls} />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(120 0) scale(-1 1)' : undefined}>
          <ellipse cx="27.5" cy="112" rx="3.8" ry="5" className={cls} />
          <ellipse cx="49.5" cy={view === 'front' ? 164 : 168} rx="4.6" ry="3.8" className={cls} />
          <ellipse cx="48.5" cy="214" rx="5" ry="3.5" className={cls} />
        </g>
      ))}
    </g>
  );
}

export const FRONT_MUSCLES = new Set(FRONT.map((r) => r.muscle));
export const BACK_MUSCLES = new Set(BACK.map((r) => r.muscle));

interface BodyMapProps {
  /** 0–1 per muscle. Missing muscles stay neutral. */
  intensities: Partial<Record<MuscleGroup, number>>;
  views?: 'both' | View;
  /** Extra text for each region's tooltip (e.g. "12 séries"). */
  describe?: (muscle: MuscleGroup) => string;
  activeMuscle?: MuscleGroup | null;
  onMuscleHover?: (muscle: MuscleGroup | null) => void;
  className?: string;
  showLabels?: boolean;
}

export function BodyMap({
  intensities,
  views = 'both',
  describe,
  activeMuscle,
  onMuscleHover,
  className,
  showLabels = false,
}: BodyMapProps) {
  const shown: View[] = views === 'both' ? ['front', 'back'] : [views];

  return (
    <div className={cn('flex justify-center gap-2', className)}>
      {shown.map((view) => (
        <figure key={view} className="flex flex-1 flex-col items-center">
          <svg viewBox="18 0 84 224" className="h-full w-full" role="img" aria-label={`Vue ${view === 'front' ? 'de face' : 'de dos'}`}>
            <Skeleton view={view} />
            {(view === 'front' ? FRONT : BACK).map(({ muscle, shape }) => {
              const value = intensities[muscle] ?? 0;
              const isActive = activeMuscle === muscle;
              const className = cn(
                'transition-[fill-opacity,fill] duration-300 ease-apple',
                value > 0 ? 'fill-accent' : 'fill-white/[0.09]',
                onMuscleHover && 'cursor-pointer',
              );
              const opacity = value > 0 ? 0.22 + 0.78 * Math.min(value, 1) : undefined;
              return (
                <g
                  key={muscle}
                  fillOpacity={isActive ? 1 : opacity}
                  className={cn(isActive && '[&_*]:fill-fg')}
                  onMouseEnter={onMuscleHover ? () => onMuscleHover(muscle) : undefined}
                  onMouseLeave={onMuscleHover ? () => onMuscleHover(null) : undefined}
                  onClick={onMuscleHover ? () => onMuscleHover(muscle) : undefined}
                >
                  <title>{`${MUSCLE_LABELS[muscle]}${describe ? ` — ${describe(muscle)}` : ''}`}</title>
                  {shape({ className })}
                  <g transform="translate(120 0) scale(-1 1)">{shape({ className })}</g>
                </g>
              );
            })}
          </svg>
          {showLabels && (
            <figcaption className="mt-2 text-[11px] font-medium text-subtle">{view === 'front' ? 'Face' : 'Dos'}</figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

/** Highlight of one exercise: primary muscle full, secondary muscles lighter. */
export function exerciseIntensities(primary: MuscleGroup, secondary: MuscleGroup[]) {
  const map: Partial<Record<MuscleGroup, number>> = {};
  for (const muscle of secondary) map[muscle] = 0.3;
  map[primary] = 1;
  return map;
}

/** Best single view to illustrate an exercise. */
export function viewFor(primary: MuscleGroup): View {
  return FRONT_MUSCLES.has(primary) ? 'front' : 'back';
}

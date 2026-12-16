import { useId, type ReactNode } from 'react';
import { ACCENT_TONE, type Tone } from '../../theme/palette';

interface ProgressRingProps {
  /** 0–1; values above 1 draw a full ring. */
  ratio: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  label: string;
  /** Colours of the arc (theme accent by default). */
  tone?: Tone;
}

/** Circular gauge in the style of Apple's activity rings: a luminous gradient arc. */
export function ProgressRing({ ratio, size = 96, stroke = 8, children, label, tone = ACCENT_TONE }: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(ratio, 1));
  const gradientId = `ring-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: tone.from }} />
            <stop offset="100%" style={{ stopColor: tone.to }} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-white/[0.07]" />
        {clamped > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - clamped)}
            className="transition-[stroke-dashoffset] duration-700 ease-apple"
            style={{ filter: `drop-shadow(0 0 ${Math.max(3, stroke * 0.6)}px color-mix(in srgb, ${tone.to} 55%, transparent))` }}
          />
        )}
      </svg>
      {children && <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>}
    </div>
  );
}

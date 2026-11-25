import type { ReactNode } from 'react';

interface ProgressRingProps {
  /** 0–1; values above 1 draw a full ring. */
  ratio: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  label: string;
}

/** Circular gauge in the style of Apple's activity rings. */
export function ProgressRing({ ratio, size = 96, stroke = 8, children, label }: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(ratio, 1));

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-white/[0.07]" />
        {clamped > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - clamped)}
            className="stroke-accent transition-[stroke-dashoffset] duration-700 ease-apple"
          />
        )}
      </svg>
      {children && <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>}
    </div>
  );
}

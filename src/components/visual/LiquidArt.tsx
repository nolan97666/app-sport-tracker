import { useId } from 'react';
import { cn } from '../../utils/cn';

interface LiquidArtProps {
  className?: string;
  /** Slow breathing motion (off with "reduce motion"). */
  animated?: boolean;
}

/*
 * Three ribbons of liquid light. Each one is drawn as a soft glow, a body in the theme's
 * gradient, a darker core for depth and a thin specular highlight on its upper edge.
 */
const RIBBONS = [
  'M -60 318 C 70 196, 210 388, 338 250 S 560 58, 690 150',
  'M -60 362 C 110 262, 236 432, 384 300 S 590 136, 690 226',
  'M 132 -40 C 214 72, 150 206, 300 232 S 530 262, 668 408',
];

/**
 * Decorative "liquid sculpture" in the colours of the active theme (pure SVG, no image).
 * Place it absolutely behind content; it never takes pointer events.
 */
export function LiquidArt({ className, animated = true }: LiquidArtProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const body = `liquid-body-${id}`;
  const glow = `liquid-glow-${id}`;
  const blur = `liquid-blur-${id}`;
  const soft = `liquid-soft-${id}`;
  const fade = `liquid-fade-${id}`;

  return (
    <div className={cn('pointer-events-none select-none', className)} aria-hidden>
      <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" className={cn('size-full', animated && 'animate-drift will-change-transform')}>
        <defs>
          <linearGradient id={body} x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0%" style={{ stopColor: 'var(--tone-glint-cool)' }} />
            <stop offset="22%" style={{ stopColor: 'var(--tone-primary)' }} />
            <stop offset="55%" style={{ stopColor: 'var(--tone-secondary)' }} />
            <stop offset="82%" style={{ stopColor: 'var(--tone-tertiary)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--tone-glint-warm)' }} />
          </linearGradient>
          <linearGradient id={glow} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: 'var(--tone-primary)' }} />
            <stop offset="60%" style={{ stopColor: 'var(--tone-secondary)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--tone-tertiary)' }} />
          </linearGradient>
          <filter id={blur} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <filter id={soft} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
          {/* Edges dissolve into the page */}
          <radialGradient id={`${fade}-g`} cx="0.55" cy="0.5" r="0.62">
            <stop offset="55%" stopColor="#fff" />
            <stop offset="100%" stopColor="#000" />
          </radialGradient>
          <mask id={fade}>
            <rect width="600" height="400" fill={`url(#${fade}-g)`} />
          </mask>
        </defs>

        <g mask={`url(#${fade})`}>
          {/* Diffuse light around the sculpture */}
          <g filter={`url(#${blur})`} opacity="0.55">
            {RIBBONS.map((d) => (
              <path key={`g${d}`} d={d} fill="none" stroke={`url(#${glow})`} strokeWidth="64" strokeLinecap="round" />
            ))}
          </g>
          {RIBBONS.map((d, index) => (
            <g key={d} opacity={index === 2 ? 0.75 : 1}>
              {/* Body */}
              <path d={d} fill="none" stroke={`url(#${body})`} strokeWidth={index === 2 ? 22 : 30} strokeLinecap="round" />
              {/* Depth: a darker core makes the ribbon read as a rounded tube */}
              <path d={d} fill="none" stroke="var(--tone-ink)" strokeOpacity="0.32" strokeWidth={index === 2 ? 8 : 12} strokeLinecap="round" transform="translate(0 5)" filter={`url(#${soft})`} />
              {/* Specular highlight on the upper edge */}
              <path d={d} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" transform={`translate(0 -${index === 2 ? 7 : 10})`} filter={`url(#${soft})`} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

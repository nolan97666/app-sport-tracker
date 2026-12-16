import { useId } from 'react';
import { APP_NAME } from '../utils/constants';
import { cn } from '../utils/cn';

interface BrandMarkProps {
  /** Hide the name (icon only), e.g. in the collapsed sidebar. */
  showName?: 'always' | 'lg';
}

/** Logo: a pulse line drawn in the theme's light, on a tile of tinted glass. */
export function BrandMark({ showName = 'always' }: BrandMarkProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0 drop-shadow-[0_4px_12px_color-mix(in_srgb,var(--tone-primary)_60%,transparent)]" aria-hidden>
        <defs>
          <linearGradient id={`brand-bg-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--tone-dark)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--tone-deep)' }} />
          </linearGradient>
          <linearGradient id={`brand-line-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: 'var(--tone-glint-cool)' }} />
            <stop offset="45%" style={{ stopColor: 'var(--tone-accent)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--tone-tertiary)' }} />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill={`url(#brand-bg-${id})`} />
        <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="none" stroke="rgb(255 255 255 / 0.18)" />
        <path
          d="M6 17h5l2.5-6 5 11 2.5-5H26"
          fill="none"
          stroke={`url(#brand-line-${id})`}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={cn('text-[18px] font-semibold tracking-[-0.03em]', showName === 'lg' && 'hidden lg:inline')}>{APP_NAME}</span>
    </div>
  );
}

import { Package } from 'lucide-react';
import { useState } from 'react';
import type { NutriScoreGrade } from '../../../types/food';
import { cn } from '../../../utils/cn';

/** Official Nutri-Score colours. */
const NUTRISCORE: Record<'a' | 'b' | 'c' | 'd' | 'e', { bg: string; fg: string }> = {
  a: { bg: '#038141', fg: '#ffffff' },
  b: { bg: '#85BB2F', fg: '#ffffff' },
  c: { bg: '#FECB02', fg: '#1a1a1a' },
  d: { bg: '#EE8100', fg: '#ffffff' },
  e: { bg: '#E63E11', fg: '#ffffff' },
};

/** Nutri-Score A–E. Nothing for `unknown`, `not-applicable` or no value. */
export function NutriScoreBadge({ grade, size = 'sm' }: { grade: NutriScoreGrade | null | undefined; size?: 'sm' | 'md' }) {
  if (!grade || !(grade in NUTRISCORE)) return null;
  const colors = NUTRISCORE[grade as keyof typeof NUTRISCORE];
  const letter = grade.toUpperCase();
  return (
    <span
      role="img"
      aria-label={`Nutri-Score ${letter}`}
      title={`Nutri-Score ${letter}`}
      style={{ backgroundColor: colors.bg, color: colors.fg }}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-md font-bold leading-none',
        size === 'sm' ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-1 text-[13px]',
      )}
    >
      <span className="font-semibold opacity-80">Nutri</span>
      {letter}
    </span>
  );
}

/** Small product picture, with a neutral placeholder when absent or broken. */
export function OffThumbnail({ src, className }: { src: string | null | undefined; className?: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/[0.06]', className)}>
      {src && !broken ? (
        <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="size-full object-cover" />
      ) : (
        <Package className="size-4 text-subtle" aria-hidden />
      )}
    </span>
  );
}

/** ODbL attribution, required wherever Open Food Facts data is shown. */
export function OffAttribution({ className }: { className?: string }) {
  return (
    <p className={cn('text-[12px] text-subtle', className)}>
      Données :{' '}
      <a href="https://openfoodfacts.org" target="_blank" rel="noreferrer" className="font-medium text-muted underline-offset-2 hover:underline">
        Open Food Facts
      </a>{' '}
      (licence ODbL)
    </p>
  );
}

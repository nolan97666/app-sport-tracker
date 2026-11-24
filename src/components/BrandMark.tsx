import { APP_NAME } from '../utils/constants';
import { cn } from '../utils/cn';

interface BrandMarkProps {
  /** Hide the name (icon only), e.g. in the collapsed sidebar. */
  showName?: 'always' | 'lg';
}

export function BrandMark({ showName = 'always' }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="9" className="fill-surface-raised" />
        <path
          d="M6 17h5l2.5-6 5 11 2.5-5H26"
          fill="none"
          className="stroke-accent"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          'text-[17px] font-semibold tracking-[-0.02em]',
          showName === 'lg' && 'hidden lg:inline',
        )}
      >
        {APP_NAME}
      </span>
    </div>
  );
}

import { ChevronLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useGoBack } from '../hooks/useGoBack';
import { isScrollLocked } from '../hooks/useScrollLock';
import { cn } from '../utils/cn';
import { usePageChrome } from './pageChrome';

/** Scroll distance after which the large title has left the screen. */
const COLLAPSE_AT = 44;

/**
 * Phone navigation bar, under the Dynamic Island. Invisible at the top of a page (the large
 * title is enough); once scrolled, a blurred strip keeps the status bar readable and shows
 * the compact title. Detail pages always show the back button.
 */
export function MobileNavBar() {
  const { title, back } = usePageChrome();
  const goBack = useGoBack();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (!isScrollLocked()) setCollapsed(window.scrollY > COLLAPSE_AT);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-30 pt-[var(--safe-top)] md:hidden">
      <div
        className={cn(
          'absolute inset-0 border-b border-hairline bg-[color-mix(in_srgb,var(--tone-ink)_72%,transparent)] backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-200',
          collapsed ? 'opacity-100' : 'opacity-0',
        )}
        aria-hidden
      />
      <div className="relative flex h-[var(--navbar-height)] items-center justify-center px-16">
        {back && (
          <button
            type="button"
            onClick={() => goBack(back)}
            aria-label="Retour"
            className="pointer-events-auto absolute left-2 top-0 flex size-11 items-center justify-center rounded-full text-fg"
          >
            <span className="glass-bar flex size-9 items-center justify-center rounded-full">
              <ChevronLeft className="-ml-0.5 size-5" strokeWidth={2.25} aria-hidden />
            </span>
          </button>
        )}
        {/* Decorative duplicate of the page heading */}
        <p
          className={cn('truncate text-[17px] font-semibold transition-opacity duration-200', collapsed ? 'opacity-100' : 'opacity-0')}
          aria-hidden
        >
          {title}
        </p>
      </div>
    </div>
  );
}

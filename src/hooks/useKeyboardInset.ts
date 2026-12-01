import { useEffect } from 'react';

/** Below this, a viewport change is a browser bar moving, not a keyboard. */
const MIN_KEYBOARD_HEIGHT = 120;

const isTextField = (el: Element | null): el is HTMLElement =>
  el instanceof HTMLElement && el.matches('input:not([type=file]):not([type=checkbox]), textarea');

/**
 * iOS does not resize the page when the keyboard opens: fixed elements stay underneath.
 * This publishes the visible area as CSS variables, used by sheets and action bars:
 *   --keyboard-inset       height covered by the keyboard
 *   --visual-offset-top    how far iOS scrolled the visible area
 * and sets `data-keyboard="open"` on <html>. It also keeps the focused field visible.
 */
export function useKeyboardInset(): void {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Ignore pinch-zoom: the visible area is smaller but there is no keyboard
        const covered = viewport.scale > 1.01 ? 0 : window.innerHeight - viewport.height - viewport.offsetTop;
        const open = covered > MIN_KEYBOARD_HEIGHT && isTextField(document.activeElement);
        root.style.setProperty('--keyboard-inset', open ? `${Math.round(covered)}px` : '0px');
        root.style.setProperty('--visual-offset-top', open ? `${Math.round(viewport.offsetTop)}px` : '0px');
        root.toggleAttribute('data-keyboard', open);
      });
    };

    /** Once the keyboard is up, makes sure neither it nor the action bar hides the field. */
    const revealField = () => {
      const field = document.activeElement;
      if (!isTextField(field) || !root.hasAttribute('data-keyboard')) return;
      const rect = field.getBoundingClientRect();
      const visibleBottom = viewport.offsetTop + viewport.height - 88;
      if (rect.bottom > visibleBottom || rect.top < viewport.offsetTop + 56) {
        field.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    };

    let revealTimer = 0;
    const onResize = () => {
      update();
      window.clearTimeout(revealTimer);
      revealTimer = window.setTimeout(revealField, 120);
    };

    update();
    viewport.addEventListener('resize', onResize);
    viewport.addEventListener('scroll', update);
    document.addEventListener('focusin', onResize);
    document.addEventListener('focusout', update);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(revealTimer);
      viewport.removeEventListener('resize', onResize);
      viewport.removeEventListener('scroll', update);
      document.removeEventListener('focusin', onResize);
      document.removeEventListener('focusout', update);
    };
  }, []);
}

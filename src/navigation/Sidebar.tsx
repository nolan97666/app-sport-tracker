import { BrandMark } from '../components/BrandMark';
import { NAV_GROUPS, SETTINGS_ITEM } from './navItems';
import { SidebarLink } from './SidebarLink';

/**
 * Desktop & tablet navigation: a floating glass panel.
 * Tablet (md): compact icon rail. Desktop (lg): full sidebar with labels.
 */
export function Sidebar() {
  return (
    <aside className="glass fixed bottom-3 left-[calc(0.75rem+var(--safe-left))] top-3 z-30 hidden w-[76px] flex-col overflow-hidden rounded-[28px] px-3 py-6 md:flex lg:w-64 lg:px-4">
      {/* The theme's light pooling at the top of the panel */}
      <span
        className="pointer-events-none absolute -left-16 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--tone-primary)_38%,transparent),transparent)]"
        aria-hidden
      />
      <span
        className="pointer-events-none absolute -bottom-28 -right-20 size-64 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--tone-secondary)_16%,transparent),transparent)]"
        aria-hidden
      />
      <div className="relative mb-8 flex justify-center px-1 lg:justify-start lg:px-2">
        <BrandMark showName="lg" />
      </div>

      <nav aria-label="Navigation principale" className="relative flex flex-1 flex-col gap-6 overflow-y-auto">
        {NAV_GROUPS.map((group, index) => (
          <div key={group.title ?? index} className="flex flex-col gap-1">
            {group.title && (
              <p className="mb-1 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle lg:block">
                {group.title}
              </p>
            )}
            {group.items.map((item) => (
              <SidebarLink key={item.id} item={item} />
            ))}
          </div>
        ))}
      </nav>

      <div className="relative border-t border-hairline pt-4">
        <SidebarLink item={SETTINGS_ITEM} />
      </div>
    </aside>
  );
}

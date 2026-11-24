import type { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

interface IconTileProps {
  icon: LucideIcon;
  size?: 'md' | 'lg';
  className?: string;
}

const SIZES = {
  md: { tile: 'size-10 rounded-xl', icon: 'size-[18px]' },
  lg: { tile: 'size-14 rounded-2xl', icon: 'size-6' },
} as const;

/** Rounded square holding an icon, in the style of iOS settings icons. */
export function IconTile({ icon: Icon, size = 'md', className }: IconTileProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center border border-hairline bg-surface-raised text-fg',
        SIZES[size].tile,
        className,
      )}
    >
      <Icon className={SIZES[size].icon} strokeWidth={1.75} aria-hidden />
    </div>
  );
}

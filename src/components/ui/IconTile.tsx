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

/** Rounded square of tinted glass holding an icon (iOS settings style, in the theme's light). */
export function IconTile({ icon: Icon, size = 'md', className }: IconTileProps) {
  return (
    <div className={cn('tile flex shrink-0 items-center justify-center', SIZES[size].tile, className)}>
      <Icon className={SIZES[size].icon} strokeWidth={1.75} aria-hidden />
    </div>
  );
}

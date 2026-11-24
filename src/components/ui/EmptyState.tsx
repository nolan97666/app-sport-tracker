import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from './Card';
import { IconTile } from './IconTile';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
}

export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center px-6 py-16 text-center sm:py-24">
      <IconTile icon={icon} size="lg" />
      <h2 className="mt-6 text-xl font-semibold tracking-[-0.015em]">{title}</h2>
      <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted">{description}</p>
      {children && <div className="mt-8">{children}</div>}
    </Card>
  );
}

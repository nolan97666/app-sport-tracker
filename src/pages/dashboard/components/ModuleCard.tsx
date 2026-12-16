import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { IconTile } from '../../../components/ui/IconTile';
import { getNavItem } from '../../../navigation/navItems';
import type { ModulePreview } from '../../../types/dashboard';
import { cn } from '../../../utils/cn';
import { PreviewVisualView } from './PreviewVisualView';

interface ModuleCardProps {
  preview: ModulePreview;
  className?: string;
}

/** Dashboard card presenting a module, linking to its page. */
export function ModuleCard({ preview, className }: ModuleCardProps) {
  const section = getNavItem(preview.sectionId);

  return (
    <Link to={section.path} className={cn('group block rounded-card', className)}>
      <Card interactive className="relative flex h-full flex-col overflow-hidden">
        {/* The module's corner catches the theme's light on hover */}
        <span
          className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--tone-secondary)_22%,transparent),transparent)] opacity-60 transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden
        />
        <div className="relative flex items-center gap-3">
          <IconTile icon={section.icon} />
          <span className="flex-1 truncate text-[15px] font-medium">{section.label}</span>
          <ArrowUpRight
            className="size-4 text-accent opacity-0 transition-all duration-300 ease-apple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            aria-hidden
          />
        </div>

        <div className="mt-8 flex items-baseline gap-1.5">
          <span className="text-[42px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
            {preview.value}
          </span>
          <span className="text-[15px] font-medium text-muted">{preview.unit}</span>
        </div>
        <p className="mt-2 text-[13px] text-subtle">{preview.caption}</p>

        <div className="mt-auto pt-6">
          <PreviewVisualView visual={preview.visual} />
        </div>

        {preview.isSample && (
          <div className="mt-5 border-t border-hairline pt-4">
            <Badge>Exemple · données fictives</Badge>
          </div>
        )}
      </Card>
    </Link>
  );
}

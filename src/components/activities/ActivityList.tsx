import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DatedActivity } from '../../domain/activities/sources';
import { formatShortDate, parseISODate } from '../../utils/date';
import { formatDuration } from '../../utils/format';
import { IconTile } from '../ui/IconTile';

/** Compact list of activities, whatever the sport: one glass surface, one row each. */
export function ActivityList({ activities, showDate = false }: { activities: DatedActivity[]; showDate?: boolean }) {
  return (
    <ul className="glass overflow-hidden rounded-card">
      {activities.map((activity) => {
        const meta = [
          showDate ? formatShortDate(parseISODate(activity.date)) : null,
          activity.durationMinutes ? formatDuration(activity.durationMinutes) : null,
          activity.highlights[0],
        ].filter(Boolean);
        return (
          <li key={activity.id} className="border-b border-hairline last:border-b-0">
            <Link to={activity.href} className="flex min-h-[64px] items-center gap-3.5 px-4 py-2.5 transition-colors active:bg-white/[0.06]">
              <IconTile icon={activity.icon} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-medium">{activity.title}</span>
                <span className="block truncate text-[13px] text-subtle">{meta.join(' · ') || activity.kindLabel}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-subtle" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

import { CalendarDays, ChevronRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui/Card';
import { IconTile } from '../../../components/ui/IconTile';
import type { DatedActivity } from '../../../domain/activities/sources';
import { formatDuration } from '../../../utils/format';

/** Every activity of the selected day, whatever the module. */
export function DayRecap({ activities }: { activities: DatedActivity[] }) {
  if (activities.length === 0) {
    return (
      <Card className="flex items-center gap-4 py-6">
        <CalendarDays className="size-5 shrink-0 text-subtle" aria-hidden />
        <div>
          <p className="text-[15px] font-medium">Aucune activité ce jour-là</p>
          <p className="text-[13px] text-subtle">Les séances et activités enregistrées dans les modules apparaissent ici.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {activities.map((activity) => (
        <Link key={activity.id} to={activity.href} className="group">
          <Card interactive className="flex h-full gap-4 p-4 sm:p-5">
            <IconTile icon={activity.icon} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[16px] font-semibold">{activity.title}</p>
                  <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-subtle">{activity.kindLabel}</p>
                </div>
                <ChevronRight className="mt-1 size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
              </div>
              {activity.durationMinutes ? (
                <p className="mt-2 flex items-center gap-1.5 text-[13px] text-muted">
                  <Clock className="size-3.5" aria-hidden />
                  {formatDuration(activity.durationMinutes)}
                </p>
              ) : null}
              {activity.highlights.length > 0 && (
                <ul className="mt-2 flex flex-col gap-0.5 text-[13px] text-muted">
                  {activity.highlights.map((h, i) => (
                    <li key={i} className="truncate">
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

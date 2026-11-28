import { ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '../../../components/ui/Button';
import { IconTile } from '../../../components/ui/IconTile';
import { getCardioSport } from '../../../data/cardioSports';
import { activityTitle, formatDistance, formatDurationLong } from '../../../domain/cardio/metrics';
import type { CardioActivity } from '../../../types/cardio';
import { formatShortDate, parseISODate } from '../../../utils/date';
import { formatNumber } from '../../../utils/format';

interface ActivityRowProps {
  activity: CardioActivity;
  /** Shows edit / delete buttons. */
  onDelete?: (activity: CardioActivity) => void;
  showDate?: boolean;
}

/** One activity in a list: icon, name, date, duration, distance, estimated calories. */
export function ActivityRow({ activity, onDelete, showDate = true }: ActivityRowProps) {
  const sport = getCardioSport(activity.sportId);
  const meta = [
    showDate ? formatShortDate(parseISODate(activity.date)) + (activity.startTime ? ` · ${activity.startTime}` : '') : activity.startTime,
    formatDurationLong(activity.durationSeconds),
    activity.distanceKm ? formatDistance(activity.distanceKm) : null,
    activity.calories !== null ? `≈ ${formatNumber(activity.calories, 0)} kcal` : null,
  ].filter(Boolean);

  return (
    <div className="flex items-center gap-1 rounded-2xl transition-colors hover:bg-white/[0.04]">
      <Link to={`/cardio/activites/${activity.id}`} className="group flex min-w-0 flex-1 items-center gap-3.5 px-3 py-3">
        <IconTile icon={sport.icon} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium">{activityTitle(activity)}</p>
          <p className="truncate text-[13px] text-subtle">
            {activity.name ? `${sport.label} · ` : ''}
            {meta.join(' · ')}
          </p>
        </div>
        {!onDelete && <ChevronRight className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />}
      </Link>
      {onDelete && (
        <div className="flex shrink-0 pr-2">
          <Link to={`/cardio/activites/${activity.id}/modifier`} className={buttonClass('ghost', 'icon')} aria-label={`Modifier ${activityTitle(activity)}`}>
            <Pencil className="size-4" />
          </Link>
          <Button size="icon" variant="ghost" onClick={() => onDelete(activity)} aria-label={`Supprimer ${activityTitle(activity)}`} className="hover:text-danger">
            <Trash2 className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

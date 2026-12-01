import { MapPinOff, Pencil, SearchX, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { Button, buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatTile } from '../../components/ui/StatTile';
import { getCardioSport } from '../../data/cardioSports';
import {
  activityTitle,
  formatClock,
  formatDistance,
  formatPace,
  formatSpeed,
  performanceFigures,
  speedKmh,
} from '../../domain/cardio/metrics';
import { useCardioActivities, useCardioActivity } from '../../hooks/data/useCardioData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { deleteCardioActivity } from '../../services/cardioService';
import type { CardioActivity, CardioSport } from '../../types/cardio';
import { cn } from '../../utils/cn';
import { formatFullDate, parseISODate } from '../../utils/date';
import { formatNumber } from '../../utils/format';

export function ActivityDetailPage() {
  const { activityId } = useParams();
  const activity = useCardioActivity(activityId);
  const all = useCardioActivities();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);
  useDocumentTitle(activity ? activityTitle(activity) : 'Activité');

  if (activity === undefined || all === undefined) return null;
  if (activity === null) {
    return (
      <EmptyState icon={SearchX} title="Activité introuvable" description="Cette activité n’existe pas ou a été supprimée.">
        <Link to="/cardio/historique" className={buttonClass()}>
          Retour à l’historique
        </Link>
      </EmptyState>
    );
  }

  const sport = getCardioSport(activity.sportId);
  const Icon = sport.icon;
  const figures = performanceFigures(activity, sport);
  const sameSport = all.filter((a) => a.sportId === activity.sportId);

  return (
    <div>
      <BackLink to="/cardio/historique" label="Historique" />

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Icon className="size-7" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-subtle">
              {sport.label} · {formatFullDate(parseISODate(activity.date))}
              {activity.startTime ? ` · ${activity.startTime}` : ''}
            </p>
            <h1 className="text-[30px] font-semibold md:truncate leading-tight tracking-[-0.025em] sm:text-[38px]">{activityTitle(activity)}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/cardio/activites/${activity.id}/modifier`} className={buttonClass()}>
            <Pencil className="size-4" aria-hidden />
            Modifier
          </Link>
          <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="hover:text-danger" aria-label="Supprimer l’activité">
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Durée" value={formatClock(activity.durationSeconds)} />
        <StatTile label="Distance" value={activity.distanceKm ? formatDistance(activity.distanceKm) : '—'} />
        {figures.length > 0 ? (
          figures.map((f) => <StatTile key={f.label} label={f.label} value={f.value} />)
        ) : (
          <StatTile label={sport.metric?.kind === 'speed' ? 'Vitesse moyenne' : 'Allure moyenne'} value="—" />
        )}
        <Card className="flex flex-col gap-3 p-4 sm:p-5">
          <p className="text-[13px] text-muted">Calories dépensées</p>
          <p className="text-[26px] font-semibold leading-none tracking-[-0.025em] tabular-nums sm:text-[30px]">
            {activity.calories !== null ? `≈ ${formatNumber(activity.calories, 0)}` : '—'}
            {activity.calories !== null && <span className="ml-1 text-[13px] font-medium text-muted">kcal</span>}
          </p>
          <p className="text-[12px] text-subtle">
            {activity.caloriesMode === 'estimated'
              ? 'Estimation (MET × poids × durée)'
              : activity.caloriesMode === 'manual'
                ? 'Valeur saisie manuellement'
                : 'Estimation non disponible'}
          </p>
        </Card>
      </div>

      <section className="mt-7 md:mt-10">
        <h2 className="mb-1 text-[20px] font-semibold tracking-[-0.02em]">Comparaison</h2>
        <p className="mb-4 text-[13px] text-subtle">Uniquement avec vos autres activités « {sport.label} », pour comparer des données comparables.</p>
        {sameSport.length < 2 ? (
          <Card>
            <p className="py-6 text-center text-[14px] text-subtle">La comparaison apparaîtra après votre deuxième activité de ce sport.</p>
          </Card>
        ) : (
          <Card className="flex flex-col gap-6">
            <CompareMetric
              label="Durée"
              activity={activity}
              list={sameSport}
              value={(a) => a.durationSeconds}
              format={formatClock}
            />
            {activity.distanceKm ? (
              <CompareMetric label="Distance" activity={activity} list={sameSport} value={(a) => a.distanceKm} format={formatDistance} />
            ) : null}
            {activity.distanceKm && sport.metric ? <ComparePerformance activity={activity} list={sameSport} sport={sport} /> : null}
          </Card>
        )}
      </section>

      <section className="mt-7 md:mt-10 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-[15px] font-semibold">Notes</h2>
          <p className="whitespace-pre-line text-[14px] text-muted">{activity.notes || 'Aucune note.'}</p>
        </Card>
        <Card className="flex items-start gap-3">
          <MapPinOff className="mt-0.5 size-5 shrink-0 text-subtle" aria-hidden />
          <div>
            <h2 className="text-[15px] font-semibold">Parcours</h2>
            <p className="mt-1 text-[14px] text-muted">
              Aucun tracé : activité saisie manuellement. L’enregistrement GPS en temps réel arrivera dans une prochaine version.
            </p>
          </div>
        </Card>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer cette activité ?"
        message="Elle sera définitivement supprimée. Les statistiques et les calories dépensées du jour seront mises à jour."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteCardioActivity(activity.id);
          navigate('/cardio/historique', { replace: true });
        }}
      />
    </div>
  );
}

interface CompareRow {
  label: string;
  value: number;
  text: string;
  current?: boolean;
}

/** Horizontal bars: this activity, average and best of the same sport. */
function CompareBars({ label, rows, hint }: { label: string; rows: CompareRow[]; hint?: string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-[14px] font-semibold">{label}</h3>
        {hint && <p className="text-[12px] text-subtle">{hint}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-2.5 text-[13px] md:grid-cols-[7.5rem_1fr_auto] md:gap-3">
            <span className={cn(row.current ? 'font-medium text-fg' : 'text-muted')}>{row.label}</span>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className={cn('h-full rounded-r-[4px] transition-[width] duration-500 ease-apple', row.current ? 'bg-accent' : 'bg-fg/35')}
                style={{ width: `${(row.value / max) * 100}%` }}
              />
            </div>
            <span className="min-w-16 text-right tabular-nums md:w-24">{row.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CompareMetric({
  label,
  activity,
  list,
  value,
  format,
}: {
  label: string;
  activity: CardioActivity;
  list: CardioActivity[];
  value: (a: CardioActivity) => number | null;
  format: (v: number) => string;
}) {
  const values = list.map(value).filter((v): v is number => v !== null && v > 0);
  const mine = value(activity) ?? 0;
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  const best = Math.max(...values);
  return (
    <CompareBars
      label={label}
      hint={`${values.length} activités`}
      rows={[
        { label: 'Cette activité', value: mine, text: format(mine), current: true },
        { label: 'Votre moyenne', value: avg, text: format(avg) },
        { label: 'Votre maximum', value: best, text: format(best) },
      ]}
    />
  );
}

/** Speed (or pace) compared on activities that have a distance. Bars use speed: longer = faster. */
function ComparePerformance({ activity, list, sport }: { activity: CardioActivity; list: CardioActivity[]; sport: CardioSport }) {
  const withDistance = list.filter((a) => a.distanceKm);
  if (withDistance.length < 2 || !sport.metric) return null;
  const speeds = withDistance.map((a) => speedKmh(a)!);
  const mine = speedKmh(activity)!;
  const avgSpeed = withDistance.reduce((s, a) => s + a.distanceKm!, 0) / (withDistance.reduce((s, a) => s + a.durationSeconds, 0) / 3600);
  const best = Math.max(...speeds);
  const metric = sport.metric;
  const text = (kmh: number) => (metric.kind === 'speed' ? formatSpeed(kmh) : formatPace((3600 / kmh) * metric.perKm, metric.unitLabel));
  return (
    <CompareBars
      label={metric.kind === 'speed' ? 'Vitesse moyenne' : 'Allure moyenne'}
      hint="Barre plus longue = plus rapide"
      rows={[
        { label: 'Cette activité', value: mine, text: text(mine), current: true },
        { label: 'Votre moyenne', value: avgSpeed, text: text(avgSpeed) },
        { label: 'Votre meilleure', value: best, text: metric.kind === 'speed' ? formatSpeed(best) : text(best) },
      ]}
    />
  );
}

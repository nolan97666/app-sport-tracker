import { CalendarDays, ListFilter } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MonthCalendar } from '../../components/calendar/MonthCalendar';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Field';
import { CARDIO_SPORTS } from '../../data/cardioSports';
import { activityTitle } from '../../domain/cardio/metrics';
import { useCardioActivities } from '../../hooks/data/useCardioData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { deleteCardioActivity } from '../../services/cardioService';
import type { CardioActivity, CardioSportId } from '../../types/cardio';
import { addDays, formatFullDate, formatMonthYear, parseISODate, startOfMonth, todayISO, toISODate } from '../../utils/date';
import { ActivityRow } from './components/ActivityRow';

type PeriodFilter = 'all' | '7' | '30' | '90' | 'year';
type DurationFilter = 'all' | 'lt30' | '30to60' | 'gt60';
type DistanceFilter = 'all' | 'with' | '5' | '10' | '20';

const PERIODS: Record<PeriodFilter, string> = { all: 'Toute la période', '7': '7 derniers jours', '30': '30 derniers jours', '90': '3 derniers mois', year: 'Cette année' };
const DURATIONS: Record<DurationFilter, string> = { all: 'Toutes les durées', lt30: 'Moins de 30 min', '30to60': '30 à 60 min', gt60: 'Plus d’1 h' };
const DISTANCES: Record<DistanceFilter, string> = { all: 'Toutes les distances', with: 'Avec distance', '5': '5 km et plus', '10': '10 km et plus', '20': '20 km et plus' };

function matches(a: CardioActivity, sport: CardioSportId | 'all', period: PeriodFilter, duration: DurationFilter, distance: DistanceFilter) {
  if (sport !== 'all' && a.sportId !== sport) return false;
  if (period !== 'all') {
    const from = period === 'year' ? `${new Date().getFullYear()}-01-01` : toISODate(addDays(new Date(), -Number(period) + 1));
    if (a.date < from) return false;
  }
  const minutes = a.durationSeconds / 60;
  if (duration === 'lt30' && minutes >= 30) return false;
  if (duration === '30to60' && (minutes < 30 || minutes > 60)) return false;
  if (duration === 'gt60' && minutes <= 60) return false;
  if (distance === 'with' && !a.distanceKm) return false;
  if (distance !== 'all' && distance !== 'with' && (a.distanceKm ?? 0) < Number(distance)) return false;
  return true;
}

export function HistoryPage() {
  useDocumentTitle('Historique cardio');
  const activities = useCardioActivities();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(todayISO());
  const [sport, setSport] = useState<CardioSportId | 'all'>('all');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [duration, setDuration] = useState<DurationFilter>('all');
  const [distance, setDistance] = useState<DistanceFilter>('all');
  const [toDelete, setToDelete] = useState<CardioActivity | null>(null);

  const all = useMemo(() => activities ?? [], [activities]);
  const activeDays = useMemo(() => new Set(all.map((a) => a.date)), [all]);
  const dayActivities = all.filter((a) => a.date === selected);
  const filtered = useMemo(() => all.filter((a) => matches(a, sport, period, duration, distance)), [all, sport, period, duration, distance]);
  const byMonth = useMemo(() => {
    const groups = new Map<string, CardioActivity[]>();
    for (const a of filtered) groups.set(a.date.slice(0, 7), [...(groups.get(a.date.slice(0, 7)) ?? []), a]);
    return [...groups.entries()];
  }, [filtered]);
  const practised = CARDIO_SPORTS.filter((s) => all.some((a) => a.sportId === s.id));
  const isFiltered = sport !== 'all' || period !== 'all' || duration !== 'all' || distance !== 'all';

  if (activities === undefined) return null;

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
        <Card>
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            selected={selected}
            onSelect={(iso) => {
              setSelected(iso);
              const d = parseISODate(iso);
              if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) setMonth(startOfMonth(d));
            }}
            activeDays={activeDays}
          />
        </Card>
        <section aria-live="polite">
          <h2 className="mb-3 text-[18px] font-semibold tracking-[-0.015em]">{formatFullDate(parseISODate(selected))}</h2>
          {dayActivities.length === 0 ? (
            <Card className="flex flex-col items-center py-10 text-center">
              <CalendarDays className="size-6 text-subtle" aria-hidden />
              <p className="mt-3 text-[15px] font-medium">Aucune activité ce jour-là</p>
              <p className="mt-1 text-[13px] text-subtle">Les jours en vert sont ceux où une activité a été enregistrée.</p>
            </Card>
          ) : (
            <Card className="p-1.5 sm:p-2">
              {dayActivities.map((a) => (
                <ActivityRow key={a.id} activity={a} showDate={false} />
              ))}
            </Card>
          )}
        </section>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Toutes les activités</h2>
          <p className="text-[13px] text-subtle">
            {filtered.length} activité{filtered.length > 1 ? 's' : ''}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2 lg:grid-cols-4" role="group" aria-label="Filtres">
          <Select value={sport} onChange={(e) => setSport(e.target.value as CardioSportId | 'all')} aria-label="Type de sport" className="desk:h-10 desk:text-[14px]">
            <option value="all">Tous les sports</option>
            {practised.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
          <Select value={period} onChange={(e) => setPeriod(e.target.value as PeriodFilter)} aria-label="Période" className="desk:h-10 desk:text-[14px]">
            {Object.entries(PERIODS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
          <Select value={duration} onChange={(e) => setDuration(e.target.value as DurationFilter)} aria-label="Durée" className="desk:h-10 desk:text-[14px]">
            {Object.entries(DURATIONS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
          <Select value={distance} onChange={(e) => setDistance(e.target.value as DistanceFilter)} aria-label="Distance" className="desk:h-10 desk:text-[14px]">
            {Object.entries(DISTANCES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>

        {byMonth.length === 0 ? (
          <EmptyState
            compact
            icon={ListFilter}
            title={isFiltered ? 'Aucune activité ne correspond' : 'Aucune activité'}
            description={isFiltered ? 'Modifiez ou réinitialisez les filtres.' : 'Vos activités enregistrées apparaîtront ici.'}
          />
        ) : (
          <div className="flex flex-col gap-6">
            {byMonth.map(([key, list]) => (
              <div key={key}>
                <h3 className="mb-1 px-3 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle">
                  {formatMonthYear(parseISODate(`${key}-01`))} · {list.length}
                </h3>
                <Card className="p-1.5 sm:p-2">
                  {list.map((a) => (
                    <ActivityRow key={a.id} activity={a} onDelete={setToDelete} />
                  ))}
                </Card>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette activité ?"
        message={`« ${toDelete ? activityTitle(toDelete) : ''} » sera définitivement supprimée. Les statistiques et les calories dépensées du jour seront mises à jour.`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteCardioActivity(toDelete.id);
          setToDelete(null);
        }}
      />
    </div>
  );
}

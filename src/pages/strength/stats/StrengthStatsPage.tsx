import { chipClass } from '../../../components/ui/Chip';
import { ChartColumn } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BodyMap } from '../../../components/body/BodyMap';
import { ColumnChart } from '../../../components/charts/ColumnChart';
import { TrendChart } from '../../../components/charts/TrendChart';
import { initialPeriod, PeriodPicker, resolvePeriod, type PeriodState } from '../../../components/PeriodPicker';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { StatTile } from '../../../components/ui/StatTile';
import { MUSCLE_LABELS } from '../../../data/exercises/labels';
import { getExerciseHistory } from '../../../domain/strength/performance';
import { computeRecords } from '../../../domain/strength/records';
import {
  muscleDistribution,
  previousRange,
  rankExercises,
  SECONDARY_WEIGHT,
  summarizePeriod,
  volumeSeries,
} from '../../../domain/strength/stats';
import { useCompletedWorkouts, useExerciseCatalog } from '../../../hooks/data/useStrengthData';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import type { MuscleGroup } from '../../../types/exercise';
import type { Workout } from '../../../types/workout';
import { cn } from '../../../utils/cn';
import { formatShortDate, parseISODate } from '../../../utils/date';
import { formatCompact, formatNumber, formatSigned, percentChange } from '../../../utils/format';
import { MuscleSetsChart } from './MuscleSetsChart';

type MainMetric = 'maxWeight' | 'bestReps' | 'volume' | 'bestOneRepMax';
const MAIN_METRICS = [
  { value: 'maxWeight', label: 'Charge' },
  { value: 'bestReps', label: 'Reps' },
  { value: 'volume', label: 'Volume' },
  { value: 'bestOneRepMax', label: '1RM est.' },
] as const;

export function StrengthStatsPage() {
  useDocumentTitle('Statistiques musculation');
  const workouts = useCompletedWorkouts();
  const { getExercise, findExercise } = useExerciseCatalog();
  const [period, setPeriod] = useState<PeriodState>(() => initialPeriod('month'));
  const [includeSecondary, setIncludeSecondary] = useState(true);
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleGroup | null>(null);

  const { range, label, comparisonLabel } = useMemo(() => resolvePeriod(period), [period]);
  const all = useMemo(() => workouts ?? [], [workouts]);

  const current = useMemo(() => summarizePeriod(all, range), [all, range]);
  const previous = useMemo(() => summarizePeriod(all, previousRange(range)), [all, range]);
  const series = useMemo(() => volumeSeries(all, range), [all, range]);
  const ranking = useMemo(() => rankExercises(all, range), [all, range]);
  const muscles = useMemo(() => muscleDistribution(all, range, findExercise), [all, range, findExercise]);
  const mainCandidates = useMemo(
    () =>
      rankExercises(all, { from: '0000-01-01', to: '9999-12-31' })
        .map((r) => r.exerciseId)
        // Compound lifts first: they are usually the main lifts of a program
        .sort((a, b) => Number(findExercise(b)?.type === 'compound') - Number(findExercise(a)?.type === 'compound')),
    [all, findExercise],
  );

  if (workouts === undefined) return null;
  if (workouts.length === 0) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="Pas encore de statistiques"
        description="Les statistiques sont calculées à partir de vos séances enregistrées. Terminez une première séance pour les voir apparaître."
      />
    );
  }

  const delta = (a: number, b: number) => percentChange(a, b);

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <PeriodPicker value={period} onChange={setPeriod} />

      {/* 3.1 Monthly / period report */}
      <section>
        <SectionTitle title="Bilan" subtitle={label} />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <StatTile label="Séances" value={String(current.sessions)} delta={delta(current.sessions, previous.sessions)} deltaLabel={comparisonLabel} />
          <StatTile label="Séries" value={String(current.sets)} delta={delta(current.sets, previous.sets)} deltaLabel={comparisonLabel} />
          <StatTile label="Volume" value={formatNumber(current.volume, 0)} unit="kg" delta={delta(current.volume, previous.volume)} deltaLabel={comparisonLabel} />
          <StatTile label="Exercices" value={String(current.exercises)} delta={delta(current.exercises, previous.exercises)} deltaLabel={comparisonLabel} />
          <StatTile
            label="Fréquence"
            value={formatNumber(current.sessionsPerWeek, 1)}
            unit="/ sem."
            delta={delta(current.sessionsPerWeek, previous.sessionsPerWeek)}
            deltaLabel={comparisonLabel}
            className="col-span-2 lg:col-span-1"
          />
        </div>
        <Card className="mt-3">
          <p className="mb-3 text-[13px] text-muted">Volume soulevé (kg) par {series.length > 0 && series[0]!.label.startsWith('Sem.') ? 'semaine' : 'jour'}</p>
          <ColumnChart
            data={series}
            xKey="label"
            yKey="volume"
            formatValue={(v) => formatCompact(v)}
            title={(d) => `${d.label} · ${d.sessions} séance${d.sessions > 1 ? 's' : ''}, ${d.sets} séries`}
          />
        </Card>
      </section>

      {/* 3.2 Most practised exercises */}
      <section>
        <SectionTitle title="Exercices les plus pratiqués" subtitle="Évolution : 1RM estimé (ou reps max.) entre la première et la dernière séance de la période" />
        {ranking.length === 0 ? (
          <p className="text-[14px] text-subtle">Aucun exercice sur cette période.</p>
        ) : (
          <Card className="overflow-hidden p-0 sm:p-0">
            <table className="w-full text-[15px] desk:text-[14px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-subtle">
                  <th className="py-3 pl-4 pr-3 font-medium md:px-5">#</th>
                  <th className="py-3 font-medium">Exercice</th>
                  <th className="hidden py-3 text-right font-medium md:table-cell">Séances</th>
                  <th className="hidden py-3 text-right font-medium md:table-cell">Séries</th>
                  <th className="px-4 py-3 text-right font-medium md:px-5">Évolution</th>
                </tr>
              </thead>
              <tbody>
                {ranking.slice(0, 10).map((row, index) => (
                  <tr key={row.exerciseId} className="border-t border-hairline">
                    <td className="py-1 pl-4 pr-3 tabular-nums text-subtle md:px-5 md:py-3">{index + 1}</td>
                    <td className="py-1 md:py-3">
                      <Link to={`/musculation/exercices/${row.exerciseId}`} className="flex min-h-13 flex-col justify-center font-medium leading-tight hover:underline desk:min-h-0">
                        {getExercise(row.exerciseId).name}
                        <span className="mt-0.5 text-[13px] font-normal text-subtle md:hidden">
                          {row.sessions} séance{row.sessions > 1 ? 's' : ''} · {row.sets} séries
                        </span>
                      </Link>
                    </td>
                    <td className="hidden py-3 text-right tabular-nums md:table-cell">{row.sessions}</td>
                    <td className="hidden py-3 text-right tabular-nums md:table-cell">{row.sets}</td>
                    <td className={cn('whitespace-nowrap px-4 py-3 text-right tabular-nums md:px-5', row.evolution && row.evolution > 0 ? 'text-accent' : 'text-muted')}>
                      {row.evolution === null ? '—' : `${formatSigned(row.evolution, 1)} %`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>

      {/* 3.3 Main exercises */}
      <MainExercises workouts={all} candidates={mainCandidates} getName={(id) => getExercise(id).name} />

      {/* 3.4 Muscle distribution */}
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <SectionTitle
            title="Distribution musculaire"
            subtitle={`Une série compte 1 pour le muscle principal${includeSecondary ? ` et ${formatNumber(SECONDARY_WEIGHT, 1)} pour chaque muscle secondaire` : ''}.`}
            noMargin
          />
          <SegmentedControl
            label="Muscles comptés"
            value={includeSecondary ? 'all' : 'primary'}
            onChange={(v) => setIncludeSecondary(v === 'all')}
            options={[
              { value: 'all', label: 'Tous les muscles' },
              { value: 'primary', label: 'Principaux' },
            ]}
          />
        </div>
        <MuscleDistribution rows={muscles} includeSecondary={includeSecondary} hovered={hoveredMuscle} onHover={setHoveredMuscle} />
      </section>

      {/* 3.5 Sets per muscle group */}
      <section>
        <SectionTitle title="Séries par groupe musculaire" subtitle={label} />
        <Card>
          <MuscleSetsChart rows={muscles} includeSecondary={includeSecondary} />
        </Card>
      </section>
    </div>
  );
}

function SectionTitle({ title, subtitle, noMargin }: { title: string; subtitle?: string; noMargin?: boolean }) {
  return (
    <div className={noMargin ? '' : 'mb-4'}>
      <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{title}</h2>
      {subtitle && <p className="text-[13px] text-subtle">{subtitle}</p>}
    </div>
  );
}

function MuscleDistribution({
  rows,
  includeSecondary,
  hovered,
  onHover,
}: {
  rows: ReturnType<typeof muscleDistribution>;
  includeSecondary: boolean;
  hovered: MuscleGroup | null;
  onHover: (m: MuscleGroup | null) => void;
}) {
  const value = (r: (typeof rows)[number]) => (includeSecondary ? r.weighted : r.primary);
  const total = rows.reduce((sum, r) => sum + value(r), 0);
  const max = Math.max(0, ...rows.map(value));
  const intensities = Object.fromEntries(rows.map((r) => [r.muscle, max ? value(r) / max : 0]));
  const sorted = [...rows].sort((a, b) => value(b) - value(a)).filter((r) => value(r) > 0);

  if (total === 0) return <p className="text-[14px] text-subtle">Aucune série sur cette période.</p>;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <Card className="flex flex-col items-center">
        <BodyMap
          intensities={intensities}
          className="h-72 w-full"
          showLabels
          activeMuscle={hovered}
          onMuscleHover={onHover}
          describe={(m) => {
            const row = rows.find((r) => r.muscle === m);
            return row ? `${formatNumber(value(row), 1)} séries` : '0 série';
          }}
        />
        <div className="mt-4 flex w-full items-center gap-2 text-[11px] text-subtle">
          Moins
          <span className="h-1.5 flex-1 rounded-full bg-gradient-to-r from-accent/20 to-accent" aria-hidden />
          Plus
        </div>
      </Card>

      <Card className="overflow-hidden p-0 sm:p-0">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-subtle">
              <th className="py-3 pl-4 pr-2 font-medium md:px-5">Muscle</th>
              <th className="py-3 text-right font-medium">Princ.</th>
              {includeSecondary && <th className="py-3 text-right font-medium">Sec.</th>}
              <th className="px-4 py-3 text-right font-medium md:px-5 md:text-left">Part</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => {
              const share = value(row) / total;
              return (
                <tr
                  key={row.muscle}
                  className={cn('border-t border-hairline transition-colors', hovered === row.muscle && 'bg-white/[0.04]')}
                  onMouseEnter={() => onHover(row.muscle)}
                  onMouseLeave={() => onHover(null)}
                >
                  <td className="py-3 pl-4 pr-2 font-medium md:px-5">{MUSCLE_LABELS[row.muscle]}</td>
                  <td className="py-2.5 text-right tabular-nums">{row.primary}</td>
                  {includeSecondary && <td className="py-2.5 text-right tabular-nums text-muted">{row.secondary}</td>}
                  <td className="px-4 py-2.5 md:px-5">
                    <div className="flex items-center justify-end gap-2 md:gap-3">
                      <div className="h-1.5 w-10 flex-1 max-md:max-w-14 overflow-hidden rounded-full bg-white/[0.06]">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${share * 100}%` }} />
                      </div>
                      <span className="w-12 text-right text-[13px] tabular-nums text-muted">{formatNumber(share * 100, 1)} %</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function MainExercises({
  workouts,
  candidates,
  getName,
}: {
  workouts: Workout[];
  candidates: string[];
  getName: (id: string) => string;
}) {
  const top = candidates.slice(0, 6);
  const [selected, setSelected] = useState<string | null>(null);
  const [metric, setMetric] = useState<MainMetric>('bestOneRepMax');
  const exerciseId = selected && top.includes(selected) ? selected : top[0];

  const history = useMemo(() => (exerciseId ? getExerciseHistory(workouts, exerciseId) : []), [workouts, exerciseId]);
  const records = useMemo(() => computeRecords(history), [history]);

  if (!exerciseId) return null;

  return (
    <section>
      <SectionTitle title="Exercices principaux" subtitle="Vos exercices les plus fréquents, sur tout l’historique" />
      <div className="rail -mx-4 mb-3 gap-2 px-4 py-0.5 md:-mx-1 md:gap-1.5 md:px-1">
        {top.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelected(id)}
            aria-pressed={id === exerciseId}
            className={chipClass(id === exerciseId)}
          >
            {getName(id)}
          </button>
        ))}
      </div>
      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
            <span>
              Charge max : <strong className="font-semibold text-fg">{records.maxWeight ? `${formatNumber(records.maxWeight.value, 2)} kg` : '—'}</strong>
            </span>
            <span>
              Reps max : <strong className="font-semibold text-fg">{records.bestReps?.value ?? '—'}</strong>
            </span>
            <span>
              Meilleur volume : <strong className="font-semibold text-fg">{records.bestVolume ? `${formatCompact(records.bestVolume.value)} kg` : '—'}</strong>
            </span>
          </div>
          <SegmentedControl label="Mesure" options={MAIN_METRICS} value={metric} onChange={setMetric} />
        </div>
        {history.length < 2 ? (
          <p className="py-10 text-center text-[14px] text-subtle">Le graphique apparaîtra dès la deuxième séance de cet exercice.</p>
        ) : (
          <TrendChart
            data={history.map((s) => ({
              key: s.workoutId,
              label: formatShortDate(parseISODate(s.date)),
              value: s[metric],
              caption: s.workoutName,
            }))}
            formatValue={(v) => formatNumber(v, metric === 'bestReps' ? 0 : 1)}
            zeroBased={metric === 'volume'}
          />
        )}
      </Card>
    </section>
  );
}

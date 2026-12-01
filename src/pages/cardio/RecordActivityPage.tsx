import { FormActions } from '../../components/ui/ActionBar';
import { useGoBack } from '../../hooks/useGoBack';
import { ArrowLeft, Calculator, Info, SearchX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field, NumberInput, TextArea, TextInput } from '../../components/ui/Field';
import { CARDIO_SPORTS, getCardioSport } from '../../data/cardioSports';
import { estimateCalories } from '../../domain/cardio/calories';
import { performanceFigures } from '../../domain/cardio/metrics';
import { weightOnDate } from '../../domain/measurements';
import { useMeasurements } from '../../hooks/data/useBodyData';
import { useCardioActivity } from '../../hooks/data/useCardioData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { saveCardioActivity } from '../../services/cardioService';
import type { CaloriesMode, CardioSportId } from '../../types/cardio';
import { cn } from '../../utils/cn';
import { formatShortDate, parseISODate, todayISO } from '../../utils/date';
import { formatNumber, parseDecimal } from '../../utils/format';
import { DurationFields, partsFromSeconds, secondsFromParts, type DurationParts } from './components/DurationFields';

const toText = (v: number | null) => (v === null ? '' : String(v).replace('.', ','));

/**
 * Manual entry of an activity (`/cardio/enregistrer`) or edition (`/cardio/activites/:id/modifier`).
 * Step 1: pick the sport. Step 2: form adapted to the sport.
 */
export function RecordActivityPage() {
  const { activityId } = useParams();
  const isEdit = Boolean(activityId);
  const existing = useCardioActivity(activityId);
  const measurements = useMeasurements();
  const navigate = useNavigate();
  const goBack = useGoBack();
  useDocumentTitle(isEdit ? 'Modifier une activité' : 'Enregistrer une activité');

  const [sportId, setSportId] = useState<CardioSportId | null>(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState(todayISO());
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState<DurationParts>({ h: '', m: '', s: '' });
  const [distance, setDistance] = useState('');
  const [caloriesText, setCaloriesText] = useState('');
  const [caloriesMode, setCaloriesMode] = useState<CaloriesMode>('estimated');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(!isEdit);

  // Edit mode: load the stored activity once
  useEffect(() => {
    if (!isEdit || loaded || !existing) return;
    setSportId(existing.sportId);
    setName(existing.name ?? '');
    setDate(existing.date);
    setStartTime(existing.startTime ?? '');
    setDuration(partsFromSeconds(existing.durationSeconds));
    setDistance(toText(existing.distanceKm));
    setCaloriesMode(existing.caloriesMode ?? 'estimated');
    setCaloriesText(existing.caloriesMode === 'manual' ? toText(existing.calories) : '');
    setNotes(existing.notes);
    setLoaded(true);
  }, [isEdit, loaded, existing]);

  useEffect(() => setError(null), [sportId, date, duration, distance, caloriesText]);

  const sport = sportId ? getCardioSport(sportId) : null;
  const durationSeconds = secondsFromParts(duration);
  const distanceKm = sport?.tracksDistance ? parseDecimal(distance) : null;
  const weight = useMemo(() => weightOnDate(measurements ?? [], date), [measurements, date]);
  const estimate = sport
    ? estimateCalories({ sport, durationSeconds, distanceKm, weightKg: weight?.value ?? null })
    : null;
  const figures = sport ? performanceFigures({ durationSeconds, distanceKm }, sport) : [];

  const shownCalories =
    caloriesMode === 'estimated' ? (estimate?.available ? String(estimate.kcal) : '') : caloriesText;

  const save = async () => {
    if (!sport) return;
    if (!date) return setError('Indiquez la date.');
    if (durationSeconds <= 0) return setError('Indiquez la durée de l’activité.');
    if (durationSeconds > 24 * 3600) return setError('La durée ne peut pas dépasser 24 heures.');
    if (distanceKm !== null && (distanceKm <= 0 || distanceKm > 1000)) return setError('La distance doit être comprise entre 0 et 1 000 km.');
    let calories: number | null = null;
    let mode: CaloriesMode | null = null;
    if (caloriesMode === 'manual') {
      const parsed = parseDecimal(caloriesText);
      if (parsed !== null) {
        if (parsed < 0 || parsed > 20000) return setError('Les calories doivent être comprises entre 0 et 20 000 kcal.');
        calories = Math.round(parsed);
        mode = 'manual';
      }
    } else if (estimate?.available) {
      calories = estimate.kcal;
      mode = 'estimated';
    }
    const id = await saveCardioActivity(activityId ?? null, {
      sportId: sport.id,
      name: name.trim() || null,
      date,
      startTime: /^\d{2}:\d{2}$/.test(startTime) ? startTime : null,
      durationSeconds,
      distanceKm,
      calories,
      caloriesMode: mode,
      notes,
    });
    // The form never stays behind in the history
    if (isEdit) goBack(`/cardio/activites/${id}`);
    else navigate(`/cardio/activites/${id}`, { replace: true });
  };

  if (isEdit && existing === undefined) return null;
  if (isEdit && existing === null) {
    return (
      <EmptyState icon={SearchX} title="Activité introuvable" description="Cette activité n’existe pas ou a été supprimée.">
        <Button onClick={() => navigate('/cardio/historique')}>Retour à l’historique</Button>
      </EmptyState>
    );
  }

  /* ---------- Step 1: sport ---------- */
  if (!sport) {
    return (
      <section aria-labelledby="sport-heading">
        <h2 id="sport-heading" className="mb-4 text-[34px] font-bold leading-[1.15] tracking-[-0.03em] md:mb-1 md:text-[20px] md:font-semibold md:tracking-[-0.02em]">
          Quel sport ?
        </h2>
        <p className="mb-5 hidden text-[14px] text-muted md:block">Choisissez l’activité à enregistrer.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CARDIO_SPORTS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSportId(id)}
              className="glass flex min-h-16 items-center gap-3 rounded-card p-2.5 text-left sm:flex-col sm:items-start sm:p-4 transition-[background-color,border-color,transform] duration-300 ease-apple hover:border-hairline-strong hover:bg-surface-raised active:scale-[0.98]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="min-w-0 text-[15px] font-medium leading-tight">{label}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  /* ---------- Step 2: form ---------- */
  const SportIcon = sport.icon;
  return (
    <div className="pb-6">
      {isEdit && <BackLink to={`/cardio/activites/${activityId}`} label="Activité" />}
      <form
        id="cardio-form"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="flex flex-col gap-5"
      >
        <div className="flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <SportIcon className="size-6" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em]">{isEdit ? 'Modifier l’activité' : sport.label}</h2>
            <p className="text-[13px] text-muted max-md:hidden">{isEdit ? sport.label : 'Saisie manuelle'}</p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => setSportId(null)}>
            <ArrowLeft className="size-3.5" aria-hidden />
            Changer<span className="max-md:hidden"> de sport</span>
          </Button>
        </div>

        <Card className="flex flex-col gap-4">
          <Field label="Nom de l’activité (facultatif)">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder={`Ex. ${sport.label} du matin`} maxLength={80} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <TextInput type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="[color-scheme:dark]" required />
            </Field>
            <Field label="Heure (facultatif)">
              <TextInput type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="[color-scheme:dark]" />
            </Field>
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <h3 className="text-[15px] font-semibold">Performance</h3>
          <Field label="Durée">
            <DurationFields value={duration} onChange={setDuration} />
          </Field>
          {sport.tracksDistance && (
            <Field label="Distance (facultatif)">
              <NumberInput value={distance} onChange={setDistance} suffix="km" placeholder="—" />
            </Field>
          )}
          {sport.metric && (
            <div className="grid grid-cols-2 gap-3" aria-live="polite">
              {(figures.length ? figures : [{ label: sport.metric.kind === 'speed' ? 'Vitesse moyenne' : 'Allure moyenne', value: '—' }]).map((f) => (
                <div key={f.label} className="rounded-2xl bg-surface-raised px-4 py-3">
                  <p className="text-[12px] text-muted">{f.label}</p>
                  <p className="text-[18px] font-semibold tabular-nums">{f.value}</p>
                </div>
              ))}
              <p className="col-span-2 text-[12px] text-subtle">Calculée automatiquement à partir de la distance et de la durée.</p>
            </div>
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-semibold">Calories dépensées</h3>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                caloriesMode === 'estimated' ? 'bg-accent-soft text-accent' : 'bg-white/[0.06] text-muted',
              )}
            >
              {caloriesMode === 'estimated' ? 'Estimation' : 'Saisie manuelle'}
            </span>
          </div>
          <NumberInput
            value={shownCalories}
            onChange={(v) => {
              setCaloriesMode('manual');
              setCaloriesText(v);
            }}
            suffix="kcal"
            placeholder={estimate?.available ? String(estimate.kcal) : '—'}
            aria-label="Calories dépensées"
          />
          {estimate?.available ? (
            <p className="flex items-start gap-2 text-[12px] text-muted">
              <Calculator className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                Estimation ≈ {formatNumber(estimate.kcal, 0)} kcal : MET {formatNumber(estimate.met, 1)} × {formatNumber(estimate.weightKg, 1)} kg
                {weight ? ` (poids du ${formatShortDate(parseISODate(weight.date))})` : ''} × {formatNumber(estimate.hours, 2)} h. Valeur
                approximative, ce n’est pas une mesure.
              </span>
            </p>
          ) : (
            estimate && (
              <p className="flex items-start gap-2 text-[12px] text-muted">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>Estimation indisponible. {estimate.reason}</span>
              </p>
            )
          )}
          {caloriesMode === 'manual' && estimate?.available && (
            <Button
              size="sm"
              variant="ghost"
              className="self-start"
              onClick={() => {
                setCaloriesMode('estimated');
                setCaloriesText('');
              }}
            >
              Revenir à l’estimation
            </Button>
          )}
        </Card>

        <Field label="Notes (facultatif)">
          <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Parcours, sensations, météo…" maxLength={500} />
        </Field>

        {error && (
          <p className="rounded-2xl bg-danger/10 px-4 py-3 text-[14px] text-danger" role="alert">
            {error}
          </p>
        )}

        <FormActions
          formId="cardio-form"
          submitLabel={isEdit ? 'Enregistrer les modifications' : 'Enregistrer l’activité'}
          onCancel={() => goBack(isEdit ? `/cardio/activites/${activityId}` : '/cardio')}
        />
      </form>
    </div>
  );
}

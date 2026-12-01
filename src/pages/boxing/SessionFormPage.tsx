import { FormActions } from '../../components/ui/ActionBar';
import { Chip } from '../../components/ui/Chip';
import { useGoBack } from '../../hooks/useGoBack';
import { SearchX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field, NumberInput, TextArea, TextInput } from '../../components/ui/Field';
import { LoadingState } from '../../components/ui/LoadingState';
import { BOXING_TYPES } from '../../data/boxingTypes';
import { useBoxingSession } from '../../hooks/data/useBoxingData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { saveBoxingSession } from '../../services/boxingService';
import type { BoxingIntensity, BoxingSessionType } from '../../types/boxing';
import { cn } from '../../utils/cn';
import { addDays, todayISO, toISODate } from '../../utils/date';
import { parseDecimal } from '../../utils/format';
import { IntensityPicker } from './components/BoxingParts';

const QUICK_DURATIONS = [30, 45, 60, 75, 90];

/** New session (`/boxe/nouvelle`) or edition (`/boxe/seances/:sessionId/modifier`). */
export function SessionFormPage() {
  const { sessionId } = useParams();
  const isEdit = Boolean(sessionId);
  const existing = useBoxingSession(sessionId);
  const navigate = useNavigate();
  const goBack = useGoBack();
  useDocumentTitle(isEdit ? 'Modifier une séance' : 'Nouvelle séance de boxe');

  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState<BoxingSessionType>('cardio-boxing');
  const [duration, setDuration] = useState('');
  const [intensity, setIntensity] = useState<BoxingIntensity>(3);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(!isEdit);

  useEffect(() => {
    if (!isEdit || loaded || !existing) return;
    setDate(existing.date);
    setType(existing.type);
    setDuration(String(existing.durationMinutes));
    setIntensity(existing.intensity);
    setComment(existing.comment);
    setLoaded(true);
  }, [isEdit, loaded, existing]);

  useEffect(() => setError(null), [date, type, duration, intensity]);

  const today = todayISO();
  const yesterday = toISODate(addDays(new Date(), -1));
  const minutes = parseDecimal(duration);

  const save = async () => {
    if (!date) return setError('Indiquez la date de la séance.');
    if (date > today) return setError('La séance doit déjà avoir eu lieu : choisissez une date passée ou aujourd’hui.');
    if (!minutes || minutes <= 0) return setError('Indiquez la durée de la séance en minutes.');
    setSaving(true);
    try {
      const id = await saveBoxingSession(sessionId ?? null, { date, type, durationMinutes: minutes, intensity, comment });
      // The form never stays behind in the history
      if (isEdit) goBack(`/boxe/seances/${id}`);
      else navigate(`/boxe/seances/${id}`, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'L’enregistrement a échoué.');
      setSaving(false);
    }
  };

  if (isEdit && existing === undefined) return <LoadingState />;
  if (isEdit && existing === null) {
    return (
      <EmptyState icon={SearchX} title="Séance introuvable" description="Cette séance n’existe pas ou a été supprimée.">
        <Button onClick={() => navigate('/boxe/historique')}>Retour à l’historique</Button>
      </EmptyState>
    );
  }

  return (
    <div className="pb-6">
      <BackLink to={isEdit ? `/boxe/seances/${sessionId}` : '/boxe'} label={isEdit ? 'Séance' : 'Boxe'} />
      <h1 className="mb-4 md:mb-6 text-[34px] font-bold leading-[1.15] tracking-[-0.03em] md:text-[36px] md:font-semibold md:tracking-[-0.025em]">{isEdit ? 'Modifier la séance' : 'Nouvelle séance'}</h1>

      <form
        id="boxing-form"
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <Card className="flex flex-col gap-3">
          <span className="text-[13px] font-medium text-muted">Type d’activité</span>
          <div role="radiogroup" aria-label="Type d’activité" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {BOXING_TYPES.map(({ id, label, icon: Icon }) => {
              const active = id === type;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setType(id)}
                  className={cn(
                    'flex min-h-14 items-center gap-2.5 rounded-2xl border px-3 py-2 text-left text-[14px] desk:text-[13px] font-medium transition-[background-color,border-color,color,transform] duration-200 ease-apple active:scale-[0.97] lg:flex-col lg:items-start',
                    active ? 'border-accent/50 bg-accent-soft text-fg' : 'border-hairline bg-surface text-muted hover:text-fg',
                  )}
                >
                  <Icon className={cn('size-5 shrink-0', active && 'text-accent')} strokeWidth={1.75} aria-hidden />
                  <span className="leading-snug">{label}</span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Field label="Date">
              <TextInput type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} className="[color-scheme:dark]" required />
            </Field>
            <div className="flex gap-2">
              {[
                { label: 'Aujourd’hui', value: today },
                { label: 'Hier', value: yesterday },
              ].map((d) => (
                <Chip key={d.value} active={date === d.value} onClick={() => setDate(d.value)} className="max-md:flex-1">
                  {d.label}
                </Chip>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Field label="Durée totale">
              <NumberInput value={duration} onChange={setDuration} suffix="min" placeholder="60" aria-label="Durée en minutes" />
            </Field>
            <div className="flex gap-2 md:flex-wrap">
              {QUICK_DURATIONS.map((m) => (
                <Chip key={m} active={minutes === m} onClick={() => setDuration(String(m))} aria-label={`${m} min`} className="max-md:min-w-0 max-md:flex-1 max-md:px-0">
                  {m}<span className="max-md:hidden"> min</span>
                </Chip>
              ))}
            </div>
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <span className="text-[13px] font-medium text-muted">Intensité ressentie</span>
          <IntensityPicker value={intensity} onChange={setIntensity} />
        </Card>

        <Field label="Commentaire (facultatif)">
          <TextArea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Ressenti, contenu de la séance, lieu…" maxLength={1000} />
        </Field>

        {error && (
          <p className="rounded-2xl bg-danger/10 px-4 py-3 text-[14px] text-danger" role="alert">
            {error}
          </p>
        )}

        <FormActions
          formId="boxing-form"
          submitLabel={saving ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Enregistrer la séance'}
          onCancel={() => goBack(isEdit ? `/boxe/seances/${sessionId}` : '/boxe')}
          disabled={saving}
        />
      </form>
    </div>
  );
}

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
      navigate(`/boxe/seances/${id}`, { replace: isEdit });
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
      <h1 className="mb-6 text-[30px] font-semibold tracking-[-0.025em] sm:text-[36px]">{isEdit ? 'Modifier la séance' : 'Nouvelle séance'}</h1>

      <form
        className="flex flex-col gap-5"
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
                    'flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left text-[13px] font-medium transition-[background-color,border-color,color,transform] duration-200 ease-apple active:scale-[0.97] lg:flex-col lg:items-start',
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
            <div className="flex gap-1.5">
              {[
                { label: 'Aujourd’hui', value: today },
                { label: 'Hier', value: yesterday },
              ].map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setDate(d.value)}
                  className={cn(
                    'h-7 rounded-full px-3 text-[12px] font-medium transition-colors',
                    date === d.value ? 'bg-fg text-canvas' : 'bg-white/[0.06] text-muted hover:text-fg',
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Field label="Durée totale">
              <NumberInput value={duration} onChange={setDuration} suffix="min" placeholder="60" aria-label="Durée en minutes" />
            </Field>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_DURATIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDuration(String(m))}
                  className={cn(
                    'h-7 rounded-full px-3 text-[12px] font-medium transition-colors',
                    minutes === m ? 'bg-fg text-canvas' : 'bg-white/[0.06] text-muted hover:text-fg',
                  )}
                >
                  {m} min
                </button>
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

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => navigate(isEdit ? `/boxe/seances/${sessionId}` : '/boxe')}>
            Annuler
          </Button>
          <Button type="submit" variant="accent" disabled={saving}>
            {saving ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Enregistrer la séance'}
          </Button>
        </div>
      </form>
    </div>
  );
}

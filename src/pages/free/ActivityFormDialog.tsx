import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field, NumberInput, TextArea, TextInput } from '../../components/ui/Field';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { ACTIVITY_TYPES, getActivityType, INTENSITY_LABELS } from '../../data/activityTypes';
import { createFreeActivity, updateFreeActivity } from '../../services/activityService';
import type { ActivityIntensity, FreeActivity } from '../../types/activity';
import { cn } from '../../utils/cn';
import { todayISO } from '../../utils/date';
import { parseDecimal } from '../../utils/format';

interface ActivityFormDialogProps {
  open: boolean;
  onClose: () => void;
  activity?: FreeActivity;
}

const toText = (v: number | null) => (v == null ? '' : String(v).replace('.', ','));
type IntensityChoice = ActivityIntensity | 'none';

export function ActivityFormDialog({ open, onClose, activity }: ActivityFormDialogProps) {
  const [typeId, setTypeId] = useState('football');
  const [customName, setCustomName] = useState('');
  const [date, setDate] = useState(todayISO());
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [intensity, setIntensity] = useState<IntensityChoice>('none');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setTypeId(activity?.typeId ?? 'football');
    setCustomName(activity?.customName ?? '');
    setDate(activity?.date ?? todayISO());
    setDuration(toText(activity?.durationMinutes ?? null));
    setDistance(toText(activity?.distanceKm ?? null));
    setIntensity(activity?.intensity ?? 'none');
    setNotes(activity?.notes ?? '');
  }, [open, activity]);

  const type = getActivityType(typeId);
  const isOther = typeId === 'other';
  const canSave = !isOther || customName.trim().length > 0;

  const save = async () => {
    if (!canSave) return;
    const input = {
      typeId,
      customName: isOther ? customName.trim() : null,
      date,
      durationMinutes: parseDecimal(duration),
      distanceKm: type.tracksDistance ? parseDecimal(distance) : null,
      intensity: intensity === 'none' ? null : intensity,
      notes: notes.trim(),
    };
    if (activity) await updateFreeActivity(activity.id, input);
    else await createFreeActivity(input);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={activity ? 'Modifier l’activité' : 'Nouvelle activité'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={save} disabled={!canSave}>
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <p className="mb-2 text-[13px] font-medium text-muted">Activité</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {ACTIVITY_TYPES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTypeId(id)}
                aria-pressed={typeId === id}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-[12px] font-medium transition-colors',
                  typeId === id ? 'border-accent/40 bg-accent-soft text-fg' : 'border-hairline bg-surface-raised text-muted hover:text-fg',
                )}
              >
                <Icon className={cn('size-5', typeId === id && 'text-accent')} strokeWidth={1.75} aria-hidden />
                <span className="text-center leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {isOther && (
          <Field label="Nom de l’activité">
            <TextInput value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Ex. Danse" maxLength={60} />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <TextInput type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="[color-scheme:dark]" />
          </Field>
          <Field label="Durée">
            <NumberInput value={duration} onChange={setDuration} suffix="min" placeholder="—" />
          </Field>
          {type.tracksDistance && (
            <Field label="Distance">
              <NumberInput value={distance} onChange={setDistance} suffix="km" placeholder="—" />
            </Field>
          )}
        </div>

        <div>
          <p className="mb-2 text-[13px] font-medium text-muted">Intensité</p>
          <SegmentedControl<IntensityChoice>
            label="Intensité"
            value={intensity}
            onChange={setIntensity}
            options={[
              { value: 'none', label: 'Non précisée' },
              ...(Object.keys(INTENSITY_LABELS) as ActivityIntensity[]).map((k) => ({ value: k, label: INTENSITY_LABELS[k] })),
            ]}
          />
        </div>

        <Field label="Notes">
          <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Score, lieu, sensations…" />
        </Field>
      </div>
    </Dialog>
  );
}

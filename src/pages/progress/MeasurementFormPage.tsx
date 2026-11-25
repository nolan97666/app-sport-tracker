import { ImagePlus, SearchX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field, NumberInput, TextInput } from '../../components/ui/Field';
import { MEASUREMENT_FIELDS } from '../../data/bodyMetrics';
import { useEntryPhotos, useMeasurement } from '../../hooks/data/useBodyData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { saveMeasurement } from '../../services/measurementService';
import type { MeasurementKey } from '../../types/measurement';
import { todayISO } from '../../utils/date';
import { parseDecimal } from '../../utils/format';
import { createId } from '../../utils/id';
import { compressImage } from '../../utils/image';
import { PhotoPrivacyToggle, PrivatePhoto } from './components/PrivatePhoto';

type TextValues = Record<MeasurementKey, string>;
const emptyValues = () => Object.fromEntries(MEASUREMENT_FIELDS.map((f) => [f.key, ''])) as TextValues;
const toText = (v: number | null | undefined) => (v == null ? '' : String(v).replace('.', ','));

/** Create (/progression/nouvelle) or edit (/progression/entrees/:entryId) a measurement entry. */
export function MeasurementFormPage() {
  const { entryId } = useParams();
  const isEdit = Boolean(entryId);
  const entry = useMeasurement(entryId);
  const storedPhotos = useEntryPhotos(entryId);
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);

  const [loaded, setLoaded] = useState(!isEdit);
  const [date, setDate] = useState(todayISO());
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [values, setValues] = useState<TextValues>(emptyValues);
  const [newPhotos, setNewPhotos] = useState<{ id: string; blob: Blob }[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useDocumentTitle(isEdit ? 'Modifier une entrée' : 'Nouvelle entrée');

  useEffect(() => {
    if (!isEdit || loaded || !entry) return;
    setDate(entry.date);
    setWeight(toText(entry.weightKg));
    setBodyFat(toText(entry.bodyFatPercent));
    setValues({ ...emptyValues(), ...Object.fromEntries(Object.entries(entry.measurements).map(([k, v]) => [k, toText(v)])) });
    setLoaded(true);
  }, [isEdit, loaded, entry]);

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const blobs = await Promise.all([...files].filter((f) => f.type.startsWith('image/')).map((f) => compressImage(f)));
    setNewPhotos((list) => [...list, ...blobs.map((blob) => ({ id: createId(), blob }))]);
  };

  const keptPhotos = (storedPhotos ?? []).filter((p) => !removedIds.includes(p.id));

  const save = async () => {
    const measurements: Partial<Record<MeasurementKey, number>> = {};
    for (const field of MEASUREMENT_FIELDS) {
      const value = parseDecimal(values[field.key]);
      if (value !== null) measurements[field.key] = value;
    }
    const weightKg = parseDecimal(weight);
    const bodyFatPercent = parseDecimal(bodyFat);
    const hasData =
      weightKg !== null || bodyFatPercent !== null || Object.keys(measurements).length > 0 || keptPhotos.length + newPhotos.length > 0;
    if (!hasData) {
      setError('Renseignez au moins une mesure ou ajoutez une photo.');
      return;
    }
    if (bodyFatPercent !== null && bodyFatPercent > 100) {
      setError('Le pourcentage de masse grasse doit être compris entre 0 et 100.');
      return;
    }
    setIsSaving(true);
    try {
      await saveMeasurement(entryId ?? null, { date, weightKg, bodyFatPercent, measurements }, newPhotos.map((p) => p.blob), removedIds);
      navigate('/progression/historique');
    } catch {
      setError('L’enregistrement a échoué. Vérifiez l’espace disponible sur l’appareil.');
      setIsSaving(false);
    }
  };

  if (isEdit && entry === undefined) return null;
  if (isEdit && entry === null) {
    return (
      <EmptyState icon={SearchX} title="Entrée introuvable" description="Cette entrée n’existe pas ou a été supprimée.">
        <Button onClick={() => navigate('/progression/historique')}>Retour à l’historique</Button>
      </EmptyState>
    );
  }

  return (
    <div className="pb-10">
      <BackLink to={isEdit ? '/progression/historique' : '/progression'} label="Progression" />
      <h1 className="mb-8 text-[32px] font-semibold tracking-[-0.025em] sm:text-[40px]">
        {isEdit ? 'Modifier l’entrée' : 'Nouvelle entrée'}
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="flex flex-col gap-6"
      >
        <Card>
          <h2 className="mb-4 text-[17px] font-semibold">Informations générales</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Date">
              <TextInput type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="[color-scheme:dark]" required />
            </Field>
            <Field label="Poids">
              <NumberInput value={weight} onChange={setWeight} suffix="kg" placeholder="—" />
            </Field>
            <Field label="Masse grasse" hint="Facultatif">
              <NumberInput value={bodyFat} onChange={setBodyFat} suffix="%" placeholder="—" />
            </Field>
          </div>
        </Card>

        <Card>
          <h2 className="text-[17px] font-semibold">Mensurations</h2>
          <p className="mb-4 text-[13px] text-subtle">En centimètres. Tous les champs sont facultatifs.</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {MEASUREMENT_FIELDS.map((field) => (
              <Field key={field.key} label={field.label}>
                <NumberInput
                  value={values[field.key]}
                  onChange={(v) => setValues((current) => ({ ...current, [field.key]: v }))}
                  suffix="cm"
                  placeholder="—"
                />
              </Field>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold">Photos</h2>
              <p className="text-[13px] text-subtle">Conservées uniquement sur cet appareil.</p>
            </div>
            <PhotoPrivacyToggle />
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {keptPhotos.map((photo) => (
              <PhotoSlot key={photo.id} blob={photo.blob} onRemove={() => setRemovedIds((ids) => [...ids, photo.id])} />
            ))}
            {newPhotos.map((photo) => (
              <PhotoSlot key={photo.id} blob={photo.blob} onRemove={() => setNewPhotos((list) => list.filter((p) => p.id !== photo.id))} />
            ))}
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-hairline-strong text-[13px] text-muted transition-colors hover:bg-white/[0.03] hover:text-fg"
            >
              <ImagePlus className="size-5" aria-hidden />
              Ajouter
            </button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </Card>

        {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-300" role="alert">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            Annuler
          </Button>
          <Button type="submit" variant="accent" disabled={isSaving}>
            {isSaving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </div>
      </form>
    </div>
  );
}

function PhotoSlot({ blob, onRemove }: { blob: Blob; onRemove: () => void }) {
  return (
    <div className="relative">
      <PrivatePhoto blob={blob} alt="Photo de progression" className="aspect-[3/4] w-full" />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Retirer la photo"
        className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

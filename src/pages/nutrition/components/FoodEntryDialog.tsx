import { History, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/Dialog';
import { Field, NumberInput, TextInput } from '../../../components/ui/Field';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { MEALS } from '../../../data/meals';
import { computeIntake } from '../../../domain/nutrition';
import { useRecentFoods } from '../../../hooks/data/useNutritionData';
import { deleteFoodEntry, saveFoodEntry, type RecentFood } from '../../../services/nutritionService';
import type { MacroKey, MealType, NutritionEntry } from '../../../types/nutrition';
import { cn } from '../../../utils/cn';
import { formatNumber, parseDecimal } from '../../../utils/format';

interface FoodEntryDialogProps {
  open: boolean;
  onClose: () => void;
  date: string;
  meal: MealType;
  /** Entry to edit; adds a new food when absent. */
  entry?: NutritionEntry;
}

type Per100Text = Record<MacroKey, string>;
const EMPTY_PER100: Per100Text = { calories: '', protein: '', carbs: '', fat: '' };
const toText = (v: number) => String(v).replace('.', ',');
const normalize = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const QUICK_GRAMS = [50, 100, 150, 200, 250];
const MEAL_OPTIONS = MEALS.map((m) => ({ value: m.id, label: m.id === 'snack' ? 'Collation' : m.label }));

/** Add or edit a food: name, quantity in grams and values per 100 g (from the label). */
export function FoodEntryDialog({ open, onClose, date, meal: initialMeal, entry }: FoodEntryDialogProps) {
  const recents = useRecentFoods();
  const [label, setLabel] = useState('');
  const [grams, setGrams] = useState('');
  const [per100, setPer100] = useState<Per100Text>(EMPTY_PER100);
  const [meal, setMeal] = useState<MealType>(initialMeal);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLabel(entry?.label ?? '');
    setGrams(entry ? toText(entry.grams) : '');
    setPer100(
      entry
        ? {
            calories: toText(entry.per100g.calories),
            protein: toText(entry.per100g.protein),
            carbs: toText(entry.per100g.carbs),
            fat: toText(entry.per100g.fat),
          }
        : EMPTY_PER100,
    );
    setMeal(entry?.meal ?? initialMeal);
    setError(null);
  }, [open, entry, initialMeal]);

  // Hide a validation message as soon as the form is edited
  useEffect(() => setError(null), [label, grams, per100, meal]);

  const parsed = {
    grams: parseDecimal(grams),
    per100: {
      calories: parseDecimal(per100.calories),
      protein: parseDecimal(per100.protein) ?? 0,
      carbs: parseDecimal(per100.carbs) ?? 0,
      fat: parseDecimal(per100.fat) ?? 0,
    },
  };
  const intake =
    parsed.grams && parsed.per100.calories !== null
      ? computeIntake({ ...parsed.per100, calories: parsed.per100.calories }, parsed.grams)
      : null;

  // Suggestions from foods already entered (matching the typed name)
  const suggestions = useMemo(() => {
    if (entry || !recents) return [];
    const q = normalize(label);
    return recents.filter((f) => !q || normalize(f.label).includes(q)).filter((f) => normalize(f.label) !== q).slice(0, 6);
  }, [recents, label, entry]);

  const pick = (food: RecentFood) => {
    setLabel(food.label);
    setGrams(toText(food.grams));
    setPer100({
      calories: toText(food.per100g.calories),
      protein: toText(food.per100g.protein),
      carbs: toText(food.per100g.carbs),
      fat: toText(food.per100g.fat),
    });
  };

  const save = async () => {
    if (!label.trim()) return setError('Indiquez le nom de l’aliment.');
    if (!parsed.grams || parsed.grams <= 0) return setError('Indiquez la quantité en grammes.');
    if (parsed.per100.calories === null) return setError('Indiquez les calories pour 100 g.');
    const { protein, carbs, fat } = parsed.per100;
    if (protein + carbs + fat > 100) return setError('Protéines + glucides + lipides ne peuvent pas dépasser 100 g pour 100 g.');
    await saveFoodEntry(entry?.id ?? null, {
      date,
      meal,
      label,
      grams: parsed.grams,
      per100g: { ...parsed.per100, calories: parsed.per100.calories },
    });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={entry ? 'Modifier l’aliment' : 'Ajouter un aliment'}
      footer={
        <>
          {entry && (
            <Button
              variant="ghost"
              className="mr-auto hover:text-red-400"
              onClick={async () => {
                await deleteFoodEntry(entry.id);
                onClose();
              }}
            >
              <Trash2 className="size-4" aria-hidden />
              Supprimer
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={save}>
            {entry ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <SegmentedControl<MealType> label="Repas" options={MEAL_OPTIONS} value={meal} onChange={setMeal} className="self-start" />

        <div>
          <Field label="Aliment">
            <TextInput value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ex. Flocons d’avoine" maxLength={80} autoFocus={!entry} />
          </Field>
          {suggestions.length > 0 && (
            <div className="mt-2">
              <p className="mb-1.5 flex items-center gap-1.5 text-[12px] text-subtle">
                <History className="size-3.5" aria-hidden />
                Déjà saisis
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((food) => (
                  <button
                    key={food.label}
                    type="button"
                    onClick={() => pick(food)}
                    className="h-8 rounded-full bg-white/[0.06] px-3 text-[13px] text-muted transition-colors hover:text-fg"
                  >
                    {food.label} <span className="text-subtle">· {formatNumber(food.per100g.calories, 0)} kcal/100 g</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <Field label="Quantité">
            <NumberInput value={grams} onChange={setGrams} suffix="g" placeholder="100" />
          </Field>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_GRAMS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrams(String(g))}
                className={cn(
                  'h-7 rounded-full px-3 text-[12px] font-medium transition-colors',
                  parsed.grams === g ? 'bg-fg text-canvas' : 'bg-white/[0.06] text-muted hover:text-fg',
                )}
              >
                {g} g
              </button>
            ))}
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-[13px] font-medium text-muted">Valeurs nutritionnelles pour 100 g</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Calories">
              <NumberInput value={per100.calories} onChange={(v) => setPer100((p) => ({ ...p, calories: v }))} suffix="kcal" placeholder="—" />
            </Field>
            <Field label="Protéines">
              <NumberInput value={per100.protein} onChange={(v) => setPer100((p) => ({ ...p, protein: v }))} suffix="g" placeholder="0" />
            </Field>
            <Field label="Glucides">
              <NumberInput value={per100.carbs} onChange={(v) => setPer100((p) => ({ ...p, carbs: v }))} suffix="g" placeholder="0" />
            </Field>
            <Field label="Lipides">
              <NumberInput value={per100.fat} onChange={(v) => setPer100((p) => ({ ...p, fat: v }))} suffix="g" placeholder="0" />
            </Field>
          </div>
        </fieldset>

        <div className="rounded-2xl bg-white/[0.04] px-4 py-3.5" aria-live="polite">
          <p className="mb-2 text-[12px] text-subtle">
            Apport pour {parsed.grams ? `${formatNumber(parsed.grams, 0)} g` : 'la quantité saisie'}
          </p>
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'kcal', value: intake?.calories },
              { label: 'Prot.', value: intake?.protein },
              { label: 'Gluc.', value: intake?.carbs },
              { label: 'Lip.', value: intake?.fat },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[18px] font-semibold tabular-nums">{item.value !== undefined ? formatNumber(item.value, item.label === 'kcal' ? 0 : 1) : '—'}</p>
                <p className="text-[11px] text-subtle">{item.label === 'kcal' ? 'kcal' : `${item.label} (g)`}</p>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-300" role="alert">
            {error}
          </p>
        )}
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

import { Check, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MacroProgressBar } from '../../components/nutrition/MacroProgressBar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Field, NumberInput } from '../../components/ui/Field';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { MACRO_LABELS } from '../../data/meals';
import { caloriesFromMacros } from '../../domain/nutrition';
import { useNutritionDay } from '../../hooks/data/useNutritionData';
import { NutritionConfirmDialog } from '../../components/nutrition/NutritionDialog';
import { deleteNutritionGoals, saveNutritionGoals } from '../../services/nutritionService';
import type { MacroKey, NutritionTotals } from '../../types/nutrition';
import { formatLongDate, isSameDay, parseISODate } from '../../utils/date';
import { formatNumber, parseDecimal } from '../../utils/format';
import { useNutritionContext } from './NutritionLayout';

/** Suggested starting point when no goal has been saved yet. */
const DEFAULT_GOALS: NutritionTotals = { calories: 2200, protein: 140, carbs: 250, fat: 70 };

const FIELDS: ReadonlyArray<{ key: MacroKey; unit: string; max: number }> = [
  { key: 'calories', unit: 'kcal', max: 10000 },
  { key: 'protein', unit: 'g', max: 1000 },
  { key: 'carbs', unit: 'g', max: 1500 },
  { key: 'fat', unit: 'g', max: 1000 },
];

const toText = (v: number) => String(v).replace('.', ',');

/** Edit the daily targets and see today's progress against them. */
export function GoalsPage() {
  const { date } = useNutritionContext();
  const day = useNutritionDay(date);
  const [values, setValues] = useState<Record<MacroKey, string> | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Fill the form once the stored goals are known
  useEffect(() => {
    if (!day || values) return;
    const source = day.goals ?? DEFAULT_GOALS;
    setValues({ calories: toText(source.calories), protein: toText(source.protein), carbs: toText(source.carbs), fat: toText(source.fat) });
  }, [day, values]);

  if (!day || !values) return null;

  const parsed = Object.fromEntries(FIELDS.map((f) => [f.key, parseDecimal(values[f.key])])) as Record<MacroKey, number | null>;
  const errors = FIELDS.filter((f) => {
    const v = parsed[f.key];
    return v === null || v < 0 || v > f.max || (f.key === 'calories' && v === 0);
  }).map((f) => f.key);
  const valid = errors.length === 0;
  const macroKcal = caloriesFromMacros({ protein: parsed.protein ?? 0, carbs: parsed.carbs ?? 0, fat: parsed.fat ?? 0 });
  const share = (grams: number | null, kcalPerGram: number) =>
    parsed.calories && grams !== null ? Math.round(((grams * kcalPerGram) / parsed.calories) * 100) : null;

  const save = async () => {
    if (!valid) return;
    await saveNutritionGoals({ calories: parsed.calories!, protein: parsed.protein!, carbs: parsed.carbs!, fat: parsed.fat! });
    setSaved(true);
  };

  const { summary } = day;
  const dayLabel = isSameDay(parseISODate(date), new Date()) ? 'Aujourd’hui' : formatLongDate(parseISODate(date));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <Card>
        <h2 className="text-[19px] font-semibold tracking-[-0.015em]">Objectifs quotidiens</h2>
        <p className="mt-1 text-[13px] text-muted">
          {day.goals ? 'Adaptez vos objectifs à vos besoins.' : 'Aucun objectif enregistré : voici une base à ajuster.'}
        </p>
        <form
          className="mt-5 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            {FIELDS.map((f) => (
              <Field
                key={f.key}
                label={f.key === 'calories' ? 'Calories' : MACRO_LABELS[f.key].label}
                hint={
                  f.key === 'protein'
                    ? `${share(parsed.protein, 4) ?? '—'} % des calories`
                    : f.key === 'carbs'
                      ? `${share(parsed.carbs, 4) ?? '—'} % des calories`
                      : f.key === 'fat'
                        ? `${share(parsed.fat, 9) ?? '—'} % des calories`
                        : undefined
                }
              >
                <NumberInput
                  value={values[f.key]}
                  onChange={(v) => {
                    setValues((s) => (s ? { ...s, [f.key]: v } : s));
                    setSaved(false);
                  }}
                  suffix={f.unit}
                  aria-invalid={errors.includes(f.key)}
                  className={errors.includes(f.key) ? 'border-danger' : undefined}
                />
              </Field>
            ))}
          </div>
          <p className="rounded-2xl bg-surface-raised px-4 py-3 text-[13px] text-muted">
            Vos macronutriments représentent <strong className="text-fg tabular-nums">{formatNumber(macroKcal, 0)} kcal</strong>
            {parsed.calories ? ` sur ${formatNumber(parsed.calories, 0)} kcal` : ''} (protéines et glucides : 4 kcal/g, lipides : 9 kcal/g).
            {parsed.calories && Math.abs(macroKcal - parsed.calories) > parsed.calories * 0.1 && (
              <span className="mt-1 block text-warning">Écart de plus de 10 % avec l’objectif calorique.</span>
            )}
          </p>
          {!valid && <p className="text-[13px] text-danger">Vérifiez les valeurs saisies (nombres positifs, calories supérieures à 0).</p>}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {day.goals && (
              <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="mr-auto hover:text-danger">
                <Trash2 className="size-3.5" aria-hidden />
                Supprimer les objectifs
              </Button>
            )}
            {day.goals && (
              <Button
                variant="ghost"
                onClick={() => {
                  setValues(null);
                  setSaved(false);
                }}
              >
                <RotateCcw className="size-3.5" aria-hidden />
                Rétablir
              </Button>
            )}
            <Button type="submit" variant="accent" disabled={!valid}>
              {saved ? <Check className="size-4" aria-hidden /> : null}
              {saved ? 'Enregistré' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="text-[19px] font-semibold tracking-[-0.015em]">Progression · {dayLabel}</h2>
        <p className="mt-1 text-[13px] text-muted">Calculée à partir de votre journal alimentaire.</p>
        {summary.goals ? (
          <>
            <div className="mt-6 flex items-center gap-5">
              <ProgressRing ratio={summary.progress.calories.ratio} size={112} stroke={10} label={`${Math.round(summary.progress.calories.ratio * 100)} % de l’objectif calorique`}>
                <span className="text-[20px] font-semibold tabular-nums">{Math.round(summary.progress.calories.ratio * 100)} %</span>
              </ProgressRing>
              <div>
                <p className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums">
                  {formatNumber(summary.totals.calories, 0)}
                  <span className="text-[15px] font-normal text-subtle"> / {formatNumber(summary.goals.calories, 0)} kcal</span>
                </p>
                <p className="text-[13px] text-muted">
                  {summary.remaining !== null && summary.remaining >= 0
                    ? `${formatNumber(summary.remaining, 0)} kcal restantes`
                    : `${formatNumber(Math.abs(summary.remaining ?? 0), 0)} kcal au-delà de l’objectif`}
                  {summary.burned > 0 && ` · ${formatNumber(summary.burned, 0)} kcal dépensées (information, non ajoutées à l’objectif)`}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-5 border-t border-hairline pt-5">
              {(['protein', 'carbs', 'fat'] as const).map((key) => (
                <MacroProgressBar key={key} label={MACRO_LABELS[key].label} unit="g" progress={summary.progress[key]} />
              ))}
            </div>
          </>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-hairline-strong px-4 py-8 text-center text-[14px] text-muted">
            Enregistrez vos objectifs pour voir votre progression.
          </p>
        )}
      </Card>
      <NutritionConfirmDialog
        open={confirmDelete}
        title="Supprimer vos objectifs ?"
        message="Vos objectifs quotidiens seront supprimés. Votre journal alimentaire est conservé ; les jauges indiqueront « objectif non défini »."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteNutritionGoals();
          setValues(null);
          setConfirmDelete(false);
        }}
      />
    </div>
  );
}

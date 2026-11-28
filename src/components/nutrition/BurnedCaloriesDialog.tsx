import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronRight, Flame } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBurnedBreakdown, saveBurnedCalories } from '../../services/nutritionService';
import { formatNumber, parseDecimal } from '../../utils/format';
import { Button } from '../ui/Button';
import { Field, NumberInput } from '../ui/Field';
import { NutritionDialog } from './NutritionDialog';

interface BurnedCaloriesDialogProps {
  open: boolean;
  onClose: () => void;
  date: string;
}

/**
 * Calories burned on a day: Cardio activities (estimates) + optional extra entered by hand.
 * Information only — it does not change the calorie goal or the remaining calories.
 */
export function BurnedCaloriesDialog({ open, onClose, date }: BurnedCaloriesDialogProps) {
  const breakdown = useLiveQuery(() => getBurnedBreakdown(date), [date]);
  const [value, setValue] = useState('');

  useEffect(() => {
    if (open && breakdown) setValue(breakdown.manual ? String(breakdown.manual) : '');
    // Only when the dialog opens (and once data is loaded): never overwrite what the user is typing
  }, [open, breakdown === undefined]);

  const parsed = parseDecimal(value);
  const valid = value.trim() === '' || (parsed !== null && parsed >= 0 && parsed <= 10000);

  const save = async () => {
    if (!valid) return;
    await saveBurnedCalories(date, Math.round(parsed ?? 0));
    onClose();
  };

  return (
    <NutritionDialog
      open={open}
      onClose={onClose}
      title="Calories dépensées"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={save} disabled={!valid}>
            Enregistrer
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
        <p className="rounded-2xl bg-surface-raised px-4 py-3 text-[13px] leading-relaxed text-muted">
          Estimations, à titre d’information : elles ne sont <strong className="text-fg">pas déduites</strong> de votre
          objectif calorique. Calories restantes = objectif − calories consommées.
        </p>

        <section>
          <div className="mb-2 flex items-baseline justify-between">
            <h3 className="text-[14px] font-semibold">Activités Cardio du jour</h3>
            <p className="text-[14px] font-semibold tabular-nums">{formatNumber(breakdown?.cardio ?? 0, 0)} kcal</p>
          </div>
          {breakdown && breakdown.activities.length > 0 ? (
            <ul className="overflow-hidden rounded-2xl border border-hairline">
              {breakdown.activities.map((a) => (
                <li key={a.id} className="border-b border-hairline last:border-b-0">
                  <Link to={`/cardio/activites/${a.id}`} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/[0.04]">
                    <Flame className="size-4 shrink-0 text-accent" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-[14px]">{a.title}</span>
                    <span className="shrink-0 text-[13px] tabular-nums text-muted">
                      {a.calories !== null ? `≈ ${formatNumber(a.calories, 0)} kcal` : 'non estimées'}
                    </span>
                    <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-muted">
              Aucune activité Cardio ce jour-là.{' '}
              <Link to="/cardio/enregistrer" className="font-semibold text-accent hover:underline">
                Enregistrer une activité
              </Link>
            </p>
          )}
        </section>

        <Field label="Autre dépense (facultatif)" hint="Pour une dépense non enregistrée dans Cardio. Laissez vide pour retirer la valeur.">
          <NumberInput value={value} onChange={setValue} suffix="kcal" placeholder="0" />
        </Field>
        <button type="submit" hidden />
      </form>
    </NutritionDialog>
  );
}

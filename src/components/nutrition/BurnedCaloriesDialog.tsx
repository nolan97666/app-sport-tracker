import { useEffect, useState } from 'react';
import { saveBurnedCalories } from '../../services/nutritionService';
import { parseDecimal } from '../../utils/format';
import { Button } from '../ui/Button';
import { Field, NumberInput } from '../ui/Field';
import { NutritionDialog } from './NutritionDialog';

interface BurnedCaloriesDialogProps {
  open: boolean;
  onClose: () => void;
  date: string;
  burned: number;
}

/** Calories burned on a day, added to the calorie budget. */
export function BurnedCaloriesDialog({ open, onClose, date, burned }: BurnedCaloriesDialogProps) {
  const [value, setValue] = useState('');

  useEffect(() => {
    if (open) setValue(burned ? String(burned) : '');
  }, [open, burned]);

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
      title="Calories brûlées"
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
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <Field label="Dépense liée à l’activité" hint="Ajoutée à votre objectif du jour. Laissez vide pour retirer la valeur.">
          <NumberInput value={value} onChange={setValue} suffix="kcal" placeholder="0" autoFocus />
        </Field>
        <button type="submit" hidden />
      </form>
    </NutritionDialog>
  );
}

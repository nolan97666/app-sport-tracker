import type { ComponentProps } from 'react';
import { useNutritionTheme } from '../../hooks/useNutritionTheme';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Dialog } from '../ui/Dialog';

/** Shared Dialog rendered with the Nutrition theme, light or dark (dialogs are portaled out of the page). */
export function NutritionDialog(props: Omit<ComponentProps<typeof Dialog>, 'className'>) {
  const { themeClass } = useNutritionTheme();
  return <Dialog {...props} className={themeClass} />;
}

/** Confirmation dialog with the Nutrition theme. */
export function NutritionConfirmDialog(props: Omit<ComponentProps<typeof ConfirmDialog>, 'className'>) {
  const { themeClass } = useNutritionTheme();
  return <ConfirmDialog {...props} className={themeClass} />;
}

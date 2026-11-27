import type { ComponentProps } from 'react';
import { Dialog } from '../ui/Dialog';

/** Shared Dialog rendered with the light Nutrition theme (dialogs are portaled out of the page). */
export function NutritionDialog(props: Omit<ComponentProps<typeof Dialog>, 'className'>) {
  return <Dialog {...props} className="nutrition-theme" />;
}

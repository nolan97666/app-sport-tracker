import { useLiveQuery } from 'dexie-react-hooks';
import { listCustomFoods, searchFoods, type FoodSearchOptions } from '../../services/foodCatalogService';
import type { Food } from '../../types/food';

/**
 * Live results of the catalog search (demo list + personal foods).
 * Re-runs automatically when a personal food is created, edited or deleted.
 * `null` while the first search runs.
 */
export function useFoodSearch(options: FoodSearchOptions): Food[] | null {
  const { query, category, highProtein, lowCalorie, personalOnly } = options;
  return (
    useLiveQuery(
      () => searchFoods({ query, category, highProtein, lowCalorie, personalOnly }),
      [query, category, highProtein, lowCalorie, personalOnly],
    ) ?? null
  );
}

/** The user's personal foods, sorted by name. */
export function useCustomFoods() {
  return useLiveQuery(listCustomFoods, []);
}

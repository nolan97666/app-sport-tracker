import { useEffect, useState } from 'react';
import { searchFoods, type FoodSearchOptions } from '../../services/foodCatalogService';
import type { Food } from '../../types/food';

/** Live results of the catalog search. `null` while the first search runs. */
export function useFoodSearch(options: FoodSearchOptions): Food[] | null {
  const [results, setResults] = useState<Food[] | null>(null);
  const { query, category, highProtein, lowCalorie } = options;

  useEffect(() => {
    let cancelled = false;
    void searchFoods({ query, category, highProtein, lowCalorie }).then((foods) => {
      if (!cancelled) setResults(foods);
    });
    return () => {
      cancelled = true;
    };
  }, [query, category, highProtein, lowCalorie]);

  return results;
}

import { useEffect, useSyncExternalStore, useState } from 'react';
import { favoritesStore, listRecipes } from '../../services/recipeService';
import type { RecipeDetail } from '../../types/recipe';

/** All recipes with their computed nutrition. `null` while loading. */
export function useRecipes(): RecipeDetail[] | null {
  const [recipes, setRecipes] = useState<RecipeDetail[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    void listRecipes().then((list) => {
      if (!cancelled) setRecipes(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return recipes;
}

/** Favorite recipe ids (in memory) and a toggle. */
export function useRecipeFavorites() {
  const favorites = useSyncExternalStore(favoritesStore.subscribe, favoritesStore.getSnapshot);
  return { favorites, toggle: favoritesStore.toggle };
}

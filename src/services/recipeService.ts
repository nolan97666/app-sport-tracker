import { RECIPES } from '../data/recipes';
import { resolveRecipe } from '../domain/recipes';
import type { RecipeDetail } from '../types/recipe';

/**
 * Recipes access. Today: in-memory demo data; later: Oracle.
 * Favorites live in memory only (lost on reload) — they are NOT saved durably.
 */

export async function listRecipes(): Promise<RecipeDetail[]> {
  return RECIPES.map(resolveRecipe);
}

let favorites: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

export const favoritesStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => favorites,
  toggle(recipeId: string) {
    const next = new Set(favorites);
    if (!next.delete(recipeId)) next.add(recipeId);
    favorites = next;
    listeners.forEach((l) => l());
  },
};

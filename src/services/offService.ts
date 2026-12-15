import { FunctionsFetchError, FunctionsHttpError, FunctionsRelayError } from '@supabase/supabase-js';
import { supabase } from '../sync/supabase';
import type { Food, NutriScoreGrade } from '../types/food';
import type { MacroKey } from '../types/nutrition';

/**
 * Open Food Facts. The only place of the app that reaches it, always through the Supabase
 * Edge Function `off-lookup` (OFF requires a User-Agent a browser cannot set).
 * Also reads the shared cache `off_products` (read-only for signed-in users).
 */

/** Row of `off_products`, as returned by the Edge Function. */
export interface OffProductRow {
  barcode: string;
  name: string;
  brand: string | null;
  quantity_label: string | null;
  serving_size_g: number | null;
  image_url: string | null;
  nutriscore_grade: NutriScoreGrade | null;
  nova_group: number | null;
  kcal_100g: number | null;
  protein_100g: number | null;
  carbs_100g: number | null;
  fat_100g: number | null;
}

export type OffErrorKind = 'offline' | 'signed_out' | 'not_configured' | 'rate_limited' | 'unavailable' | 'failed';

export class OffError extends Error {
  constructor(readonly kind: OffErrorKind) {
    super(kind);
    this.name = 'OffError';
  }
}

const LIQUID = /\d\s*(ml|cl|dl|l)\b/i;

/** Values for 100 g. A value OFF does not give is listed in `off.missing` and left at 0, never guessed. */
export function offRowToFood(row: OffProductRow): Food {
  const values: Record<MacroKey, number | null> = {
    calories: row.kcal_100g,
    protein: row.protein_100g,
    carbs: row.carbs_100g,
    fat: row.fat_100g,
  };
  const missing = (Object.keys(values) as MacroKey[]).filter((key) => values[key] === null);
  const serving = row.serving_size_g && row.serving_size_g > 0 ? row.serving_size_g : null;
  const nova = row.nova_group;
  return {
    id: row.barcode,
    name: row.name,
    brand: row.brand ?? undefined,
    category: 'snack',
    per100g: {
      calories: values.calories ?? 0,
      protein: values.protein ?? 0,
      carbs: values.carbs ?? 0,
      fat: values.fat ?? 0,
    },
    portion: serving ? { label: '1 portion', grams: serving } : { label: '100 g', grams: 100 },
    liquid: LIQUID.test(row.quantity_label ?? '') || undefined,
    off: {
      barcode: row.barcode,
      nutriscore: row.nutriscore_grade,
      nova: nova === 1 || nova === 2 || nova === 3 || nova === 4 ? nova : null,
      imageUrl: row.image_url,
      quantityLabel: row.quantity_label,
      missing,
    },
  };
}

function client() {
  if (!supabase) throw new OffError('not_configured');
  if (!navigator.onLine) throw new OffError('offline');
  return supabase;
}

async function invoke<T>(body: { barcode: string } | { query: string }, signal?: AbortSignal): Promise<T | null> {
  const sb = client();
  const { data: session } = await sb.auth.getSession();
  if (!session.session) throw new OffError('signed_out');

  const { data, error } = await sb.functions.invoke<T>('off-lookup', { body, signal });
  if (!error) return data;
  if (signal?.aborted) throw error;
  if (error instanceof FunctionsHttpError) {
    const response = error.context as Response;
    const code = ((await response.json().catch(() => null)) as { error?: string } | null)?.error;
    if (response.status === 404 && code === 'not_found') return null;
    if (response.status === 401) throw new OffError('signed_out');
    if (code === 'rate_limited') throw new OffError('rate_limited');
    if (response.status === 503 || response.status === 502) throw new OffError('unavailable');
    console.warn('Open Food Facts', response.status, code);
    throw new OffError('failed');
  }
  if (error instanceof FunctionsFetchError || error instanceof FunctionsRelayError) {
    throw new OffError(navigator.onLine ? 'unavailable' : 'offline');
  }
  throw new OffError('failed');
}

/** Product of a barcode (6 to 14 digits), or null when Open Food Facts does not know it. */
export async function lookupBarcode(barcode: string, signal?: AbortSignal): Promise<Food | null> {
  const row = await invoke<OffProductRow>({ barcode }, signal);
  return row ? offRowToFood(row) : null;
}

/** Full-text search on Open Food Facts (rate-limited: run it on demand, never on each keystroke). */
export async function searchOff(query: string, signal?: AbortSignal): Promise<Food[]> {
  const result = await invoke<{ products: OffProductRow[] }>({ query }, signal);
  return (result?.products ?? []).map(offRowToFood);
}

const escapeLike = (term: string) => term.replace(/[\\%_]/g, (c) => `\\${c}`);

/**
 * Products already in the shared cache whose name contains every word of `query`.
 * Empty when signed out or offline: the cache is a convenience, not a requirement.
 */
export async function searchOffCache(query: string, signal?: AbortSignal, limit = 10): Promise<Food[]> {
  const terms = query.trim().split(/\s+/).filter((t) => t.length > 0);
  if (!supabase || !navigator.onLine || terms.length === 0 || query.trim().length < 2) return [];
  const { data: session } = await supabase.auth.getSession();
  if (!session.session) return [];

  let request = supabase
    .from('off_products')
    .select('barcode,name,brand,quantity_label,serving_size_g,image_url,nutriscore_grade,nova_group,kcal_100g,protein_100g,carbs_100g,fat_100g')
    .not('kcal_100g', 'is', null);
  for (const term of terms) request = request.ilike('name', `%${escapeLike(term)}%`);
  const { data, error } = await request.order('name').limit(limit).abortSignal(signal ?? new AbortController().signal);
  if (error) {
    if (!signal?.aborted) console.warn('Cache Open Food Facts', error.message);
    return [];
  }
  return (data as OffProductRow[]).map(offRowToFood);
}

// Edge Function « off-lookup » : produits Open Food Facts, pour les utilisateurs connectés.
//
// Deux modes (POST, corps JSON) :
// - { barcode } : un produit.
//   1. Cherche le produit dans la table off_products (cache partagé).
//   2. S'il manque ou date de plus de 30 jours, interroge l'API Open Food Facts
//      avec un User-Agent qui identifie l'appli (obligatoire), puis met le cache à jour.
//   Réponse : la ligne off_products, ou { error: 'not_found' } avec le statut 404.
// - { query } : recherche par nom (au moins 2 caractères), 20 résultats au plus,
//   produits vendus en France d'abord. Les résultats avec calories sont mis en cache.
//   Réponse : { products: [...] }. Limite de débit ou panne d'OFF : une erreur, jamais une liste vide.
//
// Appel depuis l'appli (src/services/offService.ts) :
//   const { data, error } = await supabase.functions.invoke('off-lookup', { body: { barcode } });

import { createClient } from 'npm:@supabase/supabase-js@2';

// Nom de l'appli, version et un moyen de la contacter (demandé par Open Food Facts).
// Le contact est un secret de la fonction, hors du dépôt :
//   npx supabase secrets set OFF_CONTACT=adresse@exemple.com
const CONTACT = Deno.env.get('OFF_CONTACT')?.trim();
const USER_AGENT = `AppSportTracker/0.1${CONTACT ? ` (${CONTACT})` : ''}`;
const OFF_URL = 'https://world.openfoodfacts.org/api/v2/product/';
// Recherche plein texte : /cgi/search.pl (API v1) est désormais réservé aux comptes OFF connectés
// (page 503 « Page accessible to users with an Open Food Facts account »). La v2 et la v3 n'ont pas
// de plein texte ; la doc d'OFF renvoie vers Search-a-licious, qui répond sans compte.
const SEARCH_URL = 'https://search.openfoodfacts.org/search';
const SEARCH_SIZE = 20;
const FIELDS = [
  'product_name_fr', 'product_name', 'brands', 'quantity', 'serving_quantity',
  'image_front_small_url', 'nutriscore_grade', 'nova_group', 'nutriments', 'last_modified_t',
].join(',');
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

function num(value: unknown): number | null {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
}

const GRADES = ['a', 'b', 'c', 'd', 'e', 'unknown', 'not-applicable'];

// deno-lint-ignore no-explicit-any
type OffProduct = Record<string, any>;

/** First brand. v2 gives "Ferrero, Nutella"; Search-a-licious gives ["xx:Ferrero", ...]. */
function firstBrand(brands: unknown): string | null {
  const first = Array.isArray(brands) ? brands[0] : typeof brands === 'string' ? brands.split(',')[0] : null;
  const brand = typeof first === 'string' ? first.replace(/^[a-z]{2}:/, '').trim() : '';
  return brand || null;
}

/** Product as returned by Open Food Facts (either API) → row of off_products. Single conversion for both modes. */
function toRow(barcode: string, p: OffProduct) {
  const n = p.nutriments ?? {};
  const name = String(p.product_name_fr || p.product_name || '').trim();
  const grade = String(p.nutriscore_grade ?? '').toLowerCase();
  const nova = num(p.nova_group);
  const modified = num(p.last_modified_t);
  return {
    barcode,
    name: name || `Produit ${barcode}`,
    brand: firstBrand(p.brands),
    quantity_label: p.quantity || null,
    serving_size_g: num(p.serving_quantity),
    image_url: p.image_front_small_url || null,
    nutriscore_grade: GRADES.includes(grade) ? grade : null,
    nova_group: nova !== null && nova >= 1 && nova <= 4 ? nova : null,
    kcal_100g: num(n['energy-kcal_100g']),
    protein_100g: num(n.proteins_100g),
    carbs_100g: num(n.carbohydrates_100g),
    sugars_100g: num(n.sugars_100g),
    fat_100g: num(n.fat_100g),
    sat_fat_100g: num(n['saturated-fat_100g']),
    fiber_100g: num(n.fiber_100g),
    salt_100g: num(n.salt_100g),
    off_modified_at: modified ? new Date(modified * 1000).toISOString() : null,
    fetched_at: new Date().toISOString(),
  };
}

type Db = ReturnType<typeof createClient>;

async function lookupBarcode(db: Db, barcode: string): Promise<Response> {
  // 1. Cache
  const { data: cached } = await db.from('off_products').select('*').eq('barcode', barcode).maybeSingle();
  if (cached && Date.now() - new Date(cached.fetched_at).getTime() < MAX_AGE_MS) return json(cached);

  // 2. Open Food Facts
  let off: Response;
  try {
    off = await fetch(`${OFF_URL}${barcode}?fields=${FIELDS}`, { headers: { 'User-Agent': USER_AGENT } });
  } catch {
    return cached ? json(cached) : json({ error: 'off_unreachable' }, 502);
  }
  // Limite de débit dépassée ou service indisponible : on rend l'ancienne version si on l'a.
  if (off.status === 429 || off.status >= 500) {
    return cached ? json(cached) : json({ error: 'off_unavailable' }, 503);
  }
  const payload = await off.json().catch(() => null);
  const p = payload?.product;
  if (!payload || payload.status !== 1 || !p) return json({ error: 'not_found' }, 404);

  const { data: saved, error } = await db.from('off_products').upsert(toRow(barcode, p)).select().single();
  if (error) return json({ error: 'cache_write_failed', detail: error.message }, 500);
  return json(saved);
}

/** Words only: the Lucene syntax of Search-a-licious (field:value, quotes, operators) is not exposed. */
const toTerms = (query: string) => query.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, ' ').replace(/\s+/g, ' ').trim();

async function fetchSearch(q: string): Promise<{ status: number; hits: OffProduct[] }> {
  const url = new URL(SEARCH_URL);
  url.searchParams.set('q', q);
  url.searchParams.set('langs', 'fr,en');
  url.searchParams.set('boost_phrase', 'true');
  // A few more than needed: products without calories are dropped
  url.searchParams.set('page_size', String(SEARCH_SIZE + 10));
  url.searchParams.set('fields', `code,${FIELDS}`);
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) return { status: res.status, hits: [] };
  const payload = await res.json().catch(() => null);
  if (!payload || !Array.isArray(payload.hits)) return { status: 502, hits: [] };
  return { status: 200, hits: payload.hits };
}

/** Rate limit or outage: a clear error, never an empty list that would mean "nothing exists". */
function searchFailure(status: number): Response {
  if (status === 429) return json({ error: 'rate_limited' }, 429);
  if (status >= 500) return json({ error: 'off_unavailable' }, 503);
  return json({ error: 'off_search_failed', detail: `HTTP ${status}` }, 502);
}

async function search(db: Db, query: string): Promise<Response> {
  const terms = toTerms(query);
  if (terms.length < 2) return json({ error: 'invalid_query' }, 400);

  const usable = (hits: OffProduct[]) =>
    hits
      .filter((p) => /^[0-9]{6,14}$/.test(String(p.code ?? '')))
      .map((p) => toRow(String(p.code), p))
      .filter((row) => row.kcal_100g !== null)
      .slice(0, SEARCH_SIZE);

  let rows: ReturnType<typeof toRow>[];
  try {
    // Products sold in France; the whole base only if France has nothing usable
    const france = await fetchSearch(`${terms} countries:"en:france"`);
    if (france.status !== 200) return searchFailure(france.status);
    rows = usable(france.hits);
    if (rows.length === 0) {
      const world = await fetchSearch(terms);
      if (world.status !== 200) return searchFailure(world.status);
      rows = usable(world.hits);
    }
  } catch {
    return json({ error: 'off_unreachable' }, 502);
  }
  if (rows.length === 0) return json({ products: [] });

  // Same barcode twice in one page would make the upsert fail
  const unique = [...new Map(rows.map((row) => [row.barcode, row])).values()];
  const { data: saved, error } = await db.from('off_products').upsert(unique).select();
  if (error) return json({ error: 'cache_write_failed', detail: error.message }, 500);
  const order = new Map(unique.map((row, index) => [row.barcode, index]));
  saved.sort((a, b) => order.get(a.barcode)! - order.get(b.barcode)!);
  return json({ products: saved });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let body: { barcode?: unknown; query?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_body' }, 400);
  }

  // Clé service_role : fournie automatiquement par Supabase, jamais dans le code du navigateur.
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  // Signed-in users only: the anon / publishable key alone is refused
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const user = token ? (await db.auth.getUser(token)).data.user : null;
  if (!user) return json({ error: 'unauthorized' }, 401);

  if (body.query !== undefined) {
    const query = String(body.query ?? '').trim();
    if (query.length < 2) return json({ error: 'invalid_query' }, 400);
    return search(db, query);
  }

  const barcode = String(body.barcode ?? '').trim();
  if (!/^[0-9]{6,14}$/.test(barcode)) return json({ error: 'invalid_barcode' }, 400);
  return lookupBarcode(db, barcode);
});

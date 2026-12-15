-- =====================================================================
-- Open Food Facts : cache partagé des produits, rempli par l'Edge Function off-lookup.
-- Table commune à tous les utilisateurs, hors synchronisation (pas de rev ni deleted_at).
-- Un repas tiré d'Open Food Facts garde sa copie des valeurs dans nutrition_entries,
-- avec source = 'off' et food_id = le code-barres.
-- =====================================================================
create table public.off_products (
  barcode           text primary key check (barcode ~ '^[0-9]{6,14}$'),
  name              text not null,
  brand             text,
  quantity_label    text,
  serving_size_g    double precision,
  image_url         text,
  nutriscore_grade  text check (nutriscore_grade in ('a', 'b', 'c', 'd', 'e', 'unknown', 'not-applicable')),
  nova_group        smallint check (nova_group between 1 and 4),
  kcal_100g         double precision,
  protein_100g      double precision,
  carbs_100g        double precision,
  sugars_100g       double precision,
  fat_100g          double precision,
  sat_fat_100g      double precision,
  fiber_100g        double precision,
  salt_100g         double precision,
  off_modified_at   timestamptz,
  fetched_at        timestamptz not null default now()
);

create index on public.off_products (lower(name));

-- Lecture pour les utilisateurs connectés ; seule l'Edge Function (clé service_role) écrit.
alter table public.off_products enable row level security;
revoke all on public.off_products from anon, authenticated;
grant select on public.off_products to authenticated;
create policy "read for signed-in users" on public.off_products for select to authenticated
  using (true);

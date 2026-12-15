-- =====================================================================
-- Pulse — Supabase schema.
-- Online copy of the local database (src/db/database.ts), written by src/sync/.
-- Paste the whole file into the SQL editor of the Supabase dashboard, or: supabase db push
--
-- Common columns of every table:
--   user_id, id   primary key. `id` is created by the app (text: some have a prefix such as
--                 'custom-…' or 'food-…'), so it is only unique per user.
--   updated_at    when the change was made on the device. The most recent change wins.
--   deleted_at    set = deleted. The content is erased; the row stays so that the other
--                 devices learn about the deletion.
--   rev           set by the server at every write: devices read what is above the last
--                 rev they have seen.
-- Data columns are nullable because deleted rows are emptied. The app validates its data:
-- constraints are kept to a minimum, since a rejected row could never be synchronised.
-- =====================================================================

create sequence public.sync_rev;

-- Stamps `rev` and ignores changes older than the stored one.
create function public.sync_stamp()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- A device with a fast clock must not win forever
  new.updated_at := least(new.updated_at, date_trunc('milliseconds', clock_timestamp()));
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null;
  end if;
  -- One writer at a time per user: revs become visible in order, so a device cannot skip one
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  new.rev := nextval('public.sync_rev');
  return new;
end;
$$;

-- ---------- Strength ----------
-- Built-in exercises stay in the app code (src/data/exercises).
create table public.custom_exercises (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  name              text,
  primary_muscle    text,
  secondary_muscles text[],
  equipment         text,
  type              text,
  description       text,
  instructions      text[],
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or name is not null)
);

-- `exercises`: ordered list with their sets (WorkoutExercise[] in src/types/workout.ts).
create table public.workouts (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  name              text,
  date              date,
  status            text,
  started_at        timestamptz,
  finished_at       timestamptz,
  duration_minutes  double precision,
  notes             text,
  source_workout_id text,
  exercises         jsonb,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or (date is not null and exercises is not null))
);

-- ---------- Boxing, Cardio, free activities ----------
create table public.boxing_sessions (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  date              date,
  type              text,
  duration_minutes  double precision,
  intensity         smallint,
  comment           text,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or date is not null)
);

create table public.cardio_activities (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  sport_id          text,
  name              text,
  date              date,
  start_time        text,
  duration_seconds  double precision,
  distance_km       double precision,
  calories          double precision,
  calories_mode     text,
  notes             text,
  source            text,
  track             jsonb,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or date is not null)
);

create table public.free_activities (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  type_id           text,
  custom_name       text,
  date              date,
  duration_minutes  double precision,
  distance_km       double precision,
  intensity         text,
  notes             text,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or date is not null)
);

-- ---------- Body ----------
-- `measurements`: circumferences in cm, only those measured ({"waist": 80, …}).
create table public.body_measurements (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  date              date,
  weight_kg         double precision,
  body_fat_percent  double precision,
  measurements      jsonb,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or (date is not null and measurements is not null))
);

-- Photo details. The file is in the private bucket, at "<user_id>/<photo id>".
create table public.progress_photos (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  entry_id          text,
  date              date,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or (entry_id is not null and date is not null))
);

-- ---------- Nutrition ----------
-- calories / protein / carbs / fat: kcal and grams.
-- per100g, reference_values: {calories, protein, carbs, fat}.
create table public.nutrition_entries (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  date              date,
  meal              text,
  label             text,
  grams             double precision,
  per100g           jsonb,
  calories          double precision,
  protein           double precision,
  carbs             double precision,
  fat               double precision,
  quantity          double precision,
  unit              text,
  unit_grams        double precision,
  brand             text,
  food_id           text,
  source            text,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or (date is not null and per100g is not null))
);

-- One row per user (id = 'current').
create table public.nutrition_goals (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  calories          double precision,
  protein           double precision,
  carbs             double precision,
  fat               double precision,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id)
);

-- Calories burned entered by hand, one row per day (id = date).
create table public.nutrition_burn (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  date              date,
  burned_calories   double precision,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or date is not null)
);

create table public.custom_foods (
  user_id           uuid not null references auth.users (id) on delete cascade,
  id                text not null,
  name              text,
  brand             text,
  description       text,
  per100g           jsonb,
  portion           jsonb,
  reference_grams   double precision,
  reference_values  jsonb,
  created_at        timestamptz,
  updated_at        timestamptz not null,
  deleted_at        timestamptz,
  rev               bigint not null,
  primary key (user_id, id),
  check (deleted_at is not null or (name is not null and per100g is not null))
);

-- =====================================================================
-- For every table: rev trigger, read index, and access limited to the owner's rows.
-- Visitors who are not signed in have no access at all.
-- =====================================================================
do $$
declare
  t text;
begin
  foreach t in array array[
    'custom_exercises', 'workouts', 'boxing_sessions', 'cardio_activities', 'free_activities',
    'body_measurements', 'progress_photos',
    'nutrition_entries', 'nutrition_goals', 'nutrition_burn', 'custom_foods'
  ]
  loop
    execute format('create trigger sync_stamp before insert or update on public.%I
                      for each row execute function public.sync_stamp()', t);
    execute format('create index on public.%I (user_id, rev)', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated
         using (user_id = (select auth.uid()))
         with check (user_id = (select auth.uid()))',
      t
    );
  end loop;
end;
$$;

-- =====================================================================
-- Storage: private bucket for progress photos.
-- The first folder of a file is the user id; only that user can access it.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('progress-photos', 'progress-photos', false, 20971520, array['image/*'])
on conflict (id) do nothing;

create policy "progress photos: owner read" on storage.objects for select to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "progress photos: owner insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "progress photos: owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

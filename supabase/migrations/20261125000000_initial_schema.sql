-- =====================================================================
-- Pulse — proposed Supabase schema (NOT applied yet).
-- Mirrors the local IndexedDB data model (src/types, src/db/database.ts)
-- in relational form. Every row belongs to a user and is protected by RLS.
--
-- Apply with the Supabase CLI:  supabase db push
-- or paste into the SQL editor of the Supabase dashboard.
-- =====================================================================

-- ---------- Helpers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Custom exercises ----------
-- Built-in exercises stay in the app code (src/data/exercises).
create table public.custom_exercises (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 80),
  primary_muscle    text not null,
  secondary_muscles text[] not null default '{}',
  equipment         text not null,
  type              text not null check (type in ('compound', 'isolation')),
  description       text not null default '',
  instructions      text[] not null default '{}',
  created_at        timestamptz not null default now()
);
create index custom_exercises_user_idx on public.custom_exercises (user_id);

-- ---------- Workouts ----------
create table public.workouts (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 60),
  date              date not null,
  status            text not null check (status in ('in_progress', 'completed')),
  started_at        timestamptz not null default now(),
  finished_at       timestamptz,
  duration_minutes  integer check (duration_minutes >= 0),
  notes             text not null default '',
  source_workout_id uuid references public.workouts (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index workouts_user_date_idx on public.workouts (user_id, date desc);
create trigger workouts_updated_at before update on public.workouts
  for each row execute function public.set_updated_at();

-- Exercises of a workout, ordered by position.
-- exercise_ref = built-in id (e.g. 'bench-press-barbell') or 'custom-<custom_exercises.id>'.
create table public.workout_exercises (
  id            uuid primary key default gen_random_uuid(),
  workout_id    uuid not null references public.workouts (id) on delete cascade,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  position      integer not null,
  exercise_ref  text not null,
  notes         text not null default '',
  rest_seconds  integer check (rest_seconds >= 0),
  rep_min       integer check (rep_min > 0),
  rep_max       integer check (rep_max >= rep_min),
  unique (workout_id, position) deferrable initially deferred
);
create index workout_exercises_workout_idx on public.workout_exercises (workout_id);
create index workout_exercises_user_ref_idx on public.workout_exercises (user_id, exercise_ref);

-- Sets of a workout exercise (weights, reps, RPE, completion).
create table public.workout_sets (
  id                  uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references public.workout_exercises (id) on delete cascade,
  user_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  position            integer not null,
  kind                text not null check (kind in ('warmup', 'normal')),
  weight_kg           numeric(6, 2) check (weight_kg >= 0),
  reps                integer check (reps >= 0),
  rpe                 numeric(3, 1) check (rpe between 1 and 10),
  done                boolean not null default false,
  unique (workout_exercise_id, position) deferrable initially deferred
);
create index workout_sets_exercise_idx on public.workout_sets (workout_exercise_id);

-- ---------- Free activities ----------
create table public.free_activities (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type_id           text not null,
  custom_name       text,
  date              date not null,
  duration_minutes  integer check (duration_minutes >= 0),
  distance_km       numeric(7, 2) check (distance_km >= 0),
  intensity         text check (intensity in ('low', 'moderate', 'high')),
  notes             text not null default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index free_activities_user_date_idx on public.free_activities (user_id, date desc);
create trigger free_activities_updated_at before update on public.free_activities
  for each row execute function public.set_updated_at();

-- ---------- Body measurements (all values optional, circumferences in cm) ----------
create table public.body_measurements (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date              date not null default current_date,
  weight_kg         numeric(5, 2) check (weight_kg > 0),
  body_fat_percent  numeric(4, 1) check (body_fat_percent between 0 and 100),
  waist_cm          numeric(5, 1) check (waist_cm > 0),
  neck_cm           numeric(5, 1) check (neck_cm > 0),
  shoulders_cm      numeric(5, 1) check (shoulders_cm > 0),
  chest_cm          numeric(5, 1) check (chest_cm > 0),
  arms_cm           numeric(5, 1) check (arms_cm > 0),
  biceps_left_cm    numeric(5, 1) check (biceps_left_cm > 0),
  biceps_right_cm   numeric(5, 1) check (biceps_right_cm > 0),
  forearm_left_cm   numeric(5, 1) check (forearm_left_cm > 0),
  forearm_right_cm  numeric(5, 1) check (forearm_right_cm > 0),
  hips_cm           numeric(5, 1) check (hips_cm > 0),
  thigh_cm          numeric(5, 1) check (thigh_cm > 0),
  calf_cm           numeric(5, 1) check (calf_cm > 0),
  abdomen_cm        numeric(5, 1) check (abdomen_cm > 0),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index body_measurements_user_date_idx on public.body_measurements (user_id, date desc);
create trigger body_measurements_updated_at before update on public.body_measurements
  for each row execute function public.set_updated_at();

-- Progress photos: metadata here, files in the private "progress-photos" bucket
-- under "<user_id>/<entry_id>/<photo_id>.jpg".
create table public.progress_photos (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entry_id      uuid not null references public.body_measurements (id) on delete cascade,
  date          date not null,
  storage_path  text not null unique,
  created_at    timestamptz not null default now()
);
create index progress_photos_entry_idx on public.progress_photos (entry_id);

-- ---------- Nutrition (read by the dashboard, written by the future module) ----------
create table public.nutrition_goals (
  user_id     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  calories    numeric(6, 0) not null check (calories >= 0),
  protein_g   numeric(5, 1) not null check (protein_g >= 0),
  carbs_g     numeric(5, 1) not null check (carbs_g >= 0),
  fat_g       numeric(5, 1) not null check (fat_g >= 0),
  updated_at  timestamptz not null default now()
);
create trigger nutrition_goals_updated_at before update on public.nutrition_goals
  for each row execute function public.set_updated_at();

create table public.nutrition_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date        date not null,
  meal        text not null check (meal in ('breakfast', 'lunch', 'dinner', 'snack')),
  label       text not null check (char_length(label) between 1 and 80),
  grams       numeric(6, 1) not null check (grams > 0),
  -- Values per 100 g, as entered from the label
  kcal_per_100g     numeric(6, 1) not null check (kcal_per_100g >= 0),
  protein_per_100g  numeric(5, 1) not null default 0 check (protein_per_100g >= 0),
  carbs_per_100g    numeric(5, 1) not null default 0 check (carbs_per_100g >= 0),
  fat_per_100g      numeric(5, 1) not null default 0 check (fat_per_100g >= 0),
  -- Computed intake for the quantity eaten
  calories    numeric(6, 0) not null default 0 check (calories >= 0),
  protein_g   numeric(5, 1) not null default 0 check (protein_g >= 0),
  carbs_g     numeric(5, 1) not null default 0 check (carbs_g >= 0),
  fat_g       numeric(5, 1) not null default 0 check (fat_g >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger nutrition_entries_updated_at before update on public.nutrition_entries
  for each row execute function public.set_updated_at();
create index nutrition_entries_user_date_idx on public.nutrition_entries (user_id, date);

-- =====================================================================
-- Row Level Security: each user can only read and write their own rows.
-- =====================================================================
do $$
declare
  t text;
begin
  foreach t in array array[
    'custom_exercises', 'workouts', 'workout_exercises', 'workout_sets', 'free_activities',
    'body_measurements', 'progress_photos', 'nutrition_goals', 'nutrition_entries'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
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
-- Files are only accessible to their owner (first folder = user id),
-- through short-lived signed URLs — never public links.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('progress-photos', 'progress-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

create policy "progress photos: owner read" on storage.objects for select to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "progress photos: owner insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "progress photos: owner update" on storage.objects for update to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "progress photos: owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

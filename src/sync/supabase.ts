import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * `null` when the two variables are missing: the app then works on this device only.
 * Only the origin of the URL is kept (the dashboard also shows it with `/rest/v1/`).
 */
export const supabase = url && key ? createClient(new URL(url).origin, key) : null;

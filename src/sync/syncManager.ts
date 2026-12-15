import { liveQuery } from 'dexie';
import { db } from '../db/database';
import { pull, push, wipeLocalData } from './engine';
import { supabase } from './supabase';

/**
 * Decides when to synchronise, and holds the state shown in the settings.
 * - local change: sent after a short pause;
 * - app opened, brought back to the front, back online, and every few minutes: both ways.
 */

const PUSH_DELAY = 2_000;
const FULL_SYNC_INTERVAL = 5 * 60_000;
const OWNER_KEY = 'owner';
const LAST_SYNC_KEY = 'lastSyncAt';

export interface SyncUser {
  id: string;
  email: string;
}

export interface SyncState {
  /** False until the stored session has been read. */
  ready: boolean;
  user: SyncUser | null;
  syncing: boolean;
  error: string | null;
  lastSyncAt: string | null;
  /** The data on this device belongs to another account: nothing is exchanged. */
  otherAccount: boolean;
  /** Opened from a "forgotten password" e-mail: a new password must be chosen. */
  recovery: boolean;
}

let state: SyncState = {
  ready: false,
  user: null,
  syncing: false,
  error: null,
  lastSyncAt: null,
  otherAccount: false,
  recovery: false,
};
const listeners = new Set<() => void>();

function setState(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export const syncStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => state,
};

/* ---------- Running ---------- */

/** One operation at a time, across all open tabs. */
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => (navigator.locks ? await navigator.locks.request('pulse-sync', task) : await task());
  const result = queue.then(run);
  queue = result.catch(() => undefined);
  return result;
}

function errorMessage(error: unknown): string {
  const message = (error as { message?: string } | null)?.message ?? '';
  if (!navigator.onLine || /fetch|network|load failed/i.test(message)) {
    return 'Connexion impossible. Nouvel essai automatique.';
  }
  return `La synchronisation a échoué${message ? ` : ${message}` : '.'}`;
}

async function syncOnce(full: boolean): Promise<void> {
  const { user } = state;
  if (!supabase || !user || !navigator.onLine) return;
  setState({ syncing: true });
  try {
    const owner = (await db.syncMeta.get(OWNER_KEY))?.value;
    if (owner !== undefined && owner !== user.id) {
      setState({ otherAccount: true });
      return;
    }
    // First sign-in on this device: what was recorded without an account joins this one
    if (owner === undefined) await db.syncMeta.put({ key: OWNER_KEY, value: user.id });

    const context = { db, client: supabase, userId: user.id };
    if (full) await pull(context);
    await push(context);
    const lastSyncAt = new Date().toISOString();
    await db.syncMeta.put({ key: LAST_SYNC_KEY, value: lastSyncAt });
    setState({ error: null, lastSyncAt, otherAccount: false });
  } catch (error) {
    console.warn('Synchronisation', error);
    setState({ error: errorMessage(error) });
  } finally {
    setState({ syncing: false });
  }
}

export const syncNow = () => exclusive(() => syncOnce(true));

/** Called once at startup. */
export function startSync(): void {
  if (!supabase) return;

  void db.syncMeta.get(LAST_SYNC_KEY).then((meta) => meta && setState({ lastSyncAt: String(meta.value) }));

  supabase.auth.onAuthStateChange((event, session) => {
    const previous = state.user?.id;
    const user = session ? { id: session.user.id, email: session.user.email ?? '' } : null;
    setState({ ready: true, user, ...(event === 'PASSWORD_RECOVERY' && { recovery: true }) });
    // Deferred: Supabase must not be called from inside this callback
    if (user && user.id !== previous) window.setTimeout(() => void syncNow());
  });

  let timer: number | undefined;
  liveQuery(() => db.outbox.count()).subscribe({
    next: (count) => {
      if (count === 0) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void exclusive(() => syncOnce(false)), PUSH_DELAY);
    },
    error: (error) => console.warn('Synchronisation', error),
  });

  window.addEventListener('online', () => void syncNow());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow();
  });
  window.setInterval(() => {
    if (document.visibilityState === 'visible') void syncNow();
  }, FULL_SYNC_INTERVAL);
}

/* ---------- Account ---------- */

/** Page opened by the links of Supabase e-mails (must be allowed in the Supabase dashboard). */
const returnUrl = () => `${window.location.origin}/parametres`;

const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: 'E-mail ou mot de passe incorrect.',
  email_not_confirmed: 'Confirmez d’abord votre adresse avec le lien reçu par e-mail.',
  user_already_exists: 'Un compte existe déjà avec cette adresse.',
  email_address_invalid: 'Adresse e-mail invalide.',
  email_address_not_authorized: 'L’envoi d’e-mails à cette adresse n’est pas encore activé sur le serveur.',
  weak_password: 'Ce mot de passe est trop simple.',
  same_password: 'Choisissez un mot de passe différent de l’ancien.',
  signup_disabled: 'Les inscriptions sont fermées.',
  over_email_send_rate_limit: 'Trop d’e-mails envoyés. Réessayez dans une heure.',
  over_request_rate_limit: 'Trop de tentatives. Réessayez dans quelques minutes.',
};

function check(error: { code?: string; message: string } | null): void {
  if (!error) return;
  throw new Error(AUTH_ERRORS[error.code ?? ''] ?? (navigator.onLine ? `Échec : ${error.message}` : 'Connexion internet requise.'));
}

function auth() {
  if (!supabase) throw new Error('Supabase n’est pas configuré.');
  return supabase.auth;
}

export async function signIn(email: string, password: string): Promise<void> {
  check((await auth().signInWithPassword({ email, password })).error);
}

/** Returns whether the address must be confirmed by e-mail before signing in. */
export async function signUp(email: string, password: string): Promise<{ needsConfirmation: boolean }> {
  const { data, error } = await auth().signUp({ email, password, options: { emailRedirectTo: returnUrl() } });
  check(error);
  return { needsConfirmation: !data.session };
}

export async function sendPasswordReset(email: string): Promise<void> {
  check((await auth().resetPasswordForEmail(email, { redirectTo: returnUrl() })).error);
}

export async function changePassword(password: string): Promise<void> {
  check((await auth().updateUser({ password })).error);
  setState({ recovery: false });
}

/** Last exchange before signing out. Returns the number of changes that could not be sent. */
export async function prepareSignOut(): Promise<number> {
  await syncNow();
  return db.outbox.count();
}

/** Signs out and erases this device, so that the next person does not find this data. */
export async function signOut(): Promise<void> {
  check((await auth().signOut({ scope: 'local' })).error);
  await exclusive(() => wipeLocalData(db));
  localStorage.removeItem('pulse:first-name');
  // Full reload: nothing of the account remains in memory
  window.location.assign('/');
}

/** Signs out but leaves the data of the other account on this device. */
export async function leaveOtherAccountData(): Promise<void> {
  check((await auth().signOut({ scope: 'local' })).error);
  setState({ otherAccount: false });
}

/** Replaces the data of another account left on this device with that of the signed-in account. */
export async function replaceOtherAccountData(): Promise<void> {
  await exclusive(() => wipeLocalData(db));
  await syncNow();
}

import { CircleCheck, Cloud, CloudOff, LogOut, RefreshCw, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, TextInput } from '../../components/ui/Field';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useSync } from '../../hooks/data/useSync';
import {
  changePassword,
  leaveOtherAccountData,
  prepareSignOut,
  replaceOtherAccountData,
  sendPasswordReset,
  signIn,
  signOut,
  signUp,
  syncNow,
} from '../../sync/syncManager';
import { cn } from '../../utils/cn';

const MIN_PASSWORD = 8;

/** Runs an account action while tracking its progress and its error. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Une erreur est survenue.');
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

/** Optional account: signed in, the data is copied online and shared between devices. */
export function AccountCard() {
  const sync = useSync();
  if (!sync.ready) return null;

  let content: ReactNode;
  if (sync.recovery && sync.user) content = <NewPasswordForm />;
  else if (sync.otherAccount && sync.user) content = <OtherAccount email={sync.user.email} />;
  else if (sync.user) content = <SignedIn />;
  else content = <SignInForm />;

  return (
    <Card className="mb-6">
      <div className="flex items-start gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-raised">
          <Cloud className="size-[18px]" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-semibold">Compte et synchronisation</h2>
          {content}
        </div>
      </div>
    </Card>
  );
}

function ErrorMessage({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <p className="rounded-2xl bg-danger/10 px-4 py-3 text-[14px] text-danger" role="alert">
      {children}
    </p>
  );
}

/* ---------- Signed out ---------- */

function SignInForm() {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [info, setInfo] = useState<string | null>(null);
  const { busy, error, setError, run } = useAction();

  const submit = () =>
    run(async () => {
      setInfo(null);
      if (mode === 'sign-in') return signIn(email.trim(), password);
      const { needsConfirmation } = await signUp(email.trim(), password);
      if (needsConfirmation) {
        setInfo('Ouvrez le lien de confirmation envoyé par e-mail, puis revenez vous connecter ici.');
        setMode('sign-in');
      }
    });

  const forgotPassword = () => {
    setInfo(null);
    if (!email.trim()) {
      setError('Saisissez d’abord votre adresse e-mail.');
      return;
    }
    void run(async () => {
      await sendPasswordReset(email.trim());
      setInfo('Si un compte existe avec cette adresse, un lien pour changer de mot de passe vient d’être envoyé.');
    });
  };

  return (
    <>
      <p className="mt-1 text-[14px] leading-relaxed text-muted">
        Connectez-vous pour sauvegarder vos données en ligne et les retrouver sur tous vos appareils. Celles déjà
        enregistrées ici seront ajoutées à votre compte. L’application fonctionne aussi sans compte.
      </p>
      <form
        className="mt-4 flex max-w-md flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <SegmentedControl
          label="Connexion ou inscription"
          options={[
            { value: 'sign-in', label: 'Se connecter' },
            { value: 'sign-up', label: 'Créer un compte' },
          ]}
          value={mode}
          onChange={(value) => {
            setMode(value);
            setError(null);
            setInfo(null);
          }}
        />
        <Field label="E-mail">
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" required />
        </Field>
        <Field label="Mot de passe" hint={mode === 'sign-up' ? `${MIN_PASSWORD} caractères minimum.` : undefined}>
          <TextInput
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            minLength={mode === 'sign-up' ? MIN_PASSWORD : undefined}
            required
          />
        </Field>
        {info && (
          <p className="rounded-2xl bg-surface-raised px-4 py-3 text-[14px]" role="status">
            {info}
          </p>
        )}
        <ErrorMessage>{error}</ErrorMessage>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" variant="accent" disabled={busy}>
            {mode === 'sign-in' ? 'Se connecter' : 'Créer mon compte'}
          </Button>
          {mode === 'sign-in' && (
            <Button variant="ghost" onClick={forgotPassword} disabled={busy}>
              Mot de passe oublié
            </Button>
          )}
        </div>
      </form>
    </>
  );
}

function NewPasswordForm() {
  const [password, setPassword] = useState('');
  const { busy, error, run } = useAction();
  return (
    <form
      className="mt-3 flex max-w-md flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void run(() => changePassword(password));
      }}
    >
      <Field label="Nouveau mot de passe" hint={`${MIN_PASSWORD} caractères minimum.`}>
        <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={MIN_PASSWORD} required />
      </Field>
      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" variant="accent" className="self-start" disabled={busy}>
        Enregistrer
      </Button>
    </form>
  );
}

/* ---------- Signed in ---------- */

const DATE_TIME = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const changes = (count: number) => `${count} modification${count > 1 ? 's' : ''}`;

function SignedIn() {
  const { user, syncing, error, lastSyncAt, pending } = useSync();
  const [unsent, setUnsent] = useState<number | null>(null);
  const action = useAction();

  let status: { icon: LucideIcon; text: string; className: string };
  if (syncing) status = { icon: RefreshCw, text: 'Synchronisation…', className: 'text-muted' };
  else if (error) status = { icon: TriangleAlert, text: error, className: 'text-amber-300' };
  else if (pending > 0) status = { icon: CloudOff, text: `${changes(pending)} en attente d’envoi`, className: 'text-muted' };
  else status = { icon: CircleCheck, text: 'Données à jour', className: 'text-accent' };
  const StatusIcon = status.icon;

  return (
    <>
      <p className="mt-1 truncate text-[14px] text-muted">{user?.email}</p>
      <div className="mt-4 flex flex-col gap-1 text-[14px]" role="status">
        <p className="flex items-start gap-2">
          <StatusIcon className={cn('mt-0.5 size-4 shrink-0', status.className)} aria-hidden />
          <span className="min-w-0 break-words">{status.text}</span>
        </p>
        {lastSyncAt && <p className="pl-6 text-[13px] text-subtle">Dernière synchronisation : {DATE_TIME.format(new Date(lastSyncAt))}</p>}
      </div>
      <div className="mt-4 flex flex-col gap-3">
        <ErrorMessage>{action.error}</ErrorMessage>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void syncNow()} disabled={syncing}>
            <RefreshCw className="size-4" aria-hidden />
            Synchroniser
          </Button>
          <Button size="sm" variant="ghost" disabled={action.busy} onClick={() => void action.run(async () => setUnsent(await prepareSignOut()))}>
            <LogOut className="size-4" aria-hidden />
            Se déconnecter
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={unsent !== null}
        title="Se déconnecter ?"
        message={
          unsent
            ? `${changes(unsent)} n’${unsent > 1 ? 'ont' : 'a'} pas pu être envoyée${unsent > 1 ? 's' : ''} et ser${unsent > 1 ? 'ont' : 'a'} définitivement perdue${unsent > 1 ? 's' : ''}. Vos autres données restent dans votre compte et seront effacées de cet appareil.`
            : 'Vos données restent dans votre compte et seront effacées de cet appareil. Vous les retrouverez en vous reconnectant.'
        }
        confirmLabel="Se déconnecter"
        onCancel={() => setUnsent(null)}
        onConfirm={() => {
          setUnsent(null);
          void action.run(signOut);
        }}
      />
    </>
  );
}

/** Someone else's data is still on this device (their session expired). */
function OtherAccount({ email }: { email: string }) {
  const { pending } = useSync();
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <>
      <p className="mt-1 text-[14px] leading-relaxed text-muted">
        Vous êtes connecté avec {email}, mais cet appareil contient les données d’un autre compte. Rien n’est synchronisé
        pour éviter de les mélanger.
      </p>
      <div className="mt-4 flex flex-col gap-3">
        <ErrorMessage>{error}</ErrorMessage>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={busy} onClick={() => void run(leaveOtherAccountData)}>
            Changer de compte
          </Button>
          <Button size="sm" variant="danger" disabled={busy} onClick={() => setConfirm(true)}>
            Remplacer par mes données
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Remplacer les données ?"
        message={`Les données de l’autre compte seront effacées de cet appareil${
          pending > 0 ? `, y compris ${changes(pending)} jamais envoyée${pending > 1 ? 's' : ''} en ligne` : ''
        }.`}
        confirmLabel="Remplacer"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          void run(replaceOtherAccountData);
        }}
      />
    </>
  );
}

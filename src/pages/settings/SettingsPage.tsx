import { Database, HardDrive, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { requestPersistentStorage } from '../../db/database';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useRegisterBack } from '../../navigation/pageChrome';
import { getNavItem } from '../../navigation/navItems';
import { formatNumber } from '../../utils/format';

interface StorageInfo {
  persisted: boolean;
  usageMb: number | null;
}

export function SettingsPage() {
  const section = getNavItem('settings');
  useDocumentTitle(section.label);
  useRegisterBack('/profil');
  const [info, setInfo] = useState<StorageInfo | null>(null);

  const refresh = async () => {
    const persisted = (await navigator.storage?.persisted?.()) ?? false;
    const estimate = await navigator.storage?.estimate?.();
    setInfo({ persisted, usageMb: estimate?.usage != null ? estimate.usage / 1_048_576 : null });
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <>
      <PageHeader title={section.label} description={section.description} />

      <Card className="mb-6">
        <div className="flex items-start gap-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-raised">
            <Database className="size-[18px]" strokeWidth={1.75} aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-semibold">Stockage des données</h2>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">
              Vos séances, exercices personnalisés, activités, mesures et photos sont enregistrés dans la base de données
              locale de ce navigateur (IndexedDB), sur cet appareil uniquement. Ils sont conservés après fermeture ou
              actualisation, mais ne sont ni synchronisés entre appareils ni sauvegardés en ligne. Effacer les données du
              site dans le navigateur les supprime.
            </p>

            {info && (
              <div className="mt-4 flex flex-col gap-2 text-[14px]">
                <p className="flex items-center gap-2">
                  {info.persisted ? (
                    <ShieldCheck className="size-4 text-accent" aria-hidden />
                  ) : (
                    <TriangleAlert className="size-4 text-amber-300" aria-hidden />
                  )}
                  {info.persisted
                    ? 'Stockage persistant accordé : le navigateur ne supprimera pas ces données automatiquement.'
                    : 'Stockage persistant non accordé : en cas de manque d’espace, le navigateur pourrait effacer ces données.'}
                </p>
                {info.usageMb !== null && (
                  <p className="flex items-center gap-2 text-muted">
                    <HardDrive className="size-4" aria-hidden />
                    Espace utilisé par l’application : {formatNumber(info.usageMb, 1)} Mo
                  </p>
                )}
                {!info.persisted && (
                  <Button
                    size="sm"
                    className="mt-1 self-start"
                    onClick={async () => {
                      await requestPersistentStorage();
                      await refresh();
                    }}
                  >
                    Demander le stockage persistant
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      <EmptyState
        compact
        icon={section.icon}
        title="Autres paramètres bientôt disponibles"
        description="Profil, objectifs et préférences seront ajoutés dans une prochaine étape."
      />
    </>
  );
}

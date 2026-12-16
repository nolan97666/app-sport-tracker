import { Apple, Database, HardDrive, ShieldCheck, TriangleAlert } from 'lucide-react';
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
import { AccountCard } from './AccountCard';
import { AppearanceCard } from './AppearanceCard';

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

      <AccountCard />

      <AppearanceCard />

      <Card className="mb-6">
        <div className="flex items-start gap-4">
          <div className="tile flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Database className="size-[18px]" strokeWidth={1.75} aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-semibold">Stockage des données</h2>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">
              Toutes vos données sont enregistrées sur cet appareil : l’application fonctionne donc sans connexion. Avec un
              compte, une copie est aussi conservée en ligne. Sans compte, effacer les données du site dans le navigateur
              les supprime définitivement.
            </p>

            {info && (
              <div className="mt-4 flex flex-col gap-2 text-[14px]">
                <p className="flex items-center gap-2">
                  {info.persisted ? (
                    <ShieldCheck className="size-4 text-accent" aria-hidden />
                  ) : (
                    <TriangleAlert className="size-4 text-warning" aria-hidden />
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

      <Card className="mb-6">
        <div className="flex items-start gap-4">
          <div className="tile flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Apple className="size-[18px]" strokeWidth={1.75} aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-semibold">Données des produits alimentaires</h2>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">
              La recherche par nom et par code-barres du module Nutrition utilise{' '}
              <a href="https://openfoodfacts.org" target="_blank" rel="noreferrer" className="font-medium text-accent hover:underline">
                Open Food Facts
              </a>
              , base collaborative et ouverte, sous licence{' '}
              <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer" className="font-medium text-accent hover:underline">
                ODbL
              </a>
              . Elle nécessite une connexion et un compte. Les valeurs d’un repas sont copiées dans votre journal au moment de
              l’ajout.
            </p>
            <p className="mt-2 text-[12px] text-subtle">Données : Open Food Facts — openfoodfacts.org</p>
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

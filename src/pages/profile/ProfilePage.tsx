import { ChartLine, Images, Pencil, Ruler, Settings, Target } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { Field, TextInput } from '../../components/ui/Field';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { PageHeader } from '../../components/ui/PageHeader';
import { latestMetrics } from '../../domain/measurements';
import { useMeasurements } from '../../hooks/data/useBodyData';
import { useNutritionGoals } from '../../hooks/data/useNutritionData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useFirstName } from '../../hooks/useFirstName';
import { formatShortDate, parseISODate } from '../../utils/date';
import { formatNumber, formatSigned } from '../../utils/format';

/** Personal space: body progression, goals and settings. */
export function ProfilePage() {
  useDocumentTitle('Profil');
  const [firstName, setFirstName] = useFirstName();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const entries = useMeasurements();
  const goals = useNutritionGoals()?.goals;
  const weight = latestMetrics(entries ?? []).find(({ metric }) => metric.key === 'weight');

  const save = () => {
    setFirstName(draft);
    setIsEditing(false);
  };

  return (
    <>
      <PageHeader
        title={firstName || 'Profil'}
        actions={
          <Button
            size="icon"
            onClick={() => {
              setDraft(firstName);
              setIsEditing(true);
            }}
            aria-label="Modifier le prénom"
          >
            <Pencil className="size-[18px]" aria-hidden />
          </Button>
        }
      />

      <div className="flex flex-col gap-6">
        <Link to={weight ? '/progression' : '/progression/nouvelle'} className="block">
          <Card>
            <p className="text-[13px] text-muted">Poids</p>
            {weight ? (
              <div className="mt-1.5 flex items-baseline justify-between gap-4">
                <p className="whitespace-nowrap text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                  {formatNumber(weight.latest.value, 1)} <span className="text-[16px] font-medium text-muted">kg</span>
                </p>
                <p className="text-right text-[13px] text-subtle">
                  {formatShortDate(parseISODate(weight.latest.date))}
                  {weight.previous && (
                    <span className="block tabular-nums">
                      {formatSigned(weight.latest.value - weight.previous.value, 1)} kg depuis le {formatShortDate(parseISODate(weight.previous.date))}
                    </span>
                  )}
                </p>
              </div>
            ) : (
              <p className="mt-1.5 text-[16px]">Ajouter une première mesure</p>
            )}
          </Card>
        </Link>

        <ListGroup title="Progression">
          <ListRow icon={Ruler} label="Mesures" to="/progression" value={entries?.length ? String(entries.length) : undefined} />
          <ListRow icon={Images} label="Historique et photos" to="/progression/historique" />
          <ListRow icon={ChartLine} label="Graphiques" to="/progression/graphiques" />
        </ListGroup>

        <ListGroup title="Objectifs">
          <ListRow
            icon={Target}
            label="Nutrition"
            to="/nutrition/objectifs"
            value={goals ? `${formatNumber(goals.calories, 0)} kcal` : 'Non défini'}
          />
        </ListGroup>

        <ListGroup title="Application">
          <ListRow icon={Settings} label="Paramètres et données" to="/parametres" />
        </ListGroup>
      </div>

      <Dialog
        open={isEditing}
        onClose={() => setIsEditing(false)}
        title="Votre prénom"
        footer={
          <Button variant="accent" onClick={save}>
            Enregistrer
          </Button>
        }
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <Field label="Prénom" hint="Affiché sur l’accueil. Laissez vide pour le retirer.">
            <TextInput value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={24} autoComplete="given-name" enterKeyHint="done" />
          </Field>
        </form>
      </Dialog>
    </>
  );
}

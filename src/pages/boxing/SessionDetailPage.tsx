import { Pencil, SearchX, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { Button, buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { StatTile } from '../../components/ui/StatTile';
import { getBoxingType, intensityLabel } from '../../data/boxingTypes';
import { useBoxingSession } from '../../hooks/data/useBoxingData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { deleteBoxingSession } from '../../services/boxingService';
import { formatFullDate, parseISODate } from '../../utils/date';
import { formatDuration } from '../../utils/format';
import { IntensityDots } from './components/BoxingParts';

export function SessionDetailPage() {
  const { sessionId } = useParams();
  const session = useBoxingSession(sessionId);
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useDocumentTitle(session ? getBoxingType(session.type).short : 'Séance');

  if (session === undefined) return <LoadingState />;
  if (session === null) {
    return (
      <EmptyState icon={SearchX} title="Séance introuvable" description="Cette séance n’existe pas ou a été supprimée.">
        <Link to="/boxe/historique" className={buttonClass()}>
          Retour à l’historique
        </Link>
      </EmptyState>
    );
  }

  const type = getBoxingType(session.type);
  const Icon = type.icon;

  return (
    <div>
      <BackLink to="/boxe/historique" label="Historique" />

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Icon className="size-7" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-subtle">{formatFullDate(parseISODate(session.date))}</p>
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] sm:text-[36px]">{type.label}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/boxe/seances/${session.id}/modifier`} className={buttonClass()}>
            <Pencil className="size-4" aria-hidden />
            Modifier
          </Link>
          <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="hover:text-danger" aria-label="Supprimer la séance">
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      </header>

      {error && (
        <p className="mb-6 rounded-2xl bg-danger/10 px-4 py-3 text-[14px] text-danger" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatTile label="Durée" value={formatDuration(session.durationMinutes)} />
        <Card className="flex flex-col gap-3 p-4 sm:p-5">
          <p className="text-[13px] text-muted">Intensité ressentie</p>
          <p className="flex items-baseline gap-1">
            <span className="text-[26px] font-semibold leading-none tracking-[-0.025em] tabular-nums sm:text-[30px]">{session.intensity}</span>
            <span className="text-[13px] font-medium text-muted">/ 5</span>
          </p>
          <p className="flex items-center gap-2 text-[12px] text-subtle">
            <IntensityDots value={session.intensity} />
            {intensityLabel(session.intensity)}
          </p>
        </Card>
        <Card className="col-span-2 flex flex-col gap-3 p-4 sm:p-5 lg:col-span-1">
          <p className="text-[13px] text-muted">Type d’activité</p>
          <p className="flex items-center gap-2 text-[17px] font-semibold">
            <Icon className="size-4 text-accent" aria-hidden />
            {type.short}
          </p>
          <p className="text-[12px] text-subtle">Enregistrée le {new Date(session.createdAt).toLocaleDateString('fr-FR')}</p>
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="mb-2 text-[15px] font-semibold">Commentaire</h2>
        <p className="whitespace-pre-line text-[14px] leading-relaxed text-muted">{session.comment || 'Aucun commentaire.'}</p>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer cette séance ?"
        message="La séance sera définitivement supprimée. Les statistiques seront recalculées."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          try {
            await deleteBoxingSession(session.id);
            navigate('/boxe/historique', { replace: true });
          } catch {
            setError('La suppression a échoué. Réessayez.');
          }
        }}
      />
    </div>
  );
}

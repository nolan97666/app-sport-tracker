import { Plus, Ruler } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { latestMetrics } from '../../domain/measurements';
import { useMeasurements } from '../../hooks/data/useBodyData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatShortDate, parseISODate } from '../../utils/date';
import { formatNumber, formatSigned } from '../../utils/format';

/** "Mesures et évolution physique": latest known values and entry point to log a new one. */
export function MeasurementsPage() {
  useDocumentTitle('Mesures et évolution physique');
  const entries = useMeasurements();
  const latest = useMemo(() => latestMetrics(entries ?? []), [entries]);

  if (entries === undefined) return null;

  const newEntry = (
    <Link to="/progression/nouvelle" className={buttonClass('accent')}>
      <Plus className="size-4" aria-hidden />
      <span className="max-md:hidden">Nouvelle entrée</span>
      <span className="md:hidden">Ajouter</span>
    </Link>
  );

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3 md:items-end">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] max-md:sr-only">Mesures et évolution physique</h2>
          <p className="text-[14px] text-muted">
            {entries.length
              ? `${entries.length} entrée${entries.length > 1 ? 's' : ''} · dernière le ${formatShortDate(parseISODate(entries[0]!.date))}`
              : 'Poids, masse grasse, mensurations et photos.'}
          </p>
        </div>
        {entries.length > 0 && newEntry}
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={Ruler}
          title="Aucune mesure enregistrée"
          description="Créez votre première entrée : la date est remplie automatiquement et tous les champs sont facultatifs."
        >
          {newEntry}
        </EmptyState>
      ) : (
        <>
          <h3 className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle">Dernières valeurs connues</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {latest.map(({ metric, latest: point, previous }) => (
              <Link key={metric.key} to={`/progression/graphiques?mesure=${metric.key}`} className="group">
                <Card interactive className="h-full p-4 sm:p-5">
                  <p className="text-[13px] text-muted">{metric.label}</p>
                  <p className="mt-2 flex items-baseline gap-1">
                    <span className="text-[24px] font-semibold tracking-[-0.02em] tabular-nums">{formatNumber(point.value, 1)}</span>
                    <span className="text-[13px] text-muted">{metric.unit}</span>
                  </p>
                  <p className="mt-1 text-[12px] text-subtle">
                    {formatShortDate(parseISODate(point.date))}
                    {previous && (
                      <>
                        {' · '}
                        {formatSigned(point.value - previous.value, 1)} {metric.unit} depuis le {formatShortDate(parseISODate(previous.date))}
                      </>
                    )}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

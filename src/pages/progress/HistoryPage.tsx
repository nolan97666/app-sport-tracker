import { History, Pencil, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { BODY_METRICS, readMetric } from '../../data/bodyMetrics';
import { useAllPhotos, useMeasurements } from '../../hooks/data/useBodyData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { deleteMeasurement, removeMeasurementValue } from '../../services/measurementService';
import type { BodyMetricKey } from '../../types/measurement';
import type { ProgressPhoto } from '../../types/measurement';
import { formatFullDate, parseISODate } from '../../utils/date';
import { formatNumber } from '../../utils/format';
import { PhotoComparison } from './components/PhotoComparison';
import { PhotoPrivacyToggle, PrivatePhoto } from './components/PrivatePhoto';

export function HistoryPage() {
  useDocumentTitle('Historique des mesures');
  const entries = useMeasurements();
  const photos = useAllPhotos();
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [viewing, setViewing] = useState<ProgressPhoto | null>(null);
  /** A single value to delete (one measure of one entry). */
  const [valueToDelete, setValueToDelete] = useState<{ entryId: string; key: BodyMetricKey; text: string; lastOne: boolean } | null>(null);

  const photosByEntry = useMemo(() => {
    const map = new Map<string, ProgressPhoto[]>();
    for (const photo of photos ?? []) map.set(photo.entryId, [...(map.get(photo.entryId) ?? []), photo]);
    return map;
  }, [photos]);

  if (entries === undefined || photos === undefined) return null;

  if (entries.length === 0) {
    return (
      <EmptyState icon={History} title="Aucune entrée" description="Vos mesures et photos enregistrées apparaîtront ici.">
        <Link to="/progression/nouvelle" className={buttonClass('accent')}>
          Nouvelle entrée
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Toutes les entrées</h2>
          {photos.length > 0 && <PhotoPrivacyToggle />}
        </div>
        <div className="flex flex-col gap-3">
          {entries.map((entry) => {
            const values = BODY_METRICS.map((m) => ({ metric: m, value: readMetric(entry, m.key) })).filter((v) => v.value !== null);
            const entryPhotos = photosByEntry.get(entry.id) ?? [];
            return (
              <Card key={entry.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[16px] font-semibold">{formatFullDate(parseISODate(entry.date))}</h3>
                    <p className="text-[13px] text-subtle">
                      {values.length} mesure{values.length > 1 ? 's' : ''}
                      {entryPhotos.length > 0 && ` · ${entryPhotos.length} photo${entryPhotos.length > 1 ? 's' : ''}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Link to={`/progression/entrees/${entry.id}`} className={buttonClass('ghost', 'icon')} aria-label="Modifier l’entrée">
                      <Pencil className="size-4" />
                    </Link>
                    <Button size="icon" variant="ghost" onClick={() => setToDelete(entry.id)} aria-label="Supprimer l’entrée" className="hover:text-red-400">
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>

                {values.length > 0 && (
                  <dl className="mt-2 grid gap-x-6 sm:mt-4 sm:grid-cols-3 sm:gap-y-2 lg:grid-cols-4">
                    {values.map(({ metric, value }) => (
                      <div key={metric.key} className="group flex items-center justify-between gap-2 border-b border-hairline">
                        <dt className="text-[13px] text-muted">{metric.label}</dt>
                        <dd className="flex items-center gap-1 text-[14px] font-medium tabular-nums">
                          {formatNumber(value!, 1)} <span className="text-[12px] text-subtle">{metric.unit}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setValueToDelete({
                                entryId: entry.id,
                                key: metric.key,
                                text: `${metric.label} : ${formatNumber(value!, 1)} ${metric.unit}`,
                                lastOne: values.length === 1 && entryPhotos.length === 0,
                              })
                            }
                            aria-label={`Supprimer la mesure ${metric.label} du ${formatFullDate(parseISODate(entry.date))}`}
                            className="-mr-3 flex size-11 items-center justify-center rounded-full text-subtle desk:-mr-1 desk:size-6 transition-[opacity,color,background-color] hover:bg-danger/10 hover:text-danger hover:opacity-100 focus-visible:opacity-100 desk:opacity-0 desk:group-hover:opacity-100"
                          >
                            <X className="size-3.5" />
                          </button>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {entryPhotos.length > 0 && (
                  <div className="mt-4 flex gap-2 overflow-x-auto">
                    {entryPhotos.map((photo) => (
                      <PrivatePhoto
                        key={photo.id}
                        blob={photo.blob}
                        alt={`Photo du ${formatFullDate(parseISODate(photo.date))}`}
                        className="aspect-[3/4] w-20 shrink-0 rounded-xl"
                        onClick={() => setViewing(photo)}
                      />
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {photos.length >= 2 && (
        <section>
          <div className="mb-4">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Comparer les photos</h2>
            <p className="text-[13px] text-subtle">Choisissez deux photos de dates différentes.</p>
          </div>
          <PhotoComparison photos={photos} />
        </section>
      )}

      <Dialog open={viewing !== null} onClose={() => setViewing(null)} title={viewing ? formatFullDate(parseISODate(viewing.date)) : ''} size="lg">
        {viewing && <PrivatePhoto blob={viewing.blob} alt="Photo de progression" fit="contain" className="h-[70dvh] w-full bg-black" />}
      </Dialog>

      <ConfirmDialog
        open={valueToDelete !== null}
        title="Supprimer cette mesure ?"
        message={
          valueToDelete
            ? `${valueToDelete.text} sera supprimée de cette entrée.${valueToDelete.lastOne ? ' C’est la dernière valeur de l’entrée : l’entrée sera supprimée.' : ' Les autres mesures sont conservées.'}`
            : ''
        }
        onCancel={() => setValueToDelete(null)}
        onConfirm={async () => {
          if (valueToDelete) await removeMeasurementValue(valueToDelete.entryId, valueToDelete.key);
          setValueToDelete(null);
        }}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette entrée ?"
        message="Les mesures et les photos de cette entrée seront définitivement supprimées."
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteMeasurement(toDelete);
          setToDelete(null);
        }}
      />
    </div>
  );
}

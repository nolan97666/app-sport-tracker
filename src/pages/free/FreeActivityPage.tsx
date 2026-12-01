import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { IconTile } from '../../components/ui/IconTile';
import { PageHeader } from '../../components/ui/PageHeader';
import { getActivityType, INTENSITY_LABELS } from '../../data/activityTypes';
import { useFreeActivities } from '../../hooks/data/useActivityData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useRegisterBack } from '../../navigation/pageChrome';
import { getNavItem } from '../../navigation/navItems';
import { deleteFreeActivity } from '../../services/activityService';
import type { FreeActivity } from '../../types/activity';
import { cn } from '../../utils/cn';
import { formatShortDate, formatMonthYear, parseISODate } from '../../utils/date';
import { formatDuration, formatNumber } from '../../utils/format';
import { ActivityFormDialog } from './ActivityFormDialog';

export function FreeActivityPage() {
  const section = getNavItem('free');
  useDocumentTitle(section.label);
  useRegisterBack('/activites');
  const activities = useFreeActivities();
  const [params, setParams] = useSearchParams();
  const highlighted = params.get('activite');

  const [editing, setEditing] = useState<FreeActivity | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<FreeActivity | null>(null);

  const byMonth = useMemo(() => {
    const groups = new Map<string, FreeActivity[]>();
    for (const a of activities ?? []) groups.set(a.date.slice(0, 7), [...(groups.get(a.date.slice(0, 7)) ?? []), a]);
    return [...groups.entries()];
  }, [activities]);

  // Opened by the "+" button (?nouvelle=1)
  const requested = params.has('nouvelle');
  useEffect(() => {
    if (!requested) return;
    setEditing('new');
    setParams({}, { replace: true });
  }, [requested, setParams]);

  // Scroll to the activity opened from the dashboard
  useEffect(() => {
    if (highlighted && activities) document.getElementById(`activity-${highlighted}`)?.scrollIntoView({ block: 'center' });
  }, [highlighted, activities]);

  if (activities === undefined) return null;

  return (
    <>
      <PageHeader
        title={section.label}
        description={section.description}
        actions={
          <Button variant="accent" onClick={() => setEditing('new')}>
            <Plus className="size-4" aria-hidden />
            Ajouter<span className="max-md:hidden"> une activité</span>
          </Button>
        }
      />

      {byMonth.length === 0 ? (
        <EmptyState
          icon={section.icon}
          title="Aucune activité enregistrée"
          description="Enregistrez vos matchs, randonnées et autres sports pour les retrouver dans le calendrier du Dashboard."
        />
      ) : (
        <div className="flex flex-col gap-6">
          {byMonth.map(([month, list]) => (
            <section key={month}>
              <h2 className="mb-2 px-1 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle">
                {formatMonthYear(parseISODate(`${month}-01`))}
              </h2>
              <Card className="p-1.5 sm:p-2">
                {list.map((activity) => {
                  const type = getActivityType(activity.typeId);
                  const meta = [
                    formatShortDate(parseISODate(activity.date)),
                    activity.durationMinutes ? formatDuration(activity.durationMinutes) : null,
                    activity.distanceKm ? `${formatNumber(activity.distanceKm, 2)} km` : null,
                    activity.intensity ? INTENSITY_LABELS[activity.intensity] : null,
                  ].filter(Boolean);
                  return (
                    <div
                      key={activity.id}
                      id={`activity-${activity.id}`}
                      className={cn(
                        'flex items-center gap-3.5 rounded-2xl px-3 py-3',
                        highlighted === activity.id && 'bg-accent-soft ring-1 ring-accent/30',
                      )}
                    >
                      <IconTile icon={type.icon} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium">{activity.customName || type.label}</p>
                        <p className="truncate text-[13px] text-subtle">{meta.join(' · ')}</p>
                        {activity.notes && <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{activity.notes}</p>}
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => setEditing(activity)} aria-label="Modifier l’activité">
                        <Pencil className="size-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => setToDelete(activity)} aria-label="Supprimer l’activité" className="hover:text-red-400">
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  );
                })}
              </Card>
            </section>
          ))}
        </div>
      )}

      <ActivityFormDialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        activity={editing && editing !== 'new' ? editing : undefined}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette activité ?"
        message="L’activité sera définitivement supprimée."
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteFreeActivity(toDelete.id);
          setToDelete(null);
        }}
      />
    </>
  );
}

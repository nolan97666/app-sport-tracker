import { HandFist, ListFilter, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select, TextInput } from '../../components/ui/Field';
import { LoadingState } from '../../components/ui/LoadingState';
import { BOXING_TYPES } from '../../data/boxingTypes';
import { totalsOf } from '../../domain/boxing/stats';
import { useBoxingSessions } from '../../hooks/data/useBoxingData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import type { BoxingSession, BoxingSessionType } from '../../types/boxing';
import { formatMonthYear, parseISODate } from '../../utils/date';
import { formatDuration } from '../../utils/format';
import { SessionRow } from './components/BoxingParts';

type Order = 'recent' | 'oldest';

export function HistoryPage() {
  useDocumentTitle('Historique boxe');
  const sessions = useBoxingSessions();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [type, setType] = useState<BoxingSessionType | 'all'>('all');
  const [order, setOrder] = useState<Order>('recent');

  const filtered = useMemo(() => {
    const list = (sessions ?? []).filter(
      (s) => (type === 'all' || s.type === type) && (!from || s.date >= from) && (!to || s.date <= to),
    );
    return order === 'recent' ? list : [...list].reverse();
  }, [sessions, type, from, to, order]);

  const groups = useMemo(() => {
    const map = new Map<string, BoxingSession[]>();
    for (const s of filtered) map.set(s.date.slice(0, 7), [...(map.get(s.date.slice(0, 7)) ?? []), s]);
    return [...map.entries()];
  }, [filtered]);

  const totals = totalsOf(filtered);
  const isFiltered = type !== 'all' || Boolean(from) || Boolean(to);

  if (sessions === undefined) return <LoadingState />;
  if (sessions.length === 0) {
    return (
      <EmptyState icon={HandFist} title="Aucune séance" description="Votre historique de boxe apparaîtra ici.">
        <Link to="/boxe/nouvelle" className={buttonClass('accent')}>
          <Plus className="size-4" aria-hidden />
          Nouvelle séance
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="grid grid-cols-2 gap-3 p-4 sm:p-5 lg:grid-cols-4" role="group" aria-label="Filtres">
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-muted">Du</span>
          <TextInput type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="desk:h-10 desk:text-[14px] [color-scheme:dark]" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-muted">Au</span>
          <TextInput type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="desk:h-10 desk:text-[14px] [color-scheme:dark]" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-muted">Type d’activité</span>
          <Select value={type} onChange={(e) => setType(e.target.value as BoxingSessionType | 'all')} className="desk:h-10 desk:text-[14px]">
            <option value="all">Tous les types</option>
            {BOXING_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-muted">Ordre</span>
          <Select value={order} onChange={(e) => setOrder(e.target.value as Order)} className="desk:h-10 desk:text-[14px]">
            <option value="recent">Plus récentes</option>
            <option value="oldest">Plus anciennes</option>
          </Select>
        </label>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-subtle">
        <p aria-live="polite">
          {totals.count} séance{totals.count > 1 ? 's' : ''} · {formatDuration(totals.minutes)}
        </p>
        {isFiltered && (
          <button
            type="button"
            onClick={() => {
              setFrom('');
              setTo('');
              setType('all');
            }}
            className="font-medium text-muted hover:text-fg"
          >
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {groups.length === 0 ? (
        <EmptyState compact icon={ListFilter} title="Aucune séance ne correspond" description="Modifiez la période ou le type d’activité." />
      ) : (
        groups.map(([key, list]) => (
          <section key={key}>
            <h2 className="mb-1 px-3 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle">
              {formatMonthYear(parseISODate(`${key}-01`))} · {list.length}
            </h2>
            <Card className="p-1.5 sm:p-2">
              {list.map((s) => (
                <SessionRow key={s.id} session={s} />
              ))}
            </Card>
          </section>
        ))
      )}
    </div>
  );
}

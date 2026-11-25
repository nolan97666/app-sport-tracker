import { ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExerciseThumbnail } from '../../../components/body/ExerciseThumbnail';
import { Badge } from '../../../components/ui/Badge';
import { Select, TextInput } from '../../../components/ui/Field';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  categoryOf,
  EQUIPMENT_LABELS,
  EQUIPMENTS,
  MUSCLE_LABELS,
  TYPE_LABELS,
} from '../../../data/exercises/labels';
import type { Equipment, Exercise, ExerciseCategory, ExerciseType } from '../../../types/exercise';
import { cn } from '../../../utils/cn';

interface ExerciseBrowserProps {
  exercises: Exercise[];
  /** When provided, rows are buttons calling it; otherwise links to the exercise page. */
  onSelect?: (exercise: Exercise) => void;
}

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Searchable, filterable exercise list, grouped by category. */
export function ExerciseBrowser({ exercises, onSelect }: ExerciseBrowserProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ExerciseCategory | 'all'>('all');
  const [equipment, setEquipment] = useState<Equipment | 'all'>('all');
  const [type, setType] = useState<ExerciseType | 'all'>('all');

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return exercises.filter(
      (e) =>
        (category === 'all' || categoryOf(e.primaryMuscle) === category) &&
        (equipment === 'all' || e.equipment === equipment) &&
        (type === 'all' || e.type === type) &&
        (!q || normalize(`${e.name} ${MUSCLE_LABELS[e.primaryMuscle]}`).includes(q)),
    );
  }, [exercises, query, category, equipment, type]);

  const groups = useMemo(
    () =>
      CATEGORIES.map((c) => ({ category: c, items: filtered.filter((e) => categoryOf(e.primaryMuscle) === c) })).filter(
        (g) => g.items.length > 0,
      ),
    [filtered],
  );

  return (
    <div>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
        <TextInput
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un exercice"
          aria-label="Rechercher un exercice"
          className="pl-10"
        />
      </div>

      <div className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Groupe musculaire">
        {(['all', ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={cn(
              'h-8 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors',
              category === c ? 'bg-fg text-canvas' : 'bg-white/[0.06] text-muted hover:text-fg',
            )}
          >
            {c === 'all' ? 'Tous' : CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2">
        <Select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment | 'all')} aria-label="Matériel" className="h-10 text-[14px]">
          <option value="all">Tout le matériel</option>
          {EQUIPMENTS.map((eq) => (
            <option key={eq} value={eq}>
              {EQUIPMENT_LABELS[eq]}
            </option>
          ))}
        </Select>
        <Select value={type} onChange={(e) => setType(e.target.value as ExerciseType | 'all')} aria-label="Type d’exercice" className="h-10 text-[14px]">
          <option value="all">Tous les types</option>
          {(Object.keys(TYPE_LABELS) as ExerciseType[]).map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </Select>
      </div>

      <p className="mb-2 text-[12px] text-subtle">
        {filtered.length} exercice{filtered.length > 1 ? 's' : ''}
      </p>

      {groups.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-subtle">Aucun exercice ne correspond à ces critères.</p>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <section key={group.category}>
              <h3 className="mb-1 px-1 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle">
                {CATEGORY_LABELS[group.category]}
              </h3>
              <ul className="flex flex-col">
                {group.items.map((exercise) => (
                  <li key={exercise.id}>
                    <ExerciseRow exercise={exercise} onSelect={onSelect} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function ExerciseRow({ exercise, onSelect }: { exercise: Exercise; onSelect?: (exercise: Exercise) => void }) {
  const content = (
    <>
      <ExerciseThumbnail exercise={exercise} className="size-12" />
      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-[15px] font-medium">{exercise.name}</p>
        <p className="truncate text-[13px] text-subtle">
          {MUSCLE_LABELS[exercise.primaryMuscle]} · {EQUIPMENT_LABELS[exercise.equipment]}
        </p>
      </div>
      {exercise.isCustom && <Badge>Perso</Badge>}
      <ChevronRight className="size-4 shrink-0 text-subtle" aria-hidden />
    </>
  );
  const className = 'flex w-full items-center gap-3 rounded-2xl px-1 py-2 transition-colors hover:bg-white/[0.04]';

  return onSelect ? (
    <button type="button" className={className} onClick={() => onSelect(exercise)}>
      {content}
    </button>
  ) : (
    <Link to={`/musculation/exercices/${exercise.id}`} className={className}>
      {content}
    </Link>
  );
}

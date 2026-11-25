import { useMemo, useState } from 'react';
import { Card } from '../../../components/ui/Card';
import { Select } from '../../../components/ui/Field';
import type { ProgressPhoto } from '../../../types/measurement';
import { formatFullDate, formatShortDate, parseISODate } from '../../../utils/date';
import { PhotoPrivacyToggle, PrivatePhoto } from './PrivatePhoto';

/** Side-by-side comparison of two progress photos. */
export function PhotoComparison({ photos }: { photos: ProgressPhoto[] }) {
  // Oldest first, numbered per date
  const options = useMemo(() => {
    const sorted = [...photos].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));
    const counters = new Map<string, number>();
    return sorted.map((photo) => {
      const n = (counters.get(photo.date) ?? 0) + 1;
      counters.set(photo.date, n);
      return { photo, label: `${formatShortDate(parseISODate(photo.date))} — photo ${n}` };
    });
  }, [photos]);

  const [leftId, setLeftId] = useState<string | null>(null);
  const [rightId, setRightId] = useState<string | null>(null);
  const left = options.find((o) => o.photo.id === leftId) ?? options[0];
  const right = options.find((o) => o.photo.id === rightId) ?? options[options.length - 1];

  if (!left || !right) return null;

  return (
    <Card>
      <div className="mb-4 flex justify-end">
        <PhotoPrivacyToggle />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {[
          { side: 'Avant', current: left, set: setLeftId },
          { side: 'Après', current: right, set: setRightId },
        ].map(({ side, current, set }) => (
          <div key={side} className="flex flex-col gap-2">
            <Select value={current.photo.id} onChange={(e) => set(e.target.value)} aria-label={`Photo ${side.toLowerCase()}`} className="h-10 text-[13px]">
              {options.map((o) => (
                <option key={o.photo.id} value={o.photo.id}>
                  {o.label}
                </option>
              ))}
            </Select>
            <PrivatePhoto blob={current.photo.blob} alt={`Photo du ${formatFullDate(parseISODate(current.photo.date))}`} className="aspect-[3/4] w-full" />
            <p className="text-center text-[13px] text-muted">{formatFullDate(parseISODate(current.photo.date))}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

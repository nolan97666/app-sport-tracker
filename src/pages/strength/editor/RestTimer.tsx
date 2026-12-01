import { Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';

export interface RestState {
  endsAt: number;
  total: number;
}

interface RestTimerProps {
  rest: RestState;
  onChange: (rest: RestState | null) => void;
}

const format = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

/** Floating rest countdown, started when a set is validated. */
export function RestTimer({ rest, onChange }: RestTimerProps) {
  const [now, setNow] = useState(Date.now());
  const remaining = rest.endsAt - now;
  const finished = remaining <= 0;

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (finished) {
      navigator.vibrate?.([120, 80, 120]);
      const id = window.setTimeout(() => onChange(null), 1500);
      return () => window.clearTimeout(id);
    }
  }, [finished, onChange]);

  const adjust = (seconds: number) => {
    const endsAt = Math.max(Date.now(), rest.endsAt + seconds * 1000);
    onChange({ endsAt, total: Math.max(1000, rest.total + seconds * 1000) });
  };

  const progress = Math.min(1, Math.max(0, remaining / rest.total));

  return (
    <div className="fixed inset-x-0 bottom-[max(calc(var(--tabbar-offset)+4.5rem),calc(var(--keyboard-inset)+4.75rem))] z-30 flex justify-center px-4 md:bottom-6 md:pl-[calc(88px+var(--safe-left))] lg:pl-[calc(268px+var(--safe-left))]">
      <div
        role="timer"
        aria-live="polite"
        className="flex animate-page-in items-center gap-3 glass-bar rounded-full py-1.5 pl-5 pr-1.5 max-md:gap-1"
      >
        <Timer className="size-4 text-accent max-md:hidden" aria-hidden />
        <div className="w-[5.5rem]">
          <p className="text-[17px] font-semibold tabular-nums">{remaining > 0 ? format(remaining) : 'Terminé'}</p>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-accent transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => adjust(-15)} aria-label="Retirer 15 secondes">
          −15
        </Button>
        <Button size="sm" variant="ghost" onClick={() => adjust(15)} aria-label="Ajouter 15 secondes">
          +15
        </Button>
        <Button size="sm" onClick={() => onChange(null)}>
          Passer
        </Button>
      </div>
    </div>
  );
}

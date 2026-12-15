import { Barcode, Camera, LoaderCircle, SearchX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOffAvailability } from '../../../hooks/data/useOffSearch';
import { lookupBarcode, OffError, type OffErrorKind } from '../../../services/offService';
import type { Food } from '../../../types/food';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { inputClass } from '../../ui/Field';
import { OffAttribution } from './OffBits';
import { OFF_ERRORS } from './OffSearchSection';

type LookupState =
  | { status: 'idle' }
  | { status: 'loading'; barcode: string }
  | { status: 'not_found'; barcode: string }
  | { status: 'error'; kind: OffErrorKind };

const BARCODE = /^[0-9]{6,14}$/;

/**
 * Find an Open Food Facts product by its barcode, typed by hand.
 * The camera scanner (later) plugs into `lookup`: it only has to call it with the digits it reads.
 */
export function BarcodePanel({ onFound }: { onFound: (food: Food) => void }) {
  const availability = useOffAvailability();
  const [code, setCode] = useState('');
  const [state, setState] = useState<LookupState>({ status: 'idle' });
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  const digits = code.replace(/\s+/g, '');
  const valid = BARCODE.test(digits);

  const lookup = async (barcode: string) => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setState({ status: 'loading', barcode });
    try {
      const food = await lookupBarcode(barcode, current.signal);
      if (current.signal.aborted) return;
      if (!food) setState({ status: 'not_found', barcode });
      else {
        setState({ status: 'idle' });
        onFound(food);
      }
    } catch (error) {
      if (current.signal.aborted) return;
      setState({ status: 'error', kind: error instanceof OffError ? error.kind : 'failed' });
    }
  };

  if (availability === 'hidden') {
    return (
      <Card className="px-6 py-8 text-center text-[14px] text-muted">
        La recherche par code-barres utilise Open Food Facts via Supabase, qui n’est pas configuré sur cette installation.
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-5">
      <div>
        <h3 className="text-[17px] font-semibold">Code-barres</h3>
        <p className="mt-1 text-[14px] text-muted">
          Tape les chiffres sous le code-barres de l’emballage (8 ou 13 chiffres en général).
        </p>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && availability === null) void lookup(digits);
        }}
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">Code-barres</span>
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/[^0-9 ]/g, ''));
              if (state.status !== 'loading') setState({ status: 'idle' });
            }}
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="search"
            maxLength={18}
            placeholder="3017624010701"
            className={`${inputClass} tabular-nums tracking-wider`}
          />
        </label>
        <Button type="submit" variant="accent" disabled={!valid || availability !== null || state.status === 'loading'}>
          {state.status === 'loading' ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Barcode className="size-4" aria-hidden />}
          Chercher
        </Button>
      </form>

      <div aria-live="polite" className="text-[14px]">
        {availability === 'offline' && <p className="text-muted">{OFF_ERRORS.offline}</p>}
        {availability === 'signed_out' && (
          <Link to="/parametres" className="font-semibold text-accent hover:underline">
            {OFF_ERRORS.signed_out}
          </Link>
        )}
        {availability === null && code && !valid && <p className="text-subtle">Un code-barres compte de 6 à 14 chiffres.</p>}
        {state.status === 'not_found' && (
          <p className="flex items-start gap-2 text-fg">
            <SearchX className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
            <span>
              Produit introuvable : le code {state.barcode} n’existe pas dans Open Food Facts. Vérifie les chiffres, ou ajoute-le avec le
              mode « Manuel ».
            </span>
          </p>
        )}
        {state.status === 'error' && <p className="text-muted">{OFF_ERRORS[state.kind]}</p>}
      </div>

      {/* Camera scanner: not built yet. It will read the digits and call lookup(barcode). */}
      <button
        type="button"
        disabled
        className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-hairline-strong px-4 py-3 text-[14px] text-subtle disabled:cursor-not-allowed"
      >
        <Camera className="size-4" aria-hidden />
        Scanner avec la caméra
        <span className="rounded-full bg-white/[0.06] px-1.5 text-[11px] font-semibold uppercase tracking-wide">Bientôt</span>
      </button>

      <OffAttribution />
    </Card>
  );
}

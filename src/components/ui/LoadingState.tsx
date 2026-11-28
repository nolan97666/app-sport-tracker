import { LoaderCircle } from 'lucide-react';

/** Discreet loading placeholder while data is read from the database. */
export function LoadingState({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div role="status" className="flex animate-fade-in items-center justify-center gap-2 py-16 text-[14px] text-muted">
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

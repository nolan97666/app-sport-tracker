import { Card } from '../../ui/Card';
import { SEARCH_MODES, type SearchMode } from './SearchModeTabs';

const COPY: Partial<Record<SearchMode, { title: string; text: string; frame: 'photo' | 'barcode' | 'voice' }>> = {
  camera: {
    title: 'Reconnaissance par photo',
    text: 'Prendre en photo une assiette pour en estimer le contenu. Cette fonction n’est pas encore branchée : aucune photo n’est prise ni analysée.',
    frame: 'photo',
  },
  barcode: {
    title: 'Scan de code-barres',
    text: 'Scanner l’emballage d’un produit pour retrouver ses valeurs. Le scan n’est pas encore disponible dans cette version.',
    frame: 'barcode',
  },
  voice: {
    title: 'Saisie vocale ou textuelle',
    text: 'Décrire son repas en une phrase (« un bol de riz et un filet de poulet »). L’analyse vocale et textuelle n’est pas encore disponible.',
    frame: 'voice',
  },
};

/** Prepared interface for modes that need a technical integration (not simulated). */
export function UnavailableModePanel({ mode, onUseSearch }: { mode: SearchMode; onUseSearch: () => void }) {
  const copy = COPY[mode];
  const Icon = SEARCH_MODES.find((m) => m.id === mode)?.icon;
  if (!copy || !Icon) return null;

  return (
    <Card className="flex flex-col items-center px-6 py-10 text-center">
      <div className="relative flex size-40 items-center justify-center rounded-[28px] border-2 border-dashed border-hairline-strong bg-surface-raised">
        {copy.frame === 'barcode' && (
          <div className="absolute inset-x-6 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-accent/40" aria-hidden />
        )}
        <Icon className="size-10 text-subtle" strokeWidth={1.5} aria-hidden />
      </div>
      <span className="mt-6 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent">
        Bientôt disponible
      </span>
      <h3 className="mt-3 text-[18px] font-semibold tracking-[-0.015em]">{copy.title}</h3>
      <p className="mt-2 max-w-md text-[14px] leading-relaxed text-muted">{copy.text}</p>
      {copy.frame === 'voice' && (
        <textarea
          disabled
          placeholder="Ex. 200 g de riz, un filet de poulet et une pomme"
          className="mt-5 h-20 w-full max-w-md resize-none rounded-xl border border-hairline bg-surface-raised px-3.5 py-2.5 text-[14px] placeholder:text-subtle disabled:cursor-not-allowed"
          aria-label="Description du repas (non disponible)"
        />
      )}
      <button type="button" onClick={onUseSearch} className="mt-6 text-[14px] font-semibold text-accent hover:underline">
        Utiliser la recherche en attendant
      </button>
    </Card>
  );
}

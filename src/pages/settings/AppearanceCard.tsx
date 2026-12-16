import { Check, Palette } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { IconTile } from '../../components/ui/IconTile';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { LiquidArt } from '../../components/visual/LiquidArt';
import { useTheme } from '../../theme/themeStore';
import { THEMES, type ThemeInfo } from '../../theme/themes';
import { cn } from '../../utils/cn';

/** "Apparence" section of the settings: pick one of the colour themes, applied at once everywhere. */
export function AppearanceCard() {
  const { theme, setTheme } = useTheme();

  return (
    <Card className="mb-6">
      <div className="flex items-start gap-4">
        <IconTile icon={Palette} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-semibold">Apparence</h2>
          <p className="mt-1 text-[14px] leading-relaxed text-muted">
            Choisissez l’identité colorée de l’application. Le changement est immédiat et mémorisé sur cet appareil.
          </p>
        </div>
      </div>

      <div role="radiogroup" aria-label="Thème de couleur" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {THEMES.map((info) => (
          <ThemeOption key={info.id} info={info} selected={theme === info.id} onSelect={() => setTheme(info.id)} />
        ))}
      </div>
    </Card>
  );
}

function ThemeOption({ info, selected, onSelect }: { info: ThemeInfo; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      // Renders with the palette of this theme, whatever the active one
      data-theme={info.id}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[22px] border text-left transition-[transform,box-shadow,border-color] duration-300 ease-apple active:scale-[0.98]',
        selected
          ? 'border-accent/70 shadow-[0_0_0_1px_var(--color-accent),var(--glow-accent)]'
          : 'border-white/[0.08] hover:border-white/20',
      )}
    >
      {/* Miniature of the app: ambient light, liquid sculpture, a glass card */}
      <div
        aria-hidden
        className="relative h-28 overflow-hidden sm:h-32"
        style={{
          background:
            'radial-gradient(120% 90% at 0% 0%, var(--halo-1), transparent 60%), radial-gradient(90% 80% at 100% 10%, var(--halo-2), transparent 60%), radial-gradient(80% 80% at 60% 100%, var(--halo-3), transparent 70%), var(--tone-ink)',
        }}
      >
        <LiquidArt animated={false} className="absolute -right-10 -top-6 h-[140%] w-[120%] opacity-90" />
        <div className="glass absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-2xl p-2 pr-3">
          <ProgressRing ratio={0.68} size={30} stroke={4} label="" />
          <span className="flex flex-col gap-1">
            <span className="h-1.5 w-10 rounded-full bg-fg/80" />
            <span className="h-1.5 w-6 rounded-full bg-muted/60" />
          </span>
        </div>
        <span className="accent-fill absolute bottom-3 right-3 h-5 w-10 rounded-full" />
        {selected && (
          <span className="accent-fill absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full">
            <Check className="size-3.5" strokeWidth={3} aria-hidden />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 bg-[color-mix(in_srgb,var(--tone-deep)_70%,var(--tone-ink))] px-3 py-3">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-[14px] font-semibold text-fg">{info.name}</span>
        </span>
        <span className="line-clamp-2 text-[12px] leading-snug text-muted">{info.description}</span>
        <span className="mt-auto flex gap-1" aria-hidden>
          {['--tone-primary', '--tone-secondary', '--tone-tertiary', '--tone-glint-cool', '--tone-glint-warm'].map((tone) => (
            <span key={tone} className="size-3.5 rounded-full ring-1 ring-white/15" style={{ background: `var(${tone})` }} />
          ))}
        </span>
      </div>
    </button>
  );
}

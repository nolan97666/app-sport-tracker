import { Clock, Heart } from 'lucide-react';
import type { RecipeDetail } from '../../../types/recipe';
import { cn } from '../../../utils/cn';
import { formatNumber } from '../../../utils/format';

/** Illustration of a dish: emoji on a soft gradient (demo, no remote image). */
export function RecipeIllustration({ recipe, className, emojiClass = 'text-5xl' }: { recipe: Pick<RecipeDetail, 'emoji' | 'gradient' | 'name'>; className?: string; emojiClass?: string }) {
  return (
    <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br', recipe.gradient, className)} role="img" aria-label={recipe.name}>
      {/* The dish's colours seen through the theme's glass */}
      <span
        className="absolute inset-0 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--tone-primary)_30%,transparent),color-mix(in_srgb,var(--tone-ink)_58%,transparent))]"
        aria-hidden
      />
      <span className={cn('relative drop-shadow-[0_8px_16px_rgb(0_0_0/0.45)] select-none', emojiClass)} aria-hidden>
        {recipe.emoji}
      </span>
    </div>
  );
}

interface RecipeCardProps {
  recipe: RecipeDetail;
  favorite: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
  className?: string;
}

export function RecipeCard({ recipe, favorite, onOpen, onToggleFavorite, className }: RecipeCardProps) {
  return (
    <article className={cn('lift group relative overflow-hidden rounded-card glass', className)}>
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <RecipeIllustration recipe={recipe} className="h-32" emojiClass="text-5xl transition-transform duration-300 ease-apple group-hover:scale-110" />
        <div className="p-3.5">
          <h3 className="line-clamp-2 min-h-[2.5em] text-[14px] font-semibold leading-tight">{recipe.name}</h3>
          <p className="mt-2 flex items-center gap-2 text-[12px] text-muted">
            <span className="font-semibold text-accent tabular-nums">{formatNumber(recipe.perServing.calories, 0)} kcal</span>
            <span className="flex items-center gap-1">
              <Clock className="size-3" aria-hidden />
              {recipe.prepMinutes} min
            </span>
          </p>
        </div>
      </button>
      <button
        type="button"
        onClick={onToggleFavorite}
        aria-pressed={favorite}
        aria-label={favorite ? `Retirer ${recipe.name} des favoris` : `Ajouter ${recipe.name} aux favoris`}
        className="glass-bar hit absolute! right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full transition-transform active:scale-90"
      >
        <Heart className={cn('size-4', favorite ? 'fill-accent-3 text-accent-3' : 'text-fg')} aria-hidden />
      </button>
    </article>
  );
}

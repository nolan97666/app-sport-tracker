import { Eye, EyeOff, Lock } from 'lucide-react';
import { useObjectUrl } from '../../../hooks/useObjectUrl';
import { usePhotoPrivacy } from '../../../hooks/usePhotoPrivacy';
import { cn } from '../../../utils/cn';

interface PrivatePhotoProps {
  blob: Blob;
  alt: string;
  className?: string;
  onClick?: () => void;
  /** object-cover (thumbnails) or object-contain (viewer). */
  fit?: 'cover' | 'contain';
}

/** Progress photo, blurred while privacy mode is on. */
export function PrivatePhoto({ blob, alt, className, onClick, fit = 'cover' }: PrivatePhotoProps) {
  const url = useObjectUrl(blob);
  const [hidden] = usePhotoPrivacy();

  const content = (
    <>
      {url && (
        <img
          src={url}
          alt={hidden ? 'Photo masquée' : alt}
          className={cn(
            'size-full transition-[filter] duration-300',
            fit === 'cover' ? 'object-cover' : 'object-contain',
            hidden && 'scale-110 blur-2xl',
          )}
        />
      )}
      {hidden && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/30">
          <Lock className="size-5 text-white/80" aria-hidden />
        </span>
      )}
    </>
  );

  const base = cn('relative overflow-hidden rounded-2xl bg-surface-raised', className);
  return onClick ? (
    <button type="button" onClick={onClick} className={base} aria-label={`Agrandir : ${alt}`}>
      {content}
    </button>
  ) : (
    <div className={base}>{content}</div>
  );
}

/** Toggle for the privacy mode. */
export function PhotoPrivacyToggle() {
  const [hidden, setHidden] = usePhotoPrivacy();
  const Icon = hidden ? Eye : EyeOff;
  return (
    <button
      type="button"
      onClick={() => setHidden(!hidden)}
      aria-pressed={!hidden}
      className="inline-flex h-11 items-center desk:h-8 gap-1.5 rounded-full bg-white/[0.06] px-3 text-[13px] font-medium text-muted transition-colors hover:text-fg"
    >
      <Icon className="size-3.5" aria-hidden />
      {hidden ? 'Afficher les photos' : 'Masquer les photos'}
    </button>
  );
}

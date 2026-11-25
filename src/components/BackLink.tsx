import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

/** "‹ Back" link shown above detail pages. */
export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="-ml-1.5 mb-4 inline-flex items-center gap-0.5 rounded-full py-1 pl-1 pr-2.5 text-[14px] font-medium text-muted transition-colors hover:text-fg"
    >
      <ChevronLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}

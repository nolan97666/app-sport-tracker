import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRegisterBack } from '../navigation/pageChrome';

/** Link to the parent page. On phones it becomes the back button of the navigation bar. */
export function BackLink({ to, label }: { to: string; label: string }) {
  useRegisterBack(to);
  return (
    <Link
      to={to}
      className="-ml-1.5 mb-4 hidden items-center gap-0.5 rounded-full py-1 pl-1 pr-2.5 text-[14px] font-medium text-muted transition-colors hover:text-fg md:inline-flex"
    >
      <ChevronLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}

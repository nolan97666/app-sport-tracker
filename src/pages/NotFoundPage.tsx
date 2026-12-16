import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page introuvable');

  return (
    <EmptyState
      icon={Compass}
      title="Page introuvable"
      description="Cette page n'existe pas ou a été déplacée."
    >
      <Link
        to="/"
        className="accent-fill rounded-full px-5 py-2.5 text-[14px] font-medium transition-[filter] hover:brightness-110"
      >
        Retour au Dashboard
      </Link>
    </EmptyState>
  );
}

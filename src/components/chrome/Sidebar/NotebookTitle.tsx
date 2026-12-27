import { useTranslation } from 'react-i18next';
import { Link } from '@/components/ui/Link';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { WriterNotebookLinkProps } from './WriterNotebookLink.types';

export const NotebookTitle = ({ notebook, pageCount, active }: WriterNotebookLinkProps) => {
  const { t } = useTranslation('chrome');
  return (
    <Link
      to={routes.writerNotebook(notebook.spaceId, notebook.id)}
      aria-current={active ? 'page' : undefined}
      data-testid={`sidebar-writer-notebook-${notebook.id}`}
      className="flex min-w-0 flex-1 items-center gap-2 py-1.5"
    >
      <span className={cn('flex-1 truncate text-[13px]', active ? 'font-medium text-ink' : 'text-ink-2')}>
        {notebook.title}
      </span>{' '}
      <span
        aria-label={t('sidebar.notebookPageCount', { count: pageCount })}
        className="inline-flex h-4 min-w-3 items-center justify-center font-sans text-xs tracking-normal text-ink-3"
      >
        {pageCount}
      </span>
    </Link>
  );
};

import type { ReactNode } from 'react';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';

const LINK_CLASS =
  'underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink';

export const MarkdownLink = ({
  href,
  children,
}: {
  readonly href?: string;
  readonly children?: ReactNode;
}) => {
  if (href === undefined || href.length === 0) return <>{children}</>;
  if (/^(https?:|mailto:)/.test(href)) {
    return (
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK_CLASS}
      >
        {children}
      </Link>
    );
  }
  const [slug, anchor] = href.replace(/^\//, '').split('#');
  return (
    <Link to={routes.helpArticle(slug, anchor)} className={LINK_CLASS}>
      {children}
    </Link>
  );
};

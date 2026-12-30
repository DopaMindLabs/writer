import { useTranslation } from 'react-i18next';
import { InlineRenameField } from '@dopamindlabs/writer-ui/InlineRenameField';
import type { Doc } from '@/core/database/schema';
import type { InlineRename } from './Sidebar.types';
import { renameFieldProps } from './useInlineRename';

interface DocRenameFieldProps {
  doc: Doc;
  rename: InlineRename;
}

/**
 * The document row's inline rename field. A failed commit keeps the field open
 * and renders its message as an accessible inline error (`aria-invalid` +
 * `role="alert"`), wired to the input via `aria-describedby`.
 */
export const DocRenameField = ({ doc, rename }: DocRenameFieldProps) => {
  const { t } = useTranslation('chrome');
  return (
    <InlineRenameField
      variant="item"
      testId={`sidebar-doc-${doc.id}-rename`}
      label={t('sidebar.renameDocAria', { name: doc.name })}
      {...renameFieldProps(rename)}
    />
  );
};

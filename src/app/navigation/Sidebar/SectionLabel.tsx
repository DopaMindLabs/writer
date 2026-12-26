import { useTranslation } from 'react-i18next';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { InlineRenameField } from '@dopamindlabs/writer-ui/InlineRenameField';
import { cn } from '@dopamindlabs/writer-ui/cn';
import type { InlineRename } from './Sidebar.types';
import { renameFieldProps } from './useInlineRename';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';

interface SectionLabelProps {
  sectionId: string;
  label: string;
  /** Whether the section may be renamed (false for Workshop / locked templates). */
  canModify: boolean;
  rename: InlineRename;
}

/**
 * The section header's label: an inline rename field while editing, otherwise a
 * bare-Button trigger that starts the rename on double-click (only when the
 * section is modifiable).
 */
export const SectionLabel = ({
  sectionId,
  label,
  canModify,
  rename,
}: SectionLabelProps) => {
  const { t } = useTranslation('chrome');
  if (rename.editing) {
    return (
      <InlineRenameField
        variant="heading"
        testId={`sidebar-section-${sectionId}-rename`}
        label={t('sidebar.renameSectionAria', { label })}
        {...renameFieldProps(rename)}
      />
    );
  }
  return (
    <Button
      kind="bare"
      size="none"
      onDoubleClick={canModify ? rename.beginEdit : undefined}
      title={canModify ? t('sidebar.renameSection') : undefined}
      // The label is the header's body: pressing it may start a section drag
      // (its only press action is the double-click rename, which needs no move).
      data-drag-through=""
      data-testid={`sidebar-section-${sectionId}-label`}
      className={cn(
        eyebrowRecipe({ tone: 'inherit' }),
        'block flex-1 truncate text-left font-normal',
        canModify ? 'cursor-text' : 'cursor-default',
      )}
    >
      {label}
    </Button>
  );
};

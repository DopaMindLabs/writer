import { useTranslation } from 'react-i18next';
import { Check } from '@/components/libs/icons';
import { sheetRow } from '@/components/ui/SheetRow.recipe';
import type { Doc } from '@/db/schema';
import { useSections } from '@/hooks/useDocuments';
import { appLogger } from '@/lib/appLogger';
import { moveDoc } from '@/lib/docs';

// Append to the end of the target section; moveDoc clamps this to its length.
const APPEND = Number.MAX_SAFE_INTEGER;

export const DocMoveList = ({ doc, onDone }: { doc: Doc; onDone: () => void }) => {
  const { t } = useTranslation('chrome');
  const sections = (useSections(doc.spaceId) ?? []).filter((s) => s.parentSectionId === null);

  const moveTo = (toSectionId: string) => {
    onDone();
    if (toSectionId === doc.sectionId) return;
    void moveDoc({ docId: doc.id, toSectionId, toIndex: APPEND }).catch((err: unknown) => {
      appLogger.error('Failed to move document', err);
    });
  };

  return (
    <ul aria-label={t('docMenu.move')}>
      {sections.map((section) => {
        const current = section.id === doc.sectionId;
        return (
          <li key={section.id}>
            <button
              type="button"
              aria-current={current ? 'true' : undefined}
              data-testid={`doc-menu-move-${section.id}`}
              onClick={() => { moveTo(section.id); }}
              className={sheetRow}
            >
              <span className="min-w-0 flex-1 truncate">{section.label}</span>
              {current && <Check aria-hidden />}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

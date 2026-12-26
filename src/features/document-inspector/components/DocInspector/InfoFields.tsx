import { useTranslation } from 'react-i18next';
import type { Doc } from '@/core/database/schema';
import type { InspectorToggleKey } from '@/features/document-inspector/utils/features';
import { LimitControl } from './LimitControl';
import { StatusControl } from './StatusControl';
import { DueDateControl } from './DueDateControl';

export const InfoFields = ({
  doc,
  eff,
  readOnly,
}: {
  doc: Doc;
  eff: Record<InspectorToggleKey, boolean>;
  readOnly: boolean;
}) => {
  const { t } = useTranslation('chrome');
  return (
    <>
      {eff.status && <StatusControl doc={doc} readOnly={readOnly} />}
      {eff.wordLimit && (
        <LimitControl
          doc={doc}
          field="wordLimit"
          label={t('inspector.info.wordLimit')}
          readOnly={readOnly}
        />
      )}
      {eff.charLimit && (
        <LimitControl
          doc={doc}
          field="charLimit"
          label={t('inspector.info.charLimit')}
          readOnly={readOnly}
        />
      )}
      {eff.dueDate && <DueDateControl doc={doc} readOnly={readOnly} />}
    </>
  );
};

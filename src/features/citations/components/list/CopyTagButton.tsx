import { CopyButton } from '@dopamindlabs/writer-ui/CopyButton';
import { useTranslation } from 'react-i18next';

export const CopyTagButton = ({
  value,
  testId,
}: {
  value: string;
  testId?: string;
}) => {
  const { t } = useTranslation('screens');
  return (
    <CopyButton
      value={value}
      testId={testId}
      label={t('citations.row.copyTagAria', { value })}
      title={t('citations.row.copyTag')}
      copiedLabel={t('citations.row.copiedTagAria', { value })}
      copiedTitle={t('citations.row.copiedTitle')}
    />
  );
};

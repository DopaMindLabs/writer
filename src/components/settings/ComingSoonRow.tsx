import { useTranslation } from 'react-i18next';
import { ComingSoonRow as Row, type ComingSoonRowProps } from '@dopamindlabs/writer-ui/ComingSoonRow';

type Props = Omit<ComingSoonRowProps, 'helpLabel' | 'badgeLabel'>;

export const ComingSoonRow = (props: Props) => {
  const { t } = useTranslation('screens');
  return (
    <Row
      {...props}
      helpLabel={t('settings.helpAria')}
      badgeLabel={t('settings.comingSoonBadge')}
    />
  );
};

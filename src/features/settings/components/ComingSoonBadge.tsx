import { useTranslation } from 'react-i18next';
import { ComingSoonBadge as Badge, type ComingSoonBadgeProps } from '@dopamindlabs/writer-ui/ComingSoonBadge';

export const ComingSoonBadge = (props: Omit<ComingSoonBadgeProps, 'label'>) => {
  const { t } = useTranslation('screens');
  return <Badge {...props} label={t('settings.comingSoonBadge')} />;
};

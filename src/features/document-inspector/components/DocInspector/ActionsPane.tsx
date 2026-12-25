import { useTranslation } from 'react-i18next';
import { ComingSoon } from '@/features/settings';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { ActionItem } from './ActionItem';

export const ActionsPane = () => {
  const { t } = useTranslation('chrome');

  return (
    <div className="py-2">
      <Eyebrow size={9} tone="ink4" className="px-4 pb-1 pt-2">
        {t('inspector.actions.label')}
      </Eyebrow>
      <ComingSoon overlay hint={t('inspector.expand')}>
        <ActionItem text={t('inspector.actions.rename')} />
        <ActionItem text={t('inspector.actions.move')} />
        <div className="my-1.5 h-px bg-rule" />
        <ActionItem text={t('inspector.actions.export')} keys="mod+e" />
        <ActionItem text={t('inspector.actions.print')} />
        <ActionItem text={t('inspector.actions.wordCount')} />
        <div className="my-1.5 h-px bg-rule" />
        <ActionItem text={t('inspector.actions.trash')} />
      </ComingSoon>
    </div>
  );
};

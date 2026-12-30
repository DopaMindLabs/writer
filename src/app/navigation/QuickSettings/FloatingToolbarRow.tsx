import { useTranslation } from 'react-i18next';
import { useUI } from '@/core/state/ui';
import { PillToggle } from '@dopamindlabs/writer-ui/PillToggle';
import { QuickSettingRow } from '@dopamindlabs/writer-ui/QuickSettingRow';

export const FloatingToolbarRow = () => {
  const { t } = useTranslation('chrome');
  const floatingToolbar = useUI((s) => s.floatingToolbarEnabled);
  const setFloatingToolbar = useUI((s) => s.setFloatingToolbarEnabled);
  return (
    <QuickSettingRow label={t('quickSettings.floatingToolbarLabel')}>
      <PillToggle
        on={floatingToolbar}
        onToggle={() => { setFloatingToolbar(!floatingToolbar); }}
        label={t('quickSettings.floatingToolbarLabel')}
        data-testid="quick-settings-floating-toolbar-toggle"
      />
    </QuickSettingRow>
  );
};

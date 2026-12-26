import { useTranslation } from 'react-i18next';
import { ShortcutList } from '@dopamindlabs/writer-ui/ShortcutList';

const SHORTCUTS: readonly { readonly keys: string; readonly labelKey: string }[] = [
  { keys: 'mod+k', labelKey: 'shortcuts.help' },
  { keys: 'mod+\\', labelKey: 'shortcuts.focus' },
];

export const ShortcutsList = () => {
  const { t } = useTranslation('help');
  return (
    <ShortcutList
      heading={t('palette.shortcutsHeading')}
      items={SHORTCUTS.map(({ keys, labelKey }) => ({ keys, label: t(labelKey) }))}
    />
  );
};

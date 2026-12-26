import { useTranslation } from 'react-i18next';
import { useUI, type ReadingWidth } from '@/core/state/ui';
import { Chip } from '@dopamindlabs/writer-ui/Chip';
import { QuickSettingRow } from '@dopamindlabs/writer-ui/QuickSettingRow';

export const ReadingWidthRow = () => {
  const { t } = useTranslation('chrome');
  const readingWidth = useUI((s) => s.readingWidth);
  const setReadingWidth = useUI((s) => s.setReadingWidth);
  return (
    <QuickSettingRow
      label={t('quickSettings.readingWidthLabel')}
      hint={t('quickSettings.readingWidthHint')}
    >
      <div className="flex gap-1">
        {(['s', 'm', 'l'] as ReadingWidth[]).map((w) => (
          <Chip
            key={w}
            active={readingWidth === w}
            onClick={() => { setReadingWidth(w); }}
            className="px-2 py-0.5 text-[12px]"
            data-testid={`quick-settings-width-${w}`}
          >
            {t(`quickSettings.readingWidth.${w}`)}
          </Chip>
        ))}
      </div>
    </QuickSettingRow>
  );
};

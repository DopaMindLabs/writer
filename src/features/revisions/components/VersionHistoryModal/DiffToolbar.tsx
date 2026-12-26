import { useTranslation } from 'react-i18next';
import { PillToggle } from '@dopamindlabs/writer-ui/PillToggle';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import type { DiffMode } from '@/core/state/ui';

interface DiffToolbarProps {
  diffMode: DiffMode;
  setDiffMode: (mode: DiffMode) => void;
}

export const DiffToolbar = ({ diffMode, setDiffMode }: DiffToolbarProps) => {
  const { t } = useTranslation('chrome');
  return (
    <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
      <Eyebrow tone="ink3">
        {t('versionModal.compareWith')}
      </Eyebrow>
      <div className="flex items-center gap-2">
        <Eyebrow>
          {t('versionModal.inline')}
        </Eyebrow>
        <PillToggle
          on={diffMode === 'side-by-side'}
          onToggle={() => {
            setDiffMode(diffMode === 'side-by-side' ? 'inline' : 'side-by-side');
          }}
          label={t('versionModal.diffModeLabel')}
          data-testid="diff-mode-toggle"
        />
        <Eyebrow>
          {t('versionModal.sideBySide')}
        </Eyebrow>
      </div>
    </div>
  );
};

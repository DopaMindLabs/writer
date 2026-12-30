import { useTranslation } from 'react-i18next';
import { ArrowRightIcon } from '@dopamindlabs/writer-ui';
import { useMediaQuery } from '@dopamindlabs/writer-ui/useMediaQuery';
import { Kbd } from '@dopamindlabs/writer-ui/Kbd';
import { QuickSettingsLabel } from '@dopamindlabs/writer-ui/QuickSettingsLabel';
import { ThemeRow } from './ThemeRow';
import { ReadingWidthRow } from './ReadingWidthRow';
import { FocusModeRow } from './FocusModeRow';
import { FloatingToolbarRow } from './FloatingToolbarRow';
import { HelpToursSection } from './HelpToursSection';
import { MoreSection } from './MoreSection';
import { QuickLink } from '@dopamindlabs/writer-ui/QuickLink';
import { popoverAppMenuLink } from './appMenuLinks';

export const QuickSettingsPopover = () => {
  const { t } = useTranslation('chrome');
  // The guided-tour list is desk-work: it belongs on the roomy desktop popover,
  // not on the thumb-height mobile sheet where it pushes the real controls
  // (theme, width, focus) below the fold.
  const isMobile = useMediaQuery('(max-width: 767px)');
  const fullSettings = popoverAppMenuLink('universal-settings');
  const profile = popoverAppMenuLink('profile');
  const help = popoverAppMenuLink('help');

  return (
    <div
      data-testid="quick-settings-popover"
      className="w-72 max-h-[var(--radix-popover-content-available-height)] overflow-y-auto overscroll-contain bg-paper font-sans"
    >
      <div className="border-b border-rule px-4 pb-3 pt-3.5">
        <div className="font-serif text-[16px] tracking-tight text-ink">
          {t('quickSettings.title')}
        </div>
      </div>

      <QuickSettingsLabel testId="quick-settings-section-writing">
        {t('quickSettings.writingLabel')}
      </QuickSettingsLabel>

      <FocusModeRow />

      <FloatingToolbarRow />

      <QuickSettingsLabel testId="quick-settings-section-settings">
        {t('quickSettings.settingsLabel')}
      </QuickSettingsLabel>

      <QuickLink
        to={fullSettings.href}
        label={t(fullSettings.labelKey)}
        icon={ArrowRightIcon}
        kbd={<Kbd keys="mod+," />}
        testId={fullSettings.testId}
      />

      <QuickLink
        to={profile.href}
        label={t(profile.labelKey)}
        testId={profile.testId}
      />

      <QuickSettingsLabel testId="quick-settings-section-appearance">
        {t('quickSettings.appearanceLabel')}
      </QuickSettingsLabel>

      <ThemeRow />

      <ReadingWidthRow />

      {!isMobile && <HelpToursSection />}

      <QuickLink
        to={help.href}
        label={t(help.labelKey)}
        icon={ArrowRightIcon}
        kbd={<Kbd keys="mod+?" />}
        testId={help.testId}
      />

      <MoreSection />
    </div>
  );
};

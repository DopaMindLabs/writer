import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getCompleted, TOUR_IDS, TOURS, type TourId, useTour } from '@/features/onboarding';
import { MenuItem } from '@dopamindlabs/writer-ui/MenuItem';
import { Kbd } from '@dopamindlabs/writer-ui/Kbd';
import { PopoverClose } from '@dopamindlabs/writer-ui/popover';
import { useCoarsePointer } from '@dopamindlabs/writer-ui/useCoarsePointer';
import { QuickSettingsLabel } from '@dopamindlabs/writer-ui/QuickSettingsLabel';

export const HelpToursSection = () => {
  const { t } = useTranslation(['chrome', 'tours']);
  const { replay } = useTour();
  const coarsePointer = useCoarsePointer();
  const [completedSnapshot, setCompletedSnapshot] = useState<string[]>(() =>
    getCompleted(),
  );

  useEffect(() => {
    setCompletedSnapshot(getCompleted());
  }, []);

  const handleTour = (id: TourId) => {
    replay(id);
    setCompletedSnapshot(getCompleted());
  };

  return (
    <>
      <QuickSettingsLabel testId="quick-settings-section-help-tours">
        {t('chrome:quickSettings.helpToursLabel')}
      </QuickSettingsLabel>

      {TOUR_IDS.map((id) => {
        const done = completedSnapshot.includes(id);
        const shortcut =
          id === 'welcome' && !coarsePointer ? (
            <span data-testid={`quick-settings-tour-${id}-kbd`}>
              <Kbd keys="mod+?" />
            </span>
          ) : undefined;
        return (
          <PopoverClose asChild key={id}>
            <MenuItem
              checkPosition="leading"
              checked={done}
              shortcut={shortcut}
              label={t(`tours:${TOURS[id].titleKey}`)}
              onClick={() => { handleTour(id); }}
              data-testid={`quick-settings-tour-${id}`}
            />
          </PopoverClose>
        );
      })}
    </>
  );
};

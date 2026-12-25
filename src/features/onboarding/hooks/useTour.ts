import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { TOURS, type TourId } from '@/features/onboarding/tours/tours';
import { runTour } from '@/features/onboarding/tours/driver-setup';
import { isCompleted, resetTour, resetAll } from '@/features/onboarding/tours/storage';

export function useTour() {
  const { t } = useTranslation('tours');

  const start = useCallback(
    (id: TourId) => {
      runTour({ t, tour: TOURS[id] });
    },
    [t],
  );

  const replay = useCallback(
    (id: TourId) => {
      resetTour(id);
      runTour({ t, tour: TOURS[id] });
    },
    [t],
  );

  return {
    start,
    replay,
    isCompleted,
    resetTour,
    resetAll,
  };
}

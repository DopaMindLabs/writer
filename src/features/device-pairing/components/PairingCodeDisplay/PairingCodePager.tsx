import { useTranslation } from 'react-i18next';
import { StepNavigation } from '@dopamindlabs/writer-ui/StepNavigation';

/**
 * Paging between the symbols of a multi-part pairing code.
 *
 * The parts are stepped through by hand rather than cycled on a timer: a timer
 * would have to be gated on `prefers-reduced-motion`, and it takes the pace away
 * from the person holding the other device, who is the only one who knows when a
 * symbol has been read.
 */

export interface PairingCodePagerProps {
  /** Zero-based index of the symbol on screen. */
  index: number;
  total: number;
  onChange: (index: number) => void;
}

export const PairingCodePager = ({ index, total, onChange }: PairingCodePagerProps) => {
  const { t } = useTranslation('screens');

  return (
    <StepNavigation
      variant="text"
      current={index + 1}
      total={total}
      previousLabel={t('settings.pairing.previousSymbol')}
      nextLabel={t('settings.pairing.nextSymbol')}
      positionLabel={t('settings.pairing.symbolPosition', { index: index + 1, total })}
      onPrevious={() => { onChange(index - 1); }}
      onNext={() => { onChange(index + 1); }}
    />
  );
};

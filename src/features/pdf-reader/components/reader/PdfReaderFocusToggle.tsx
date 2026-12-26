import { FocusLink } from '@dopamindlabs/writer-ui/FocusLink';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * The reader's focus toggle: always present in the topbar's trailing slot, it
 * flips `?focus=1` on the current media route. Focus mode hides the surrounding
 * chrome (space rail, thumbnails, side panels) so the page owns the room; the
 * toggle itself stays visible so focus is always reversible from the same spot.
 * A link, not a button, because it is a navigation to the same route with the
 * flag toggled — so a reload holds the focused state.
 */
export const PdfReaderFocusToggle = () => {
  const { t } = useTranslation('screens');
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const focused = searchParams.get('focus') === '1';

  const next = new URLSearchParams(searchParams);
  if (focused) next.delete('focus');
  else next.set('focus', '1');
  const qs = next.toString();
  const to = `${location.pathname}${qs ? `?${qs}` : ''}`;

  const label = focused ? t('pdfReader.focus.exit') : t('pdfReader.focus.enter');
  return <FocusLink to={to} focused={focused} label={label} testId="pdf-focus-toggle" />;
};

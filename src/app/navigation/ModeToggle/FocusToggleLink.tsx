import { FocusLink } from '@dopamindlabs/writer-ui/FocusLink';
import { useTranslation } from 'react-i18next';
import { formatChord } from '@dopamindlabs/writer-ui/formatChord';

interface FocusToggleLinkProps {
  to: string;
  focused: boolean;
}

export const FocusToggleLink = ({ to, focused }: FocusToggleLinkProps) => {
  const { t } = useTranslation('chrome');
  // The handler in FocusToggle accepts either modifier; the hint names the one
  // this platform uses.
  const shortcut = formatChord('mod+\\');
  const tooltip = t(focused ? 'topbar.focusTitleNormal' : 'topbar.focusTitleFocus', { shortcut });
  return (
    <FocusLink
      testId="focus-toggle"
      to={to}
      focused={focused}
      label={t(focused ? 'topbar.exitFocus' : 'topbar.enterFocus')}
      title={focused ? undefined : tooltip}
      tooltip={tooltip}
    />
  );
};

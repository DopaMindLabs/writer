import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/app/i18n';
import { CitationTypeSelect } from './CitationTypeSelect';

it('keeps the selected citation type when the language changes', async () => {
  const language = i18n.cloneInstance({ lng: 'en' });
  const user = userEvent.setup();
  render(
    <I18nextProvider i18n={language}>
      <CitationTypeSelect label="Type" />
    </I18nextProvider>,
  );
  const picker = screen.getByRole('combobox', { name: 'Type' });
  await user.selectOptions(picker, 'misc');
  expect(picker).toHaveDisplayValue('Misc');

  await act(async () => { await language.changeLanguage('es'); });
  expect(picker).toHaveDisplayValue('Otro');
  expect(picker).toHaveValue('misc');
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguagePicker } from './LanguagePicker';

it('uses the languages and selection provided by the host', async () => {
  const onChange = vi.fn();
  render(
    <LanguagePicker
      ariaLabel="Language"
      languages={['en', 'fr']}
      value="fr"
      onChange={onChange}
    />,
  );
  const picker = screen.getByRole('combobox', { name: 'Language' });
  expect(screen.getAllByRole('option')).toHaveLength(2);
  expect(picker).toHaveDisplayValue('français (French)');
  await userEvent.selectOptions(picker, 'en');
  expect(onChange).toHaveBeenCalledWith('en');
  expect(picker).toHaveValue('fr');
});

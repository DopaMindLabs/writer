import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/app/i18n';
import { SplitRightHeader } from './SplitRightHeader';

it('labels an open PDF as the library while retaining its deep link', () => {
  render(
    <I18nextProvider i18n={i18n.cloneInstance({ lng: 'es' })}>
      <SplitRightHeader candidates={[]} withParam="media:paper" onPickRight={vi.fn()} />
    </I18nextProvider>,
  );
  const picker = screen.getByRole('combobox', { name: 'Documento del panel derecho' });
  expect(picker).toHaveDisplayValue('Biblioteca');
  expect(picker).toHaveValue('media:paper');
  expect(screen.getByRole('option', { name: '(sin otros documentos)' })).toHaveValue('');
});

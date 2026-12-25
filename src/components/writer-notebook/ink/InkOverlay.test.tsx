import { fireEvent, render, screen } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { InkOverlay } from './InkOverlay';

it('announces palm rejection while a pen is down and exposes large tablet targets', () => {
  render(<InkOverlay api={inkController()} pen tablet />);
  expect(screen.getByRole('status')).toHaveTextContent('Pen down · touches ignored');
  expect(screen.getByRole('button', { name: 'Pen, default colour' })).toHaveClass('h-11', 'w-11');
  expect(screen.getByRole('button', { name: 'Pen colour, width and opacity' })).toBeEnabled();
  expect(screen.queryByRole('button', { name: 'Hand' })).toBeNull();
});

it('deletes only the current selection even with other strokes in the drawing', () => {
  const api = inkController({ selection: ['selected'] });
  const original = api.getDocument();
  const doc = { ...original, strokes: [...original.strokes, { ...original.strokes[0], id: 'selected' }] };
  api.getDocument = () => doc;
  render(<InkOverlay api={api} pen={false} tablet={false} />);
  expect(screen.getByRole('group', { name: '1 stroke' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  expect(api.deleteSelection).toHaveBeenCalledOnce();
});

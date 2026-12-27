import { fireEvent, render, screen } from '@/test/test-utils';
import { NotebookToolbar } from './NotebookToolbar';

describe('NotebookToolbar', () => {
  it('keeps camera capture and multi-photo picking as separate inputs', () => {
    render(<NotebookToolbar onFiles={vi.fn()} disabled={false} />);
    expect(screen.getByTestId('notebook-choose-photos-input')).toHaveAttribute('multiple');
    expect(screen.getByTestId('notebook-take-photo-input')).toHaveAttribute('capture', 'environment');
    expect(screen.getByTestId('notebook-take-photo-input')).not.toHaveAttribute('multiple');
  });

  it('preserves picker order when handing files to the importer', () => {
    const onFiles = vi.fn();
    render(<NotebookToolbar onFiles={onFiles} disabled={false} />);
    const first = new File(['a'], 'page-a.jpg', { type: 'image/jpeg' });
    const second = new File(['b'], 'page-b.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByTestId('notebook-choose-photos-input'), {
      target: { files: [first, second] },
    });
    expect(onFiles).toHaveBeenCalledWith([first, second]);
  });

  it('focuses the choose-photos action when the empty state requests recovery focus', () => {
    render(<NotebookToolbar onFiles={vi.fn()} disabled={false} focusChoose />);
    expect(screen.getByRole('button', { name: 'Choose photos' })).toHaveFocus();
  });
});

it('offers a blank page beside photo import with the same capacity guard', () => {
  const onBlank = vi.fn();
  const view = render(<NotebookToolbar onFiles={vi.fn()} onBlank={onBlank} disabled={false} />);
  fireEvent.click(screen.getByRole('button', { name: 'Blank page' }));
  expect(onBlank).toHaveBeenCalledOnce();
  view.rerender(<NotebookToolbar onFiles={vi.fn()} onBlank={onBlank} disabled />);
  expect(screen.getByRole('button', { name: 'Blank page' })).toBeDisabled();
});

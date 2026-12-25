import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { NotebookPageControls } from './NotebookPageControls';

describe('NotebookPageControls', () => {
  it('shows page position and invokes previous/next navigation', async () => {
    const user = userEvent.setup();
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(
      <NotebookPageControls
        pageNumber={2}
        totalPages={3}
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledOnce();
  });

  it('disables navigation at the ends', () => {
    render(
      <NotebookPageControls pageNumber={1} totalPages={1} onPrevious={vi.fn()} onNext={vi.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });
});

it('offers a labelled toggle even in an empty folder without inventing a page number', async () => {
  const user = userEvent.setup();
  const toggle = vi.fn();
  render(<NotebookPageControls pageNumber={0} totalPages={0} strip={{ visible: false, toggle }}
    folderName="Lecture notes" onPrevious={vi.fn()} onNext={vi.fn()} />);
  expect(screen.getByText('Lecture notes')).toBeVisible();
  expect(screen.queryByText(/Page 0/)).toBeNull();
  expect(screen.queryByRole('button', { name: 'Previous page' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Next page' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Page thumbnails', pressed: false }));
  expect(toggle).toHaveBeenCalledOnce();
});

import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { NotebookPageThumbnail } from './NotebookPageThumbnail';

const image = new Blob(['page'], { type: 'image/webp' });

describe('NotebookPageThumbnail', () => {
  it('exposes the page number and current page state', () => {
    render(
      <NotebookPageThumbnail
        blob={image}
        pageNumber={2}
        selected
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });

  it('selects the page from its button', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <NotebookPageThumbnail
        blob={image}
        pageNumber={1}
        selected={false}
        onSelect={onSelect}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it.each(['grid', 'ruled'] as const)('shows %s guides and restores focus on a blank page', (guide) => {
    const ink = { id: 'p', notebookId: 'n', order: 0, createdAt: 1, updatedAt: 1, kind: 'ink' as const, guide };
    render(<NotebookPageThumbnail ink={ink} pageNumber={1} selected focusWhenSelected onSelect={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Page 1' });
    expect(button).toHaveFocus();
    const background = button.querySelector<HTMLSpanElement>('span[aria-hidden]')?.style.backgroundImage;
    expect(background?.match(/linear-gradient/g)).toHaveLength(guide === 'grid' ? 2 : 1);
  });
});

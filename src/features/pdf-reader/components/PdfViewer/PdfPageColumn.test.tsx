import { describe, it, expect, vi } from 'vitest';

vi.mock('react-pdf', async () => {
  const React = await import('react');
  return {
    Page: ({ pageNumber, scale }: { pageNumber: number; scale: number }) =>
      React.createElement('canvas', {
        'data-testid': 'fake-page',
        'data-page': pageNumber,
        'data-scale': scale,
      }),
  };
});

import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { PdfPageColumn } from '@dopamindlabs/writer-pdf';

describe('PdfPageColumn', () => {
  it('renders one wrapper per page in document order', () => {
    renderWithProviders(<PdfPageColumn numPages={3} scale={1} />);
    const wrappers = screen.getAllByTestId('pdf-page');
    expect(wrappers).toHaveLength(3);
    expect(wrappers.map((w) => w.getAttribute('data-page-number'))).toEqual(['1', '2', '3']);
  });

  it('keeps distant jump targets without allocating a canvas for every page', () => {
    renderWithProviders(<PdfPageColumn numPages={300} scale={2} />);
    expect(screen.getAllByTestId('pdf-page')).toHaveLength(300);
    expect(screen.getAllByTestId('fake-page').length).toBeLessThan(6);
  });

  it('renders nothing before the page count is known', () => {
    renderWithProviders(<PdfPageColumn numPages={0} scale={1} />);
    expect(screen.queryByTestId('pdf-page')).not.toBeInTheDocument();
  });

  it('passes the scale through to every page', () => {
    renderWithProviders(<PdfPageColumn numPages={2} scale={1.25} />);
    expect(
      screen.getAllByTestId('fake-page').every((p) => p.getAttribute('data-scale') === '1.25'),
    ).toBe(true);
  });

  it('renders the overlay slot on each page', () => {
    renderWithProviders(
      <PdfPageColumn
        numPages={2}
        scale={1}
        pageOverlay={(page) => <span data-testid={`ov-${String(page)}`}>ov {page}</span>}
      />,
    );
    expect(screen.getByTestId('ov-1')).toHaveTextContent('ov 1');
    expect(screen.getByTestId('ov-2')).toHaveTextContent('ov 2');
  });

  it('reports each page element for geometry', () => {
    const onPageElement = vi.fn();
    renderWithProviders(
      <PdfPageColumn numPages={2} scale={1} onPageElement={onPageElement} />,
    );
    expect(onPageElement).toHaveBeenCalledWith(1, expect.any(HTMLElement));
    expect(onPageElement).toHaveBeenCalledWith(2, expect.any(HTMLElement));
  });
});

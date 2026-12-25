import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen, fireEvent } from '@/shared/testing/test-utils';
import userEvent from '@testing-library/user-event';
import { PdfPager } from './PdfPager';

describe('PdfPager', () => {
  it('shows the readout and navigates', () => {
    const onPrev = vi.fn();
    const onNext = vi.fn();
    renderWithProviders(
      <PdfPager pageNumber={2} numPages={5} onPrev={onPrev} onNext={onNext} />,
    );
    expect(screen.getByTestId('pdf-pager')).toHaveTextContent('2 / 5');
    fireEvent.click(screen.getByTestId('pdf-pager-next'));
    fireEvent.click(screen.getByTestId('pdf-pager-prev'));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrev).toHaveBeenCalledTimes(1);
  });

  it('disables prev on the first page', () => {
    renderWithProviders(
      <PdfPager pageNumber={1} numPages={5} onPrev={vi.fn()} onNext={vi.fn()} />,
    );
    expect(screen.getByTestId('pdf-pager-prev')).toBeDisabled();
    expect(screen.getByTestId('pdf-pager-next')).toBeEnabled();
  });

  it('disables next on the last page', () => {
    renderWithProviders(
      <PdfPager pageNumber={5} numPages={5} onPrev={vi.fn()} onNext={vi.fn()} />,
    );
    expect(screen.getByTestId('pdf-pager-next')).toBeDisabled();
    expect(screen.getByTestId('pdf-pager-prev')).toBeEnabled();
  });
});

describe('PdfPager in the thumbnail rail', () => {
  it('reads the current page over the total', () => {
    renderWithProviders(
      <PdfPager placement="footer" pageNumber={3} numPages={10} onPrev={vi.fn()} onNext={vi.fn()} />,
    );
    expect(screen.getByTestId('pdf-thumb-pager')).toHaveTextContent('3 / 10');
  });

  it('steps through pages and disables the ends', async () => {
    const onPrev = vi.fn();
    const onNext = vi.fn();
    renderWithProviders(
      <PdfPager placement="footer" pageNumber={2} numPages={3} onPrev={onPrev} onNext={onNext} />,
    );
    await userEvent.click(screen.getByTestId('pdf-thumb-pager-prev'));
    await userEvent.click(screen.getByTestId('pdf-thumb-pager-next'));
    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('disables prev on the first page and next on the last', () => {
    const { rerender } = renderWithProviders(
      <PdfPager placement="footer" pageNumber={1} numPages={3} onPrev={vi.fn()} onNext={vi.fn()} />,
    );
    expect(screen.getByTestId('pdf-thumb-pager-prev')).toBeDisabled();
    rerender(
      <PdfPager placement="footer" pageNumber={3} numPages={3} onPrev={vi.fn()} onNext={vi.fn()} />,
    );
    expect(screen.getByTestId('pdf-thumb-pager-next')).toBeDisabled();
  });
});

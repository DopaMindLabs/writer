import { renderWithProviders, screen } from '@/test/test-utils';
import { TypographyLabel } from './TypographyLabel';

describe('TypographyLabel', () => {
  it('renders a p element in the caption voice', () => {
    renderWithProviders(<TypographyLabel>label</TypographyLabel>);
    const el = screen.getByText('label');
    expect(el.tagName).toBe('P');
    expect(el).toHaveClass(
      'font-sans',
      'text-[12px]',
      'text-ink-3',
    );
  });

  it('renders through to the child tag when asChild is set', () => {
    renderWithProviders(
      <TypographyLabel asChild>
        <h3>section</h3>
      </TypographyLabel>,
    );
    const el = screen.getByText('section');
    expect(el.tagName).toBe('H3');
    expect(el).toHaveClass('font-sans');
  });

  it('merges custom className', () => {
    renderWithProviders(
      <TypographyLabel className="mt-1 text-ink-4">x</TypographyLabel>,
    );
    expect(screen.getByText('x')).toHaveClass('mt-1', 'text-ink-4');
  });

  it('forwards ref', () => {
    const ref = { current: null as HTMLParagraphElement | null };
    renderWithProviders(<TypographyLabel ref={ref}>Ref</TypographyLabel>);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('P');
  });

  describe('snapshot', () => {
    it('should match the snapshot with and without asChild', () => {
      const { container } = renderWithProviders(
        <div>
          <TypographyLabel>Default</TypographyLabel>
          <TypographyLabel asChild>
            <h3>As child</h3>
          </TypographyLabel>
        </div>,
      );
      expect(container).toMatchSnapshot();
    });
  });
});

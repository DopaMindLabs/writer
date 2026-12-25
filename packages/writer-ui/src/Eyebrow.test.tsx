import { render, screen } from '@testing-library/react';
import { Eyebrow } from './Eyebrow';

describe('Eyebrow', () => {
  it('renders each tone', () => {
    const { container } = render(
      <div>
        <Eyebrow>filed · serial fiction</Eyebrow>
        <Eyebrow>ch. 7 of 14</Eyebrow>
        <Eyebrow tone="ink2">
          micro-meta
        </Eyebrow>
        <Eyebrow tone="ink4">faint count</Eyebrow>
      </div>,
    );
    expect(container).toMatchSnapshot();
  });

  it('names no colour under the inherit tone, so a parent state owns it', () => {
    render(
      <div className="text-danger">
        <Eyebrow tone="inherit">owned by the parent</Eyebrow>
      </div>,
    );
    const label = screen.getByText('owned by the parent');
    expect(label).toHaveClass('font-sans');
    expect(label.className).not.toMatch(/\btext-ink(-[234])?\b/);
  });

  it('renders the full-strength ink tone', () => {
    render(<Eyebrow tone="ink">full strength</Eyebrow>);
    expect(screen.getByText('full strength')).toHaveClass('text-ink');
  });

  it('applies eyebrow styling to the child element when asChild is set', () => {
    render(
      <table>
        <thead>
          <tr>
            <Eyebrow asChild tone="ink3">
              <th>when</th>
            </Eyebrow>
          </tr>
        </thead>
      </table>,
    );
    const cell = screen.getByText('when');
    expect(cell.tagName).toBe('TH');
    expect(cell).toHaveClass('font-sans', 'text-[12px]', 'text-ink-3');
  });
});

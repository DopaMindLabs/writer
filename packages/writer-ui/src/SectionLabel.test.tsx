import { render, screen } from '@testing-library/react';
import { SectionLabel } from './SectionLabel';

describe('SectionLabel', () => {
  it('renders the label in the caption voice', () => {
    render(<SectionLabel>Appearance</SectionLabel>);
    expect(screen.getByText('Appearance')).toHaveClass('font-sans');
  });

  it('defaults to 12 px in ink-3', () => {
    render(<SectionLabel>Writing</SectionLabel>);
    const label = screen.getByText('Writing');
    expect(label).toHaveClass('text-[12px]', 'text-ink-3');
  });

  it('supports the ink-4 tone', () => {
    render(
      <SectionLabel tone="ink4">
        More
      </SectionLabel>,
    );
    const label = screen.getByText('More');
    expect(label).toHaveClass('text-ink-4');
  });

  it('renders as a div by default', () => {
    render(<SectionLabel>Data</SectionLabel>);
    expect(screen.getByText('Data').tagName).toBe('DIV');
  });

  it('adopts the child element via asChild', () => {
    render(
      <SectionLabel asChild>
        <h2>Account</h2>
      </SectionLabel>,
    );
    const heading = screen.getByRole('heading', { name: 'Account' });
    expect(heading.tagName).toBe('H2');
    expect(heading).toHaveClass('font-sans');
  });
});

import { render, screen } from '@testing-library/react';
import { StatusGlyph } from './StatusGlyph';

describe('StatusGlyph', () => {
  it('renders the label with the role colour and an icon', () => {
    const { container } = render(<StatusGlyph kind="error">failed</StatusGlyph>);
    const label = screen.getByText('failed');
    expect(label.parentElement).toHaveClass('text-danger');
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('uses the success token for the success role', () => {
    render(<StatusGlyph kind="success">saved</StatusGlyph>);
    expect(screen.getByText('saved').parentElement).toHaveClass('text-success');
  });

  it('colours the icon with the base step, not the text step', () => {
    const { container } = render(<StatusGlyph kind="warning">unsaved</StatusGlyph>);
    expect(container.querySelector('svg')).toHaveClass('text-warning-base');
    expect(screen.getByText('unsaved').parentElement).toHaveClass('text-warning');
  });

  it('reads as a caption by default', () => {
    render(<StatusGlyph kind="info">noticed</StatusGlyph>);
    expect(screen.getByText('noticed').parentElement).toHaveClass(
      'font-sans',
      'text-[12px]',
    );
  });

  it('renders the larger label size', () => {
    render(
      <StatusGlyph kind="info" size="label">
        noticed
      </StatusGlyph>,
    );
    expect(screen.getByText('noticed').parentElement).toHaveClass('text-[13px]');
  });

  it('forwards arbitrary attributes (e.g. role="alert")', () => {
    render(
      <StatusGlyph kind="error" role="alert">
        boom
      </StatusGlyph>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('boom');
  });

  describe('snapshot', () => {
    it('should match the snapshot across kinds and sizes', () => {
      const { container } = render(
        <div>
          <StatusGlyph kind="error">failed</StatusGlyph>
          <StatusGlyph kind="warning">warning</StatusGlyph>
          <StatusGlyph kind="success">saved</StatusGlyph>
          <StatusGlyph kind="info">noticed</StatusGlyph>
          <StatusGlyph kind="info" size="label">
            sans label
          </StatusGlyph>
        </div>,
      );
      expect(container).toMatchSnapshot();
    });
  });
});

import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { Slider } from './Slider';

const props = {
  label: 'Width', min: 8, max: 36, step: 1, value: 22, readout: '22 px', valueText: '22 pixels',
};

it('links the visible label to a focusable slider and announces the controlled value and limits', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const { rerender } = render(<Slider {...props} onChange={onChange} />);
  const slider = screen.getByRole('slider', { name: 'Width' });
  await user.tab();
  expect(slider).toHaveFocus();
  expect(slider).toHaveAttribute('aria-valuemin', '8');
  expect(slider).toHaveAttribute('aria-valuemax', '36');
  expect(slider).toHaveAttribute('aria-valuenow', '22');
  expect(slider).toHaveAttribute('aria-valuetext', '22 pixels');
  expect(screen.getByText('22 px')).toBeVisible();
  rerender(<Slider {...props} value={12} readout="12 px" valueText="12 pixels" onChange={onChange} />);
  expect(slider).toHaveAttribute('aria-valuenow', '12');
  expect(slider).toHaveAttribute('aria-valuetext', '12 pixels');
  expect(screen.getByText('12 px')).toBeVisible();
  expect(onChange).not.toHaveBeenCalled();
});

it.each([
  ['ArrowRight', 23], ['ArrowUp', 23], ['ArrowLeft', 21], ['ArrowDown', 21],
  ['PageUp', 32], ['PageDown', 12], ['Home', 8], ['End', 36],
])('adjusts width with %s', async (key, value) => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Slider {...props} onChange={onChange} />);
  await user.tab();
  await user.keyboard('{' + key + '}');
  expect(onChange).toHaveBeenCalledExactlyOnceWith(value);
});

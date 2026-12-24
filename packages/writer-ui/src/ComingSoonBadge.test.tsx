import { render, screen } from '@testing-library/react';
import { ComingSoonBadge } from './ComingSoonBadge';

it('renders a host-defined label with custom styling', () => {
  render(<ComingSoonBadge label="In development" className="ml-1" />);
  expect(screen.getByText('In development')).toHaveClass('ml-1', 'bg-paper-2');
});

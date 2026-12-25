import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { sampleSpace } from '@/shared/testing/fixtures/fixtures';
import { SpaceMenu } from './SpaceMenu';

describe('SpaceMenu', () => {
  it('opens the named space menu from its trigger and handles Rename', async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    renderWithProviders(<SpaceMenu space={sampleSpace} onRename={onRename} />);
    const trigger = screen.getByTestId('sidebar-space-menu-trigger');
    expect(trigger).toHaveAccessibleName('Open space menu');
    expect(screen.queryByTestId('space-menu-popover')).not.toBeInTheDocument();

    await user.click(trigger);
    const popover = await screen.findByTestId('space-menu-popover');
    expect(popover).toHaveTextContent(sampleSpace.name);

    await user.click(screen.getByTestId('space-menu-popover-rename'));
    expect(onRename).toHaveBeenCalledOnce();
  });
});

import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { seedMultipleSpaces } from '@/shared/testing/fixtures/fixtures';
import { APP_VERSION_LABEL } from '@/core/config/version';
import { SpaceRail } from './SpaceRail';

describe('SpaceRail', () => {
  beforeEach(seedMultipleSpaces);

  it('renders rail with seeded spaces and active highlight', async () => {
    const { container, findByText } = renderWithProviders(
      <SpaceRail activeSpaceId="s2" />,
    );
    await findByText('BBB');
    expect(container).toMatchSnapshot();
  });

  it('renders non-active shared-space dot when the active space is different', async () => {
    const { container } = renderWithProviders(<SpaceRail activeSpaceId="s1" />);
    await screen.findByText('BBB');

    const sharedLink = container.querySelector(
      'a[href="/s/s2"]',
    );
    expect(sharedLink).not.toBeNull();
    const dot = sharedLink!.querySelector('span');
    expect(dot).not.toBeNull();
    expect(dot!.className).toContain('bg-ink');
  });

  it('renders without crashing when no space is active', async () => {
    renderWithProviders(<SpaceRail activeSpaceId={null} />);
    expect(await screen.findByRole('link', { name: /^AAA$/ })).toBeInTheDocument();
  });

  it('shows the version label in the alpha chip and its tooltip on focus', async () => {
    renderWithProviders(<SpaceRail activeSpaceId="s1" />);
    const user = userEvent.setup();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
    await user.tab();
    expect(document.activeElement).toHaveTextContent(APP_VERSION_LABEL);
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent(/pre-release build/i);
    expect(tooltip).toHaveTextContent(`Version ${APP_VERSION_LABEL}`);
  });

  it('exposes a Quick Settings trigger at the bottom of the rail', async () => {
    renderWithProviders(<SpaceRail activeSpaceId="s1" />);
    expect(
      await screen.findByRole('button', { name: /LIpsum Writer/i }),
    ).toBeInTheDocument();
  });

  it('opens the Quick Settings popover with the theme picker when the trigger is clicked', async () => {
    renderWithProviders(<SpaceRail activeSpaceId="s1" />);
    await userEvent.click(
      await screen.findByRole('button', { name: /LIpsum Writer/i }),
    );
    expect(await screen.findByTestId('quick-settings-popover')).toBeInTheDocument();
    expect(screen.getByText(/^quick settings$/i)).toBeInTheDocument();
    expect(screen.getByText(/^theme$/i)).toBeInTheDocument();
    expect(
      screen.getByRole('switch', { name: /focus mode/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/universal settings/i)).toBeInTheDocument();
  });
});

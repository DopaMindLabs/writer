import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import i18n from '@/app/i18n';
import { RouteName, routes } from '@/app/routes/routes';
import { SettingsScreen } from './SettingsScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Settings',
  component: SettingsScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.Settings,
    route: routes.settings(),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof SettingsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Preferences: Story = { parameters: { route: routes.settings('general') } };

export const Typography: Story = { parameters: { route: routes.settings('typography') } };

export const Editor: Story = { parameters: { route: routes.settings('editor') } };

export const DocInspector: Story = { parameters: { route: routes.settings('docInspector') } };

export const Accessibility: Story = { parameters: { route: routes.settings('accessibility') } };

export const AccessibilityWithPreferences: Story = {
  ...Accessibility,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const root = canvasElement.ownerDocument.documentElement;
    const t = i18n.getFixedT(null, 'screens', 'settings.accessibility');
    const sizes = within(canvas.getByRole('group', { name: t('textSize.label') }));
    const spacing = within(canvas.getByRole('group', { name: t('lineSpacing.label') }));

    await userEvent.click(canvas.getByRole('radio', { name: t('motion.reduced') }));
    await userEvent.click(sizes.getByRole('button', { name: t('textSize.lg') }));
    await userEvent.click(spacing.getByRole('button', { name: t('lineSpacing.loose') }));
    await userEvent.click(canvas.getByRole('switch', { name: t('linkUnderline.label') }));
    await userEvent.click(canvas.getByRole('switch', { name: t('focus.label') }));

    await expect(root).toHaveAttribute('data-motion', 'reduced');
    await expect(root).toHaveAttribute('data-text-scale', 'lg');
    await expect(root).toHaveAttribute('data-line-spacing', 'loose');
    await expect(root).toHaveAttribute('data-link-underline', 'always');
    await expect(root).toHaveAttribute('data-focus', 'enhanced');
  },
};

export const Shortcuts: Story = { parameters: { route: routes.settings('shortcuts') } };

export const Writing: Story = { parameters: { route: routes.settings('palettes') } };

export const Data: Story = { parameters: { route: routes.settings('backups') } };

export const Profile: Story = { parameters: { route: routes.settings('profile') } };

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };

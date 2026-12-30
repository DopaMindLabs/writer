import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent } from 'storybook/test';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { CitationsScreen } from './CitationsScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Citations',
  component: CitationsScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.Citations,
    route: routes.citations(HOLLOWMERE.spaceId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof CitationsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {};

export const OneOpen: Story = {
  play: async ({ canvas }) => {
    await userEvent.click((await canvas.findAllByText('Development as a dynamic system'))[0]);
  },
};

export const Editing: Story = {
  play: async ({ canvas }) => {
    await userEvent.click((await canvas.findAllByText('Development as a dynamic system'))[0]);
    await userEvent.click(await canvas.findByRole('button', { name: 'Edit' }));
    await canvas.findByRole('button', { name: 'Save' });
  },
};

export const SeveralSelected: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      await canvas.findByRole('checkbox', { name: 'Select citation smith2003' }),
    );
    await userEvent.click(
      await canvas.findByRole('checkbox', { name: 'Select citation clark2013' }),
    );
    await canvas.findByTestId('citations-bulk-bar');
  },
};

export const Adding: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByTestId('citations-add-toggle'));
    await canvas.findByTestId('citations-manual-add');
  },
};

export const Empty: Story = { parameters: { seed: 'hollowmereEmpty' } };

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };

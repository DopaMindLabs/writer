import type { Meta, StoryObj } from '@storybook/react-vite';
import { GeneralPlaceholder } from './global/GeneralPlaceholder';
import { AppearancePlaceholder } from './global/AppearancePlaceholder';
import { TypographyPlaceholder } from './global/TypographyPlaceholder';
import { ShortcutsPlaceholder } from './global/ShortcutsPlaceholder';
import { TemplatesPlaceholder } from './global/TemplatesPlaceholder';
import { PalettesPlaceholder } from './global/PalettesPlaceholder';
import { CitationsPlaceholder } from './global/CitationsPlaceholder';
import { AnnotationPlaceholder } from './global/AnnotationPlaceholder';
import { ExportPlaceholder } from './global/ExportPlaceholder';
import { DataPlaceholder } from './global/DataPlaceholder';
import { BackupsPlaceholder } from './global/BackupsPlaceholder';

const meta = {
  title: 'Settings/Placeholders/GlobalSettingsPlaceholders',
  component: GeneralPlaceholder,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="max-w-[880px] p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GeneralPlaceholder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const General: Story = {};
export const Appearance: Story = { render: () => <AppearancePlaceholder /> };
export const Typography: Story = { render: () => <TypographyPlaceholder /> };
export const Shortcuts: Story = { render: () => <ShortcutsPlaceholder /> };
export const Templates: Story = { render: () => <TemplatesPlaceholder /> };
export const Palettes: Story = { render: () => <PalettesPlaceholder /> };
export const Citations: Story = { render: () => <CitationsPlaceholder /> };
export const Annotation: Story = { render: () => <AnnotationPlaceholder /> };
export const Export: Story = { render: () => <ExportPlaceholder /> };
export const Data: Story = { render: () => <DataPlaceholder /> };
export const Backups: Story = { render: () => <BackupsPlaceholder /> };

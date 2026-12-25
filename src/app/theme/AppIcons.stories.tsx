import type { Meta, StoryObj } from '@storybook/react-vite';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

const APPS = [
  { file: 'writer', name: 'LIpsum Writer' },
  { file: 'notebook', name: 'LIpsum Notebook' },
  { file: 'paper', name: 'LIpsum Paper' },
  { file: 'pdf', name: 'LIpsum PDF' },
] as const;

const SIZES = [128, 64, 48, 32] as const;

/**
 * Launcher icons for the LIpsum apps. The files are the masters in
 * `docs/designs/writer-app/icons`, served by `.storybook/main.ts`.
 */
const meta = {
  title: 'Foundations/AppIcons',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Suite: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {APPS.map(({ file, name }) => (
        <figure key={file} className="flex flex-col gap-3">
          <img
            src={`app-icons/${file}.svg`}
            alt=""
            className="size-32 border border-rule"
          />
          <Eyebrow asChild>
            <figcaption>{name}</figcaption>
          </Eyebrow>
        </figure>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {APPS.map(({ file, name }) => (
        <div key={file} className="flex items-end gap-6">
          {SIZES.map((size) => (
            <img
              key={size}
              src={`app-icons/${file}.svg`}
              alt={`${name}, ${size} px`}
              width={size}
              height={size}
              className="border border-rule"
            />
          ))}
        </div>
      ))}
    </div>
  ),
};

/** The Android files, cropped to the circle a launcher may apply. */
export const AndroidMask: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {APPS.map(({ file, name }) => (
        <img
          key={file}
          src={`app-icons/${file}-maskable.svg`}
          alt={name}
          className="size-32 rounded-full border border-rule"
        />
      ))}
    </div>
  ),
};

/** The single-colour files Android tints to match the wallpaper. */
export const OneColour: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {APPS.map(({ file, name }) => (
        <img
          key={file}
          src={`app-icons/${file}-monochrome.svg`}
          alt={name}
          className="size-32 bg-white"
        />
      ))}
    </div>
  ),
};

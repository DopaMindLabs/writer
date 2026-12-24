import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { LanguagePicker, type LanguagePickerProps } from './LanguagePicker';

const ControlledPicker = ({ value, onChange, ...props }: LanguagePickerProps) => {
  const [language, setLanguage] = useState(value);
  return (
    <LanguagePicker
      {...props}
      value={language}
      onChange={(code) => {
        setLanguage(code);
        onChange(code);
      }}
    />
  );
};

const meta = {
  title: 'Forms/LanguagePicker',
  component: LanguagePicker,
  args: {
    ariaLabel: 'Language',
    languages: ['en', 'fr', 'es', 'ja'],
    value: 'en',
    onChange: fn(),
  },
} satisfies Meta<typeof LanguagePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: ControlledPicker };

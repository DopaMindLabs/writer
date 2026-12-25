import type { Meta, StoryObj } from '@storybook/react-vite';
import { mocked } from 'storybook/test';
import { CloudDeviceList } from './CloudDeviceList';
import { useDeviceList, type DeviceList } from './useDeviceList';

const JOINED_AT = new Date('2026-03-12T10:00:00Z').getTime();
const DAY_MS = 24 * 60 * 60 * 1000;

const NO_DEVICES: DeviceList = { entries: [], used: 0, limit: 4 };

const TWO_DEVICES: DeviceList = {
  entries: [
    {
      id: 'device-1',
      joinedAt: JOINED_AT,
      lastSeenAt: JOINED_AT + 9 * DAY_MS,
      isThisDevice: true,
      isStale: false,
    },
    {
      id: 'device-2',
      joinedAt: JOINED_AT + DAY_MS,
      lastSeenAt: JOINED_AT + 8 * DAY_MS,
      isThisDevice: false,
      isStale: false,
    },
  ],
  used: 2,
  limit: 4,
};

const meta = {
  tags: ['!autodocs'],
  title: 'Settings/Cloud/CloudDeviceList',
  component: CloudDeviceList,
  args: { onSignOut: () => undefined },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CloudDeviceList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  beforeEach: () => {
    mocked(useDeviceList).mockReturnValue(NO_DEVICES);
  },
};

export const TwoDevices: Story = {
  beforeEach: () => {
    mocked(useDeviceList).mockReturnValue(TWO_DEVICES);
  },
};

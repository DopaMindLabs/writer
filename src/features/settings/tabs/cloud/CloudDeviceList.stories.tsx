import type { Meta, StoryObj } from '@storybook/react-vite';
import { mocked } from 'storybook/test';
import { CloudDeviceList } from './CloudDeviceList';
import { useDeviceList, type DeviceList } from './useDeviceList';

const JOINED = new Date('2026-03-12T10:00:00Z').getTime();
const DAY = 24 * 60 * 60 * 1000;

const EMPTY: DeviceList = { entries: [], used: 0, limit: 4 };

const TWO_DEVICES: DeviceList = {
  entries: [
    {
      id: 'device-1',
      joinedAt: JOINED,
      lastSeenAt: JOINED + 9 * DAY,
      isThisDevice: true,
      isStale: false,
    },
    {
      id: 'device-2',
      joinedAt: JOINED + DAY,
      lastSeenAt: JOINED + 8 * DAY,
      isThisDevice: false,
      isStale: false,
    },
  ],
  used: 2,
  limit: 4,
};

/**
 * The list reads the account's device registry through `useDeviceList`. That table
 * exists only in a cloud build, so each story supplies the registry it shows.
 */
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
    mocked(useDeviceList).mockReturnValue(EMPTY);
  },
};

export const TwoDevices: Story = {
  beforeEach: () => {
    mocked(useDeviceList).mockReturnValue(TWO_DEVICES);
  },
};

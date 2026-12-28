import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { PrivacyScreen } from './PrivacyScreen';

const meta: Meta<typeof PrivacyScreen> = {
  title: 'Screens/PrivacyScreen',
  component: PrivacyScreen,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <AppLayout hideFooter>
      <PrivacyScreen {...args} />
    </AppLayout>
  ),
  args: {
    onBack: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof PrivacyScreen>;

export const Default: Story = {};

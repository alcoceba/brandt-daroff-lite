import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { SplashScreen } from './SplashScreen';

const meta: Meta<typeof SplashScreen> = {
  title: 'Screens/SplashScreen',
  component: SplashScreen,
  parameters: { layout: 'fullscreen' },
  render: () => (
    <AppLayout hideFooter>
      <SplashScreen />
    </AppLayout>
  ),
};

export default meta;
type Story = StoryObj<typeof SplashScreen>;

export const Default: Story = {};

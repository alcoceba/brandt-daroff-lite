import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { WizardScreen } from './WizardScreen';

const meta: Meta<typeof WizardScreen> = {
  title: 'Screens/WizardScreen',
  component: WizardScreen,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <AppLayout hideFooter>
      <WizardScreen {...args} />
    </AppLayout>
  ),
  args: {
    onDone: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof WizardScreen>;

export const Default: Story = {};

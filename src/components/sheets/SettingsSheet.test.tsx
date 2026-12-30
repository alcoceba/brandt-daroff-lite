import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { SettingsSheet } from './SettingsSheet';
import { useTreatmentStore } from '@/store/useTreatmentStore';

describe('SettingsSheet', () => {
  const onClose = vi.fn();
  const onFullReset = vi.fn();
  const onOpenPrivacy = vi.fn();

  beforeEach(() => {
    useTreatmentStore.getState().fullReset();
    vi.clearAllMocks();
  });

  it('does not render when closed', () => {
    render(
      <SettingsSheet
        open={false}
        onClose={onClose}
        onFullReset={onFullReset}
        onOpenPrivacy={onOpenPrivacy}
      />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('toggles sound and vibration and enables/disables test sound', () => {
    render(
      <SettingsSheet
        open
        onClose={onClose}
        onFullReset={onFullReset}
        onOpenPrivacy={onOpenPrivacy}
      />,
    );

    const testBtn = screen.getByRole('button', { name: /settings\.testSound/i });
    expect(testBtn).toBeEnabled();
    fireEvent.click(testBtn);

    const soundSwitch = screen.getByRole('switch', { name: /settings\.sound/i });
    expect(soundSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(soundSwitch);
    expect(useTreatmentStore.getState().settings.sound).toBe(false);
    expect(testBtn).toBeDisabled();

    const vibSwitch = screen.getByRole('switch', { name: /settings\.vibration/i });
    expect(vibSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(vibSwitch);
    expect(useTreatmentStore.getState().settings.vibration).toBe(false);
  });

  it('stacks LanguageSheet, ReconfigureSheet, FeedbackSheet and navigates to Privacy page', () => {
    render(
      <SettingsSheet
        open
        onClose={onClose}
        onFullReset={onFullReset}
        onOpenPrivacy={onOpenPrivacy}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /settings\.language/i }));
    const langDialog = screen.getByRole('dialog', { name: 'language.title' });
    fireEvent.click(within(langDialog).getByRole('button', { name: /Català/i }));
    expect(useTreatmentStore.getState().language).toBe('ca');
    expect(screen.queryByRole('dialog', { name: 'language.title' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /settings\.theme/i }));
    const themeDialog = screen.getByRole('dialog', { name: 'theme.title' });
    fireEvent.click(within(themeDialog).getByRole('button', { name: 'theme.ocean' }));
    expect(useTreatmentStore.getState().theme).toBe('ocean');
    fireEvent.click(within(themeDialog).getByRole('button', { name: 'common.cancel' }));
    expect(screen.queryByRole('dialog', { name: 'theme.title' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /home\.reconfigure/i }));
    const reconfigDialog = screen.getByRole('dialog', { name: 'home.reconfigure' });
    fireEvent.click(within(reconfigDialog).getByRole('button', { name: '45s' }));
    fireEvent.click(within(reconfigDialog).getByRole('button', { name: /wizard\.save/i }));
    expect(useTreatmentStore.getState().config.positionDuration).toBe(45);
    expect(screen.queryByRole('dialog', { name: 'home.reconfigure' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /settings\.installApp/i }));
    const installDialog = screen.getByRole('dialog', { name: 'install.title' });
    fireEvent.click(within(installDialog).getByRole('button', { name: 'common.cancel' }));
    expect(screen.queryByRole('dialog', { name: 'install.title' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /settings\.sendFeedback/i }));
    const feedbackDialog = screen.getByRole('dialog', { name: 'feedback.title' });
    fireEvent.click(within(feedbackDialog).getByRole('button', { name: 'common.cancel' }));
    expect(screen.queryByRole('dialog', { name: 'feedback.title' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /settings\.legal/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onOpenPrivacy).toHaveBeenCalledTimes(1);
  });

  it('triggers full reset after confirmation', () => {
    render(
      <SettingsSheet
        open
        onClose={onClose}
        onFullReset={onFullReset}
        onOpenPrivacy={onOpenPrivacy}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /home\.reset/i }));
    const confirmDialog = screen.getByRole('dialog', { name: 'home.resetTitle' });
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'home.reset' }));
    expect(onFullReset).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

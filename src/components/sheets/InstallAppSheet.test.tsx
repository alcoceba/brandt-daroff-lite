import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { InstallAppSheet } from './InstallAppSheet';
import {
  initPwaInstallListener,
  resetPwaInstallStateForTests,
  type BeforeInstallPromptEvent,
} from '@/utils/pwaInstall';

describe('InstallAppSheet', () => {
  beforeEach(() => {
    resetPwaInstallStateForTests();
  });

  it('does not render when closed', () => {
    render(<InstallAppSheet open={false} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders Android and iOS manual steps and switches tabs cleanly', () => {
    render(<InstallAppSheet open onClose={vi.fn()} />);

    expect(screen.getByRole('dialog', { name: 'install.title' })).toBeInTheDocument();
    expect(screen.getByText('install.androidStep1')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /install\.button/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /iOS/i }));
    expect(screen.getByText('install.iosStep1')).toBeInTheDocument();
  });

  it('shows native install button when beforeinstallprompt is available and switches to installed state on accept', async () => {
    const cleanup = initPwaInstallListener();
    const promptMock = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: promptMock,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    }) as BeforeInstallPromptEvent;

    window.dispatchEvent(event);

    render(<InstallAppSheet open onClose={vi.fn()} />);
    const installBtn = screen.getByRole('button', { name: /install\.button/i });
    expect(installBtn).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(installBtn);
    });

    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText('install.installedTitle')).toBeInTheDocument();

    cleanup();
  });
});

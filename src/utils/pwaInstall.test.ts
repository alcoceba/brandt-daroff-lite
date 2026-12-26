import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  detectInstallPlatform,
  getDeferredPrompt,
  initPwaInstallListener,
  isStandaloneMode,
  resetPwaInstallStateForTests,
  subscribePwaInstall,
  triggerInstallPrompt,
  type BeforeInstallPromptEvent,
} from './pwaInstall';

describe('pwaInstall utilities', () => {
  beforeEach(() => {
    resetPwaInstallStateForTests();
  });

  it('detects ios, android, and desktop platforms accurately', () => {
    expect(detectInstallPlatform({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', maxTouchPoints: 5 })).toBe('ios');
    expect(detectInstallPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 5 })).toBe('ios');
    expect(detectInstallPlatform({ userAgent: 'Mozilla/5.0 (Linux; Android 14)', maxTouchPoints: 5 })).toBe('android');
    expect(detectInstallPlatform({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', maxTouchPoints: 0 })).toBe('desktop');
    expect(detectInstallPlatform(null)).toBe('desktop');
  });

  it('captures beforeinstallprompt, notifies listeners, and handles install acceptance', async () => {
    const listener = vi.fn();
    const unsub = subscribePwaInstall(listener);
    const cleanup = initPwaInstallListener();

    expect(getDeferredPrompt()).toBeNull();
    expect(await triggerInstallPrompt()).toBe('unavailable');

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: promptMock,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    }) as BeforeInstallPromptEvent;

    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(getDeferredPrompt()).toBe(event);
    expect(listener).toHaveBeenCalledTimes(1);

    const outcome = await triggerInstallPrompt();
    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(outcome).toBe('accepted');
    expect(getDeferredPrompt()).toBeNull();
    expect(isStandaloneMode()).toBe(true);

    unsub();
    cleanup();
  });

  it('handles appinstalled event and prompt failure gracefully', async () => {
    const cleanup = initPwaInstallListener();

    const failingEvent = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: vi.fn().mockRejectedValue(new Error('failed')),
      userChoice: Promise.resolve({ outcome: 'dismissed' as const }),
    }) as BeforeInstallPromptEvent;
    window.dispatchEvent(failingEvent);
    expect(await triggerInstallPrompt()).toBe('unavailable');

    window.dispatchEvent(new Event('appinstalled'));
    expect(isStandaloneMode()).toBe(true);
    expect(getDeferredPrompt()).toBeNull();

    cleanup();
  });
});

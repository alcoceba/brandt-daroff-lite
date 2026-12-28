import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeSheet } from './ThemeSheet';
import { THEMES } from '@/constants/themes';

describe('ThemeSheet', () => {
  it('does not render when closed', () => {
    render(
      <ThemeSheet open={false} currentTheme="indigo" onSelect={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders all themes, marks the active theme, and calls onSelect without closing', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();

    render(
      <ThemeSheet open currentTheme="indigo" onSelect={onSelect} onClose={onClose} />,
    );

    const dialog = screen.getByRole('dialog', { name: 'theme.title' });
    expect(dialog).toBeInTheDocument();

    for (const item of THEMES) {
      const btn = screen.getByRole('button', { name: item.labelKey });
      expect(btn).toHaveAttribute('aria-pressed', item.id === 'indigo' ? 'true' : 'false');
    }

    fireEvent.click(screen.getByRole('button', { name: 'theme.emerald' }));
    expect(onSelect).toHaveBeenCalledWith('emerald');
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

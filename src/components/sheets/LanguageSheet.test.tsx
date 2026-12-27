import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageSheet } from './LanguageSheet';

describe('LanguageSheet', () => {
  it('filters languages by query and selects a language', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();

    render(
      <LanguageSheet open currentLanguage="en" onSelect={onSelect} onClose={onClose} />,
    );

    const search = screen.getByRole('searchbox', { name: 'language.searchPlaceholder' });
    fireEvent.change(search, { target: { value: 'deut' } });

    expect(screen.getByRole('button', { name: /Deutsch/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Català/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Deutsch/i }));
    expect(onSelect).toHaveBeenCalledWith('de');
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.change(search, { target: { value: 'basque' } });
    expect(screen.getByRole('button', { name: /Euskara/i })).toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'gallego' } });
    expect(screen.getByRole('button', { name: /Galego/i })).toBeInTheDocument();
  });

  it('shows empty state when no language matches', () => {
    render(
      <LanguageSheet open currentLanguage="en" onSelect={vi.fn()} onClose={vi.fn()} />,
    );

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz' } });
    expect(screen.getByText('language.noResults')).toBeInTheDocument();
  });
});

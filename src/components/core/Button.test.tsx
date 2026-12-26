import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children with default primary rim-glow pill variant', () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole('button', { name: 'Click me' });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('btn-rim-gyr', 'rounded-full', 'min-h-touch');
  });

  it('renders all unified rim-glow and solid variants', () => {
    const cases = [
      ['secondary', 'btn-rim-slate'],
      ['success', 'btn-rim-green'],
      ['warning', 'btn-rim-amber'],
      ['danger', 'btn-rim-red'],
      ['solid-success', 'btn-solid-green'],
      ['solid-warning', 'btn-solid-amber'],
      ['solid-danger', 'btn-solid-red'],
    ] as const;

    for (const [variant, expectedClass] of cases) {
      const { unmount } = render(<Button variant={variant}>{variant}</Button>);
      expect(screen.getByRole('button', { name: variant })).toHaveClass(expectedClass);
      unmount();
    }
  });

  it('applies fullWidth and sm / lg / icon sizes', () => {
    const { rerender } = render(<Button size="sm">Small</Button>);
    expect(screen.getByRole('button', { name: 'Small' })).toHaveClass('min-h-[44px]', 'rounded-full');

    rerender(<Button fullWidth size="lg">Large</Button>);
    expect(screen.getByRole('button', { name: 'Large' })).toHaveClass('w-full', 'text-lg');

    rerender(<Button size="icon">X</Button>);
    expect(screen.getByRole('button', { name: 'X' })).toHaveClass('min-h-touch', 'min-w-touch');
  });

  it('handles click events and disabled state', () => {
    const handleClick = vi.fn();
    const { rerender } = render(<Button onClick={handleClick}>Tap</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Tap' }));
    expect(handleClick).toHaveBeenCalledTimes(1);

    rerender(<Button disabled onClick={handleClick}>Tap</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Tap' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});

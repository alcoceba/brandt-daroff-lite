import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SurfaceCard } from './SurfaceCard';

describe('SurfaceCard', () => {
  it('renders tone surface classes, icon, title, and children', () => {
    const { container } = render(
      <SurfaceCard tone="amber" icon={<span data-testid="icon" />} title="Notice" headingAs="h1">
        <p>Body copy</p>
      </SurfaceCard>,
    );

    expect(container.querySelector('section')).toHaveClass('surface-rim-amber');
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Notice' })).toBeInTheDocument();
    expect(screen.getByText('Body copy')).toBeInTheDocument();
  });

  it('renders default slate tone without header when icon and title are omitted', () => {
    const { container } = render(
      <SurfaceCard>
        <p>Plain body</p>
      </SurfaceCard>,
    );

    expect(container.querySelector('section')).toHaveClass('surface-rim-slate');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByText('Plain body')).toBeInTheDocument();
  });
});

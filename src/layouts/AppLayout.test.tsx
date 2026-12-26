import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AppLayout } from './AppLayout';

describe('AppLayout', () => {
  it('renders children', () => {
    render(
      <AppLayout>
        <div data-testid="child-content">Hello from child</div>
      </AppLayout>,
    );
    expect(screen.getByTestId('child-content')).toBeInTheDocument();
    expect(screen.getByText('Hello from child')).toBeInTheDocument();
  });

  it('renders the global footer with copyright, optional legal button, and GitHub link', () => {
    const onOpenLegal = vi.fn();
    render(
      <AppLayout onOpenLegal={onOpenLegal}>
        <div>Child content</div>
      </AppLayout>,
    );

    const legalBtn = screen.getByRole('button', { name: 'footer.legal' });
    fireEvent.click(legalBtn);
    expect(onOpenLegal).toHaveBeenCalledTimes(1);

    expect(screen.getByRole('link', { name: 'footer.github' })).toHaveAttribute(
      'href',
      'https://github.com/alcoceba/brandt-daroff-lite',
    );
  });

  it('renders the current year in the copyright text', () => {
    render(
      <AppLayout>
        <div>Child content</div>
      </AppLayout>,
    );
    const currentYear = new Date().getFullYear();
    expect(
      screen.getByText((content) => content.includes(`footer.copyright:{"year":${currentYear}}`)),
    ).toBeInTheDocument();
  });
});

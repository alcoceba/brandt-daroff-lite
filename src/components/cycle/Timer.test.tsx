import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Timer } from './Timer';

describe('Timer component', () => {
  it('should render correct progress circle stroke parameters', () => {
    const { container } = render(
      <Timer secondsRemaining={15} totalDuration={30} isRunning={true} kind="sitting" />
    );

    const circles = container.querySelectorAll('circle');
    const progressCircle = circles[circles.length - 1];
    expect(progressCircle).toBeInTheDocument();

    const strokeDasharray = parseFloat(progressCircle.getAttribute('stroke-dasharray')!);
    const strokeDashoffset = parseFloat(progressCircle.getAttribute('stroke-dashoffset')!);
    expect(strokeDashoffset).toBeCloseTo(strokeDasharray / 2, 1);
  });

  it('should render remaining seconds when running', () => {
    render(<Timer secondsRemaining={45.5} totalDuration={60} isRunning={true} kind="sitting" />);
    expect(screen.getByText('46')).toBeInTheDocument();
  });

  it('should format minutes and seconds correctly when running', () => {
    render(<Timer secondsRemaining={75} totalDuration={120} isRunning={true} kind="sitting" />);
    expect(screen.getByText('1:15')).toBeInTheDocument();
  });

  it('should render Pause icon and remaining time when not running', () => {
    const { container } = render(
      <Timer secondsRemaining={15} totalDuration={30} isRunning={false} kind="sitting" />
    );

    expect(screen.getByText('15')).toBeInTheDocument();
    const pauseSvg = container.querySelector('svg.lucide-pause');
    expect(pauseSvg).toBeInTheDocument();
  });
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import MetricCard from './MetricCard';

describe('MetricCard Component', () => {
  it('renders with title and value', () => {
    render(
      <MetricCard
        title="Test Metric"
        value={100}
        metric="power"
      />
    );
    
    expect(screen.getByText('Test Metric')).toBeInTheDocument();
    expect(screen.getByText('100 W')).toBeInTheDocument();
  });

  it('renders with icon', () => {
    render(
      <MetricCard
        title="Power"
        value={250}
        metric="power"
        icon={<span data-testid="test-icon">🔋</span>}
      />
    );
    
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('renders with change indicator', () => {
    render(
      <MetricCard
        title="Power"
        value={200}
        metric="power"
        change={10}
        changeType="positive"
      />
    );
    
    expect(screen.getByText('10%')).toBeInTheDocument();
  });

  it('handles null values', () => {
    render(
      <MetricCard
        title="Test"
        value={null}
        metric="power"
      />
    );
    
    expect(screen.getByText('N/A')).toBeInTheDocument();
  });
});

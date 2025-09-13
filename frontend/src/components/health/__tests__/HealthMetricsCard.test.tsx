import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import HealthMetricsCard from '../HealthMetricsCard';
import { HealthMetric } from '../HealthMetricsCard';

const theme = createTheme();

const mockMetric: HealthMetric = {
  id: '1',
  name: 'Heart Rate',
  value: 72,
  unit: 'bpm',
  target: 80,
  category: 'vitals',
  status: 'normal',
  trend: 'stable',
  lastUpdated: new Date('2024-01-15T10:00:00Z'),
  history: [
    { timestamp: new Date('2024-01-14T10:00:00Z'), value: 70 },
    { timestamp: new Date('2024-01-15T10:00:00Z'), value: 72 }
  ],
  alerts: []
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('HealthMetricsCard', () => {
  const mockOnEdit = jest.fn();
  const mockOnShare = jest.fn();
  const mockOnViewHistory = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders metric information correctly', () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    expect(screen.getByText('Heart Rate')).toBeInTheDocument();
    expect(screen.getByText('72')).toBeInTheDocument();
    expect(screen.getByText('bpm')).toBeInTheDocument();
    expect(screen.getByText('Target: 80 bpm')).toBeInTheDocument();
  });

  it('displays correct status color for normal status', () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const statusChip = screen.getByText('Normal');
    expect(statusChip).toBeInTheDocument();
  });

  it('displays correct trend icon for stable trend', () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    // Check for trend icon (stable should show TrendingFlat)
    const trendIcon = screen.getByTestId('TrendingFlatIcon');
    expect(trendIcon).toBeInTheDocument();
  });

  it('opens menu when more options button is clicked', async () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const moreButton = screen.getByLabelText('more options');
    fireEvent.click(moreButton);

    await waitFor(() => {
      expect(screen.getByText('Edit')).toBeInTheDocument();
      expect(screen.getByText('Share')).toBeInTheDocument();
      expect(screen.getByText('View History')).toBeInTheDocument();
    });
  });

  it('calls onEdit when edit menu item is clicked', async () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const moreButton = screen.getByLabelText('more options');
    fireEvent.click(moreButton);

    await waitFor(() => {
      const editButton = screen.getByText('Edit');
      fireEvent.click(editButton);
    });

    expect(mockOnEdit).toHaveBeenCalledWith(mockMetric);
  });

  it('calls onShare when share menu item is clicked', async () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const moreButton = screen.getByLabelText('more options');
    fireEvent.click(moreButton);

    await waitFor(() => {
      const shareButton = screen.getByText('Share');
      fireEvent.click(shareButton);
    });

    expect(mockOnShare).toHaveBeenCalledWith(mockMetric);
  });

  it('calls onViewHistory when view history menu item is clicked', async () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const moreButton = screen.getByLabelText('more options');
    fireEvent.click(moreButton);

    await waitFor(() => {
      const historyButton = screen.getByText('View History');
      fireEvent.click(historyButton);
    });

    expect(mockOnViewHistory).toHaveBeenCalledWith(mockMetric);
  });

  it('displays warning status correctly', () => {
    const warningMetric = {
      ...mockMetric,
      status: 'warning' as const,
      value: 95
    };

    renderWithTheme(
      <HealthMetricsCard
        metric={warningMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const statusChip = screen.getByText('Warning');
    expect(statusChip).toBeInTheDocument();
  });

  it('displays critical status correctly', () => {
    const criticalMetric = {
      ...mockMetric,
      status: 'critical' as const,
      value: 120
    };

    renderWithTheme(
      <HealthMetricsCard
        metric={criticalMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const statusChip = screen.getByText('Critical');
    expect(statusChip).toBeInTheDocument();
  });

  it('displays upward trend correctly', () => {
    const upwardTrendMetric = {
      ...mockMetric,
      trend: 'up' as const
    };

    renderWithTheme(
      <HealthMetricsCard
        metric={upwardTrendMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const trendIcon = screen.getByTestId('TrendingUpIcon');
    expect(trendIcon).toBeInTheDocument();
  });

  it('displays downward trend correctly', () => {
    const downwardTrendMetric = {
      ...mockMetric,
      trend: 'down' as const
    };

    renderWithTheme(
      <HealthMetricsCard
        metric={downwardTrendMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    const trendIcon = screen.getByTestId('TrendingDownIcon');
    expect(trendIcon).toBeInTheDocument();
  });

  it('calculates progress percentage correctly', () => {
    renderWithTheme(
      <HealthMetricsCard
        metric={mockMetric}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    // Progress should be (72/80) * 100 = 90%
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '90');
  });

  it('handles metric with alerts', () => {
    const metricWithAlerts = {
      ...mockMetric,
      alerts: [
        {
          id: 'alert1',
          type: 'warning' as const,
          message: 'Heart rate is elevated',
          timestamp: new Date()
        }
      ]
    };

    renderWithTheme(
      <HealthMetricsCard
        metric={metricWithAlerts}
        onEdit={mockOnEdit}
        onShare={mockOnShare}
        onViewHistory={mockOnViewHistory}
      />
    );

    // Should still render the card with alert information
    expect(screen.getByText('Heart Rate')).toBeInTheDocument();
  });
});
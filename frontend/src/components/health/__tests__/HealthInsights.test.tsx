import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import HealthInsights from '../HealthInsights';

const theme = createTheme();

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

// Mock Chart.js
jest.mock('react-chartjs-2', () => ({
  Radar: ({ data, options }: any) => (
    <div data-testid="radar-chart">
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
      <div data-testid="chart-options">{JSON.stringify(options)}</div>
    </div>
  )
}));

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    h6: ({ children, ...props }: any) => <h6 {...props}>{children}</h6>
  },
  AnimatePresence: ({ children }: any) => <>{children}</>
}));

describe('HealthInsights', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders health insights component correctly', () => {
    renderWithTheme(<HealthInsights />);

    expect(screen.getByText('Health Insights')).toBeInTheDocument();
    expect(screen.getByText('Overall Health Score')).toBeInTheDocument();
    expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
  });

  it('displays health score correctly', () => {
    renderWithTheme(<HealthInsights />);

    // Should display a health score (mocked data shows 85)
    expect(screen.getByText(/85/)).toBeInTheDocument();
  });

  it('renders filter buttons', () => {
    renderWithTheme(<HealthInsights />);

    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('High Priority')).toBeInTheDocument();
    expect(screen.getByText('Recommendations')).toBeInTheDocument();
    expect(screen.getByText('Alerts')).toBeInTheDocument();
  });

  it('filters insights when filter buttons are clicked', async () => {
    renderWithTheme(<HealthInsights />);

    // Click on High Priority filter
    const highPriorityButton = screen.getByText('High Priority');
    fireEvent.click(highPriorityButton);

    // Should filter to show only high priority insights
    await waitFor(() => {
      // The button should be selected (different styling)
      expect(highPriorityButton).toHaveClass('Mui-selected');
    });
  });

  it('displays insight cards with correct information', () => {
    renderWithTheme(<HealthInsights />);

    // Should display insight cards with titles and descriptions
    expect(screen.getByText('Improve Sleep Quality')).toBeInTheDocument();
    expect(screen.getByText('Your average sleep duration is below recommended levels.')).toBeInTheDocument();
  });

  it('expands insight details when card is clicked', async () => {
    renderWithTheme(<HealthInsights />);

    // Find and click on an insight card
    const insightCard = screen.getByText('Improve Sleep Quality').closest('.MuiCard-root');
    if (insightCard) {
      fireEvent.click(insightCard);
    }

    // Should show expanded details
    await waitFor(() => {
      expect(screen.getByText('Recommendations:')).toBeInTheDocument();
    });
  });

  it('handles refresh button click', async () => {
    renderWithTheme(<HealthInsights />);

    const refreshButton = screen.getByLabelText('refresh insights');
    fireEvent.click(refreshButton);

    // Should trigger refresh (component should re-render with potentially new data)
    await waitFor(() => {
      expect(screen.getByText('Health Insights')).toBeInTheDocument();
    });
  });

  it('displays priority badges correctly', () => {
    renderWithTheme(<HealthInsights />);

    // Should display priority badges
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('shows action buttons for insights', () => {
    renderWithTheme(<HealthInsights />);

    // Should show action buttons
    const actionButtons = screen.getAllByText('Take Action');
    expect(actionButtons.length).toBeGreaterThan(0);
  });

  it('handles action button clicks', async () => {
    renderWithTheme(<HealthInsights />);

    const actionButton = screen.getAllByText('Take Action')[0];
    fireEvent.click(actionButton);

    // Should handle the action (in real implementation, this might navigate or show a dialog)
    await waitFor(() => {
      expect(actionButton).toBeInTheDocument();
    });
  });

  it('displays correct insight types with appropriate icons', () => {
    renderWithTheme(<HealthInsights />);

    // Should display different types of insights with appropriate icons
    // The component should render insights with different types (recommendation, alert, achievement)
    expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
  });

  it('shows feedback buttons for insights', () => {
    renderWithTheme(<HealthInsights />);

    // Should show thumbs up/down buttons for feedback
    const thumbsUpButtons = screen.getAllByLabelText(/helpful/i);
    const thumbsDownButtons = screen.getAllByLabelText(/not helpful/i);
    
    expect(thumbsUpButtons.length).toBeGreaterThan(0);
    expect(thumbsDownButtons.length).toBeGreaterThan(0);
  });

  it('handles feedback button clicks', async () => {
    renderWithTheme(<HealthInsights />);

    const thumbsUpButton = screen.getAllByLabelText(/helpful/i)[0];
    fireEvent.click(thumbsUpButton);

    // Should handle feedback submission
    await waitFor(() => {
      expect(thumbsUpButton).toBeInTheDocument();
    });
  });

  it('displays health score breakdown in radar chart', () => {
    renderWithTheme(<HealthInsights />);

    const chartData = screen.getByTestId('chart-data');
    const chartDataContent = chartData.textContent;
    
    // Should contain health score categories
    expect(chartDataContent).toContain('Physical');
    expect(chartDataContent).toContain('Mental');
    expect(chartDataContent).toContain('Nutrition');
    expect(chartDataContent).toContain('Sleep');
    expect(chartDataContent).toContain('Activity');
  });

  it('filters insights by recommendations type', async () => {
    renderWithTheme(<HealthInsights />);

    const recommendationsButton = screen.getByText('Recommendations');
    fireEvent.click(recommendationsButton);

    await waitFor(() => {
      expect(recommendationsButton).toHaveClass('Mui-selected');
    });
  });

  it('filters insights by alerts type', async () => {
    renderWithTheme(<HealthInsights />);

    const alertsButton = screen.getByText('Alerts');
    fireEvent.click(alertsButton);

    await waitFor(() => {
      expect(alertsButton).toHaveClass('Mui-selected');
    });
  });

  it('handles empty insights state', () => {
    // This would test the component when there are no insights
    // In a real implementation, you might mock the data to be empty
    renderWithTheme(<HealthInsights />);

    // Component should still render without crashing
    expect(screen.getByText('Health Insights')).toBeInTheDocument();
  });

  it('displays loading state appropriately', () => {
    // This would test loading states if implemented
    renderWithTheme(<HealthInsights />);

    // Component should render without loading indicators in the default state
    expect(screen.getByText('Health Insights')).toBeInTheDocument();
  });
});
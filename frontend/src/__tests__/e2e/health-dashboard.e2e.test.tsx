import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import HealthDashboard from '../../pages/HealthDashboard';
import { WebSocketService } from '../../services/websocket';

const theme = createTheme();

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        {component}
      </ThemeProvider>
    </BrowserRouter>
  );
};

// Mock WebSocket service
jest.mock('../../services/websocket', () => ({
  WebSocketService: {
    getInstance: jest.fn(() => ({
      connect: jest.fn(),
      disconnect: jest.fn(),
      emitHealthData: jest.fn(),
      onHealthUpdate: jest.fn(),
      onNotification: jest.fn(),
      isConnected: jest.fn(() => true)
    }))
  }
}));

// Mock Chart.js
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: any) => (
    <div data-testid="line-chart">
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
    </div>
  ),
  Doughnut: ({ data, options }: any) => (
    <div data-testid="doughnut-chart">
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
    </div>
  ),
  Bar: ({ data, options }: any) => (
    <div data-testid="bar-chart">
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
    </div>
  )
}));

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    paper: ({ children, ...props }: any) => <div {...props}>{children}</div>
  },
  AnimatePresence: ({ children }: any) => <>{children}</>
}));

// Mock API calls
global.fetch = jest.fn();

const mockFetch = (data: any, status = 200) => {
  (fetch as jest.Mock).mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({ success: true, data })
  });
};

describe('Health Dashboard E2E Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock localStorage
    const mockLocalStorage = {
      getItem: jest.fn(() => 'mock-auth-token'),
      setItem: jest.fn(),
      removeItem: jest.fn()
    };
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage
    });

    // Mock default API responses
    mockFetch({
      records: [
        {
          _id: '1',
          heartRate: 72,
          bloodPressure: { systolic: 120, diastolic: 80 },
          weight: 70,
          steps: 8500,
          timestamp: new Date().toISOString()
        }
      ],
      pagination: { total: 1, page: 1, pages: 1 }
    });
  });

  it('should render complete health dashboard', async () => {
    renderWithProviders(<HealthDashboard />);

    // Check main dashboard elements
    expect(screen.getByText('Health Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Health Metrics')).toBeInTheDocument();
    expect(screen.getByText('Recent Activity')).toBeInTheDocument();
    expect(screen.getByText('Health Insights')).toBeInTheDocument();

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Heart Rate')).toBeInTheDocument();
      expect(screen.getByText('Blood Pressure')).toBeInTheDocument();
      expect(screen.getByText('Weight')).toBeInTheDocument();
      expect(screen.getByText('Steps')).toBeInTheDocument();
    });
  });

  it('should display health metrics cards with real-time updates', async () => {
    const mockWebSocket = {
      connect: jest.fn(),
      disconnect: jest.fn(),
      emitHealthData: jest.fn(),
      onHealthUpdate: jest.fn(),
      onNotification: jest.fn(),
      isConnected: jest.fn(() => true)
    };

    (WebSocketService.getInstance as jest.Mock).mockReturnValue(mockWebSocket);

    renderWithProviders(<HealthDashboard />);

    await waitFor(() => {
      expect(screen.getByText('72')).toBeInTheDocument(); // Heart rate
      expect(screen.getByText('120/80')).toBeInTheDocument(); // Blood pressure
      expect(screen.getByText('70')).toBeInTheDocument(); // Weight
      expect(screen.getByText('8,500')).toBeInTheDocument(); // Steps
    });

    // Verify WebSocket connection
    expect(mockWebSocket.connect).toHaveBeenCalled();
    expect(mockWebSocket.onHealthUpdate).toHaveBeenCalled();
  });

  it('should handle adding new health record through form', async () => {
    mockFetch({ message: 'Health record created successfully' }, 201);

    renderWithProviders(<HealthDashboard />);

    // Open add record dialog
    const addButton = screen.getByText('Add Record');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Add Health Record')).toBeInTheDocument();
    });

    // Fill form fields
    const heartRateInput = screen.getByLabelText('Heart Rate (bpm)');
    const systolicInput = screen.getByLabelText('Systolic');
    const diastolicInput = screen.getByLabelText('Diastolic');
    const weightInput = screen.getByLabelText('Weight (kg)');
    const stepsInput = screen.getByLabelText('Steps');

    fireEvent.change(heartRateInput, { target: { value: '75' } });
    fireEvent.change(systolicInput, { target: { value: '125' } });
    fireEvent.change(diastolicInput, { target: { value: '85' } });
    fireEvent.change(weightInput, { target: { value: '71' } });
    fireEvent.change(stepsInput, { target: { value: '9000' } });

    // Submit form
    const submitButton = screen.getByText('Save Record');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/health/records'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-auth-token'
          }),
          body: expect.stringContaining('"heartRate":75')
        })
      );
    });
  });

  it('should display health trends and analytics', async () => {
    // Mock analytics data
    mockFetch({
      averages: {
        heartRate: 72,
        systolicBP: 120,
        diastolicBP: 80,
        weight: 70,
        steps: 8500
      },
      trends: {
        heartRate: 'stable',
        bloodPressure: 'improving',
        weight: 'decreasing',
        steps: 'increasing'
      },
      insights: [
        {
          type: 'positive',
          message: 'Your step count has increased by 15% this week!',
          priority: 'medium'
        }
      ]
    });

    renderWithProviders(<HealthDashboard />);

    // Check for analytics section
    await waitFor(() => {
      expect(screen.getByText('Health Analytics')).toBeInTheDocument();
    });

    // Verify charts are rendered
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();

    // Check for insights
    await waitFor(() => {
      expect(screen.getByText(/step count has increased/)).toBeInTheDocument();
    });
  });

  it('should handle health goal setting and tracking', async () => {
    renderWithProviders(<HealthDashboard />);

    // Open goals section
    const goalsButton = screen.getByText('Health Goals');
    fireEvent.click(goalsButton);

    await waitFor(() => {
      expect(screen.getByText('Set Health Goals')).toBeInTheDocument();
    });

    // Set a new goal
    const goalInput = screen.getByLabelText('Daily Steps Goal');
    fireEvent.change(goalInput, { target: { value: '10000' } });

    const saveGoalButton = screen.getByText('Save Goal');
    fireEvent.click(saveGoalButton);

    // Verify goal is saved
    await waitFor(() => {
      expect(screen.getByText('10,000 steps')).toBeInTheDocument();
    });
  });

  it('should display health alerts and notifications', async () => {
    const mockWebSocket = {
      connect: jest.fn(),
      disconnect: jest.fn(),
      emitHealthData: jest.fn(),
      onHealthUpdate: jest.fn(),
      onNotification: jest.fn((callback) => {
        // Simulate receiving a notification
        setTimeout(() => {
          callback({
            type: 'warning',
            message: 'Your blood pressure reading is higher than usual',
            timestamp: new Date().toISOString()
          });
        }, 100);
      }),
      isConnected: jest.fn(() => true)
    };

    (WebSocketService.getInstance as jest.Mock).mockReturnValue(mockWebSocket);

    renderWithProviders(<HealthDashboard />);

    // Wait for notification to appear
    await waitFor(() => {
      expect(screen.getByText(/blood pressure reading is higher/)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Check notification styling
    const notification = screen.getByText(/blood pressure reading is higher/);
    expect(notification.closest('[role="alert"]')).toBeInTheDocument();
  });

  it('should handle data export functionality', async () => {
    // Mock blob and URL creation
    global.URL.createObjectURL = jest.fn(() => 'mock-url');
    global.URL.revokeObjectURL = jest.fn();
    
    const mockLink = {
      click: jest.fn(),
      download: '',
      href: ''
    };
    jest.spyOn(document, 'createElement').mockReturnValue(mockLink as any);
    jest.spyOn(document.body, 'appendChild').mockImplementation();
    jest.spyOn(document.body, 'removeChild').mockImplementation();

    renderWithProviders(<HealthDashboard />);

    // Find and click export button
    const exportButton = screen.getByText('Export Data');
    fireEvent.click(exportButton);

    await waitFor(() => {
      expect(mockLink.click).toHaveBeenCalled();
      expect(mockLink.download).toContain('.csv');
    });
  });

  it('should handle error states gracefully', async () => {
    // Mock API error
    (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    renderWithProviders(<HealthDashboard />);

    // Should display error message
    await waitFor(() => {
      expect(screen.getByText(/error loading/i)).toBeInTheDocument();
    });

    // Should show retry button
    const retryButton = screen.getByText('Retry');
    expect(retryButton).toBeInTheDocument();

    // Test retry functionality
    mockFetch({ records: [], pagination: { total: 0, page: 1, pages: 0 } });
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });

  it('should handle responsive design and mobile interactions', async () => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });

    renderWithProviders(<HealthDashboard />);

    // Check for mobile-specific elements
    await waitFor(() => {
      const mobileMenu = screen.getByLabelText('menu');
      expect(mobileMenu).toBeInTheDocument();
    });

    // Test mobile navigation
    const menuButton = screen.getByLabelText('menu');
    fireEvent.click(menuButton);

    await waitFor(() => {
      expect(screen.getByText('Health Metrics')).toBeInTheDocument();
    });
  });

  it('should integrate with device sensors (simulated)', async () => {
    // Mock device sensor APIs
    const mockSensor = {
      start: jest.fn(),
      stop: jest.fn(),
      addEventListener: jest.fn()
    };

    (global as any).HeartRateSensor = jest.fn(() => mockSensor);

    renderWithProviders(<HealthDashboard />);

    // Find sensor integration button
    const connectSensorButton = screen.getByText('Connect Device');
    fireEvent.click(connectSensorButton);

    await waitFor(() => {
      expect(screen.getByText('Device Connected')).toBeInTheDocument();
    });
  });

  it('should handle offline mode gracefully', async () => {
    // Mock offline state
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false
    });

    renderWithProviders(<HealthDashboard />);

    // Should show offline indicator
    await waitFor(() => {
      expect(screen.getByText(/offline/i)).toBeInTheDocument();
    });

    // Should cache data locally
    const addButton = screen.getByText('Add Record');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/will sync when online/i)).toBeInTheDocument();
    });
  });

  it('should complete full user workflow', async () => {
    // Mock all necessary API calls
    mockFetch({ records: [], pagination: { total: 0, page: 1, pages: 0 } });

    renderWithProviders(<HealthDashboard />);

    // 1. User views dashboard
    await waitFor(() => {
      expect(screen.getByText('Health Dashboard')).toBeInTheDocument();
    });

    // 2. User adds a health record
    const addButton = screen.getByText('Add Record');
    fireEvent.click(addButton);

    await waitFor(() => {
      const heartRateInput = screen.getByLabelText('Heart Rate (bpm)');
      fireEvent.change(heartRateInput, { target: { value: '75' } });
    });

    mockFetch({ message: 'Record created' }, 201);
    const saveButton = screen.getByText('Save Record');
    fireEvent.click(saveButton);

    // 3. User views analytics
    mockFetch({
      averages: { heartRate: 75 },
      trends: { heartRate: 'stable' },
      insights: []
    });

    const analyticsTab = screen.getByText('Analytics');
    fireEvent.click(analyticsTab);

    // 4. User sets health goals
    const goalsTab = screen.getByText('Goals');
    fireEvent.click(goalsTab);

    await waitFor(() => {
      const goalInput = screen.getByLabelText('Daily Steps Goal');
      fireEvent.change(goalInput, { target: { value: '10000' } });
    });

    // 5. User exports data
    global.URL.createObjectURL = jest.fn(() => 'mock-url');
    const mockLink = { click: jest.fn(), download: '', href: '' };
    jest.spyOn(document, 'createElement').mockReturnValue(mockLink as any);

    const exportButton = screen.getByText('Export Data');
    fireEvent.click(exportButton);

    await waitFor(() => {
      expect(mockLink.click).toHaveBeenCalled();
    });

    // Verify complete workflow
    expect(fetch).toHaveBeenCalledTimes(3); // Initial load, add record, analytics
  });
});
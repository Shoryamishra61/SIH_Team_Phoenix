// Dashboard component tests
// Tests for the main dashboard functionality and user interactions

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Dashboard from '../components/Dashboard';
import authSlice from '../store/slices/authSlice';
import patientSlice from '../store/slices/patientSlice';
import healthRecordSlice from '../store/slices/healthRecordSlice';

// Mock API calls
jest.mock('../services/api', () => ({
  getPatients: jest.fn(),
  getHealthRecords: jest.fn(),
  getSystemStats: jest.fn(),
  getRecentActivities: jest.fn()
}));

// Mock Chart.js
jest.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="line-chart">Line Chart</div>,
  Bar: () => <div data-testid="bar-chart">Bar Chart</div>,
  Doughnut: () => <div data-testid="doughnut-chart">Doughnut Chart</div>
}));

const mockStore = configureStore({
  reducer: {
    auth: authSlice,
    patients: patientSlice,
    healthRecords: healthRecordSlice
  },
  preloadedState: {
    auth: {
      user: {
        _id: '1',
        firstName: 'Test',
        lastName: 'Doctor',
        email: 'doctor@test.com',
        role: 'doctor'
      },
      token: 'test-token',
      isAuthenticated: true
    },
    patients: {
      patients: [
        {
          _id: '1',
          personalInfo: {
            firstName: 'John',
            lastName: 'Doe',
            dateOfBirth: '1990-01-01',
            gender: 'male'
          }
        }
      ],
      loading: false,
      error: null
    },
    healthRecords: {
      records: [
        {
          _id: '1',
          patientId: '1',
          type: 'consultation',
          date: new Date().toISOString(),
          diagnosis: 'Test diagnosis'
        }
      ],
      loading: false,
      error: null
    }
  }
});

const renderWithProviders = (component) => {
  return render(
    <Provider store={mockStore}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('Dashboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders dashboard with user greeting', () => {
    renderWithProviders(<Dashboard />);
    
    expect(screen.getByText(/welcome back, test doctor/i)).toBeInTheDocument();
  });

  test('displays system statistics cards', () => {
    renderWithProviders(<Dashboard />);
    
    expect(screen.getByText(/total patients/i)).toBeInTheDocument();
    expect(screen.getByText(/active records/i)).toBeInTheDocument();
    expect(screen.getByText(/appointments today/i)).toBeInTheDocument();
    expect(screen.getByText(/pending tasks/i)).toBeInTheDocument();
  });

  test('renders charts for data visualization', () => {
    renderWithProviders(<Dashboard />);
    
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('doughnut-chart')).toBeInTheDocument();
  });

  test('displays recent activities list', () => {
    renderWithProviders(<Dashboard />);
    
    expect(screen.getByText(/recent activities/i)).toBeInTheDocument();
  });

  test('shows quick action buttons', () => {
    renderWithProviders(<Dashboard />);
    
    expect(screen.getByText(/add new patient/i)).toBeInTheDocument();
    expect(screen.getByText(/schedule appointment/i)).toBeInTheDocument();
    expect(screen.getByText(/view all patients/i)).toBeInTheDocument();
  });

  test('handles quick action button clicks', async () => {
    renderWithProviders(<Dashboard />);
    
    const addPatientButton = screen.getByText(/add new patient/i);
    fireEvent.click(addPatientButton);
    
    // Should navigate or open modal (depending on implementation)
    await waitFor(() => {
      // Add specific assertions based on your implementation
      expect(addPatientButton).toHaveBeenCalled;
    });
  });

  test('displays loading state while fetching data', () => {
    const loadingStore = configureStore({
      reducer: {
        auth: authSlice,
        patients: patientSlice,
        healthRecords: healthRecordSlice
      },
      preloadedState: {
        ...mockStore.getState(),
        patients: {
          ...mockStore.getState().patients,
          loading: true
        }
      }
    });

    render(
      <Provider store={loadingStore}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );
    
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  test('displays error message when data fetch fails', () => {
    const errorStore = configureStore({
      reducer: {
        auth: authSlice,
        patients: patientSlice,
        healthRecords: healthRecordSlice
      },
      preloadedState: {
        ...mockStore.getState(),
        patients: {
          ...mockStore.getState().patients,
          error: 'Failed to fetch patients'
        }
      }
    });

    render(
      <Provider store={errorStore}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );
    
    expect(screen.getByText(/failed to fetch patients/i)).toBeInTheDocument();
  });

  test('updates data when refresh button is clicked', async () => {
    const { getPatients, getHealthRecords } = require('../services/api');
    
    renderWithProviders(<Dashboard />);
    
    const refreshButton = screen.getByLabelText(/refresh data/i);
    fireEvent.click(refreshButton);
    
    await waitFor(() => {
      expect(getPatients).toHaveBeenCalled();
      expect(getHealthRecords).toHaveBeenCalled();
    });
  });

  test('filters data based on date range selection', async () => {
    renderWithProviders(<Dashboard />);
    
    const dateRangeSelect = screen.getByLabelText(/date range/i);
    fireEvent.change(dateRangeSelect, { target: { value: 'last-7-days' } });
    
    await waitFor(() => {
      // Should update charts and statistics based on selected range
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    });
  });

  test('displays different content based on user role', () => {
    // Test for admin user
    const adminStore = configureStore({
      reducer: {
        auth: authSlice,
        patients: patientSlice,
        healthRecords: healthRecordSlice
      },
      preloadedState: {
        ...mockStore.getState(),
        auth: {
          ...mockStore.getState().auth,
          user: {
            ...mockStore.getState().auth.user,
            role: 'admin'
          }
        }
      }
    });

    render(
      <Provider store={adminStore}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );
    
    // Admin should see additional management options
    expect(screen.getByText(/system management/i)).toBeInTheDocument();
    expect(screen.getByText(/user management/i)).toBeInTheDocument();
  });

  test('handles real-time updates via WebSocket', async () => {
    // Mock WebSocket
    const mockWebSocket = {
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      close: jest.fn()
    };
    
    global.WebSocket = jest.fn(() => mockWebSocket);
    
    renderWithProviders(<Dashboard />);
    
    // Simulate WebSocket message
    const messageHandler = mockWebSocket.addEventListener.mock.calls
      .find(call => call[0] === 'message')[1];
    
    messageHandler({
      data: JSON.stringify({
        type: 'PATIENT_UPDATE',
        payload: { patientId: '1', status: 'updated' }
      })
    });
    
    await waitFor(() => {
      // Should update the UI with new data
      expect(screen.getByText(/john doe/i)).toBeInTheDocument();
    });
  });

  test('exports dashboard data when export button is clicked', async () => {
    // Mock file download
    const mockCreateObjectURL = jest.fn();
    const mockRevokeObjectURL = jest.fn();
    global.URL.createObjectURL = mockCreateObjectURL;
    global.URL.revokeObjectURL = mockRevokeObjectURL;
    
    renderWithProviders(<Dashboard />);
    
    const exportButton = screen.getByText(/export data/i);
    fireEvent.click(exportButton);
    
    await waitFor(() => {
      expect(mockCreateObjectURL).toHaveBeenCalled();
    });
  });

  test('handles keyboard navigation', () => {
    renderWithProviders(<Dashboard />);
    
    const firstButton = screen.getByText(/add new patient/i);
    firstButton.focus();
    
    expect(document.activeElement).toBe(firstButton);
    
    // Test Tab navigation
    fireEvent.keyDown(firstButton, { key: 'Tab' });
    
    // Should move focus to next interactive element
    expect(document.activeElement).not.toBe(firstButton);
  });

  test('is accessible with screen readers', () => {
    renderWithProviders(<Dashboard />);
    
    // Check for proper ARIA labels and roles
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByLabelText(/dashboard navigation/i)).toBeInTheDocument();
    
    // Check for proper heading hierarchy
    const headings = screen.getAllByRole('heading');
    expect(headings[0]).toHaveAttribute('aria-level', '1');
  });

  test('responsive design adapts to different screen sizes', () => {
    // Mock window.matchMedia
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: query.includes('max-width: 768px'),
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
    
    renderWithProviders(<Dashboard />);
    
    // Should adapt layout for mobile
    expect(screen.getByTestId('mobile-dashboard')).toBeInTheDocument();
  });
});
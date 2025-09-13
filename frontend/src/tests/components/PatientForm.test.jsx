// PatientForm component tests
// Tests for patient registration and editing form functionality

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import PatientForm from '../components/PatientForm';
import patientSlice from '../store/slices/patientSlice';
import authSlice from '../store/slices/authSlice';

// Mock API calls
jest.mock('../services/api', () => ({
  createPatient: jest.fn(),
  updatePatient: jest.fn(),
  uploadDocument: jest.fn()
}));

// Mock react-router-dom hooks
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useParams: () => ({ id: null }) // Default to create mode
}));

const mockStore = configureStore({
  reducer: {
    auth: authSlice,
    patients: patientSlice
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
      patients: [],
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

describe('PatientForm Component', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  test('renders patient form with all required fields', () => {
    renderWithProviders(<PatientForm />);
    
    // Personal Information
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date of birth/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/gender/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    
    // Address Information
    expect(screen.getByLabelText(/street address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/state/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/zip code/i)).toBeInTheDocument();
    
    // Emergency Contact
    expect(screen.getByLabelText(/emergency contact name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/emergency contact phone/i)).toBeInTheDocument();
    
    // Medical Information
    expect(screen.getByLabelText(/blood type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/allergies/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/medical history/i)).toBeInTheDocument();
    
    // Form Actions
    expect(screen.getByRole('button', { name: /save patient/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  test('validates required fields on form submission', async () => {
    renderWithProviders(<PatientForm />);
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    // Should show validation errors for required fields
    await waitFor(() => {
      expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/last name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/date of birth is required/i)).toBeInTheDocument();
      expect(screen.getByText(/phone number is required/i)).toBeInTheDocument();
    });
  });

  test('validates email format', async () => {
    renderWithProviders(<PatientForm />);
    
    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, 'invalid-email');
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    });
  });

  test('validates phone number format', async () => {
    renderWithProviders(<PatientForm />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    await user.type(phoneInput, '123');
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid phone number/i)).toBeInTheDocument();
    });
  });

  test('validates date of birth (not in future)', async () => {
    renderWithProviders(<PatientForm />);
    
    const dobInput = screen.getByLabelText(/date of birth/i);
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    
    await user.type(dobInput, futureDate.toISOString().split('T')[0]);
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/date of birth cannot be in the future/i)).toBeInTheDocument();
    });
  });

  test('validates age (minimum age requirement)', async () => {
    renderWithProviders(<PatientForm />);
    
    const dobInput = screen.getByLabelText(/date of birth/i);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    await user.type(dobInput, yesterday.toISOString().split('T')[0]);
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/patient must be at least/i)).toBeInTheDocument();
    });
  });

  test('submits form with valid data', async () => {
    const { createPatient } = require('../services/api');
    createPatient.mockResolvedValue({
      success: true,
      patient: { _id: '123', personalInfo: { firstName: 'John', lastName: 'Doe' } }
    });
    
    renderWithProviders(<PatientForm />);
    
    // Fill in required fields
    await user.type(screen.getByLabelText(/first name/i), 'John');
    await user.type(screen.getByLabelText(/last name/i), 'Doe');
    await user.type(screen.getByLabelText(/date of birth/i), '1990-01-01');
    await user.selectOptions(screen.getByLabelText(/gender/i), 'male');
    await user.type(screen.getByLabelText(/phone number/i), '+1234567890');
    await user.type(screen.getByLabelText(/email/i), 'john.doe@example.com');
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(createPatient).toHaveBeenCalledWith(expect.objectContaining({
        personalInfo: expect.objectContaining({
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1990-01-01',
          gender: 'male',
          phoneNumber: '+1234567890',
          email: 'john.doe@example.com'
        })
      }));
    });
    
    // Should navigate to patient list after successful creation
    expect(mockNavigate).toHaveBeenCalledWith('/patients');
  });

  test('handles API errors gracefully', async () => {
    const { createPatient } = require('../services/api');
    createPatient.mockRejectedValue(new Error('Server error'));
    
    renderWithProviders(<PatientForm />);
    
    // Fill in required fields
    await user.type(screen.getByLabelText(/first name/i), 'John');
    await user.type(screen.getByLabelText(/last name/i), 'Doe');
    await user.type(screen.getByLabelText(/date of birth/i), '1990-01-01');
    await user.selectOptions(screen.getByLabelText(/gender/i), 'male');
    await user.type(screen.getByLabelText(/phone number/i), '+1234567890');
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/failed to save patient/i)).toBeInTheDocument();
    });
  });

  test('shows loading state during form submission', async () => {
    const { createPatient } = require('../services/api');
    createPatient.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
    
    renderWithProviders(<PatientForm />);
    
    // Fill in required fields
    await user.type(screen.getByLabelText(/first name/i), 'John');
    await user.type(screen.getByLabelText(/last name/i), 'Doe');
    await user.type(screen.getByLabelText(/date of birth/i), '1990-01-01');
    await user.selectOptions(screen.getByLabelText(/gender/i), 'male');
    await user.type(screen.getByLabelText(/phone number/i), '+1234567890');
    
    const submitButton = screen.getByRole('button', { name: /save patient/i });
    await user.click(submitButton);
    
    // Should show loading state
    expect(screen.getByText(/saving.../i)).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
  });

  test('cancels form and navigates back', async () => {
    renderWithProviders(<PatientForm />);
    
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);
    
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  test('handles file upload for patient documents', async () => {
    const { uploadDocument } = require('../services/api');
    uploadDocument.mockResolvedValue({ success: true, url: 'http://example.com/doc.pdf' });
    
    renderWithProviders(<PatientForm />);
    
    const fileInput = screen.getByLabelText(/upload documents/i);
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' });
    
    await user.upload(fileInput, file);
    
    await waitFor(() => {
      expect(uploadDocument).toHaveBeenCalledWith(file);
      expect(screen.getByText(/test.pdf/i)).toBeInTheDocument();
    });
  });

  test('validates file upload size and type', async () => {
    renderWithProviders(<PatientForm />);
    
    const fileInput = screen.getByLabelText(/upload documents/i);
    
    // Test invalid file type
    const invalidFile = new File(['test'], 'test.exe', { type: 'application/x-executable' });
    await user.upload(fileInput, invalidFile);
    
    await waitFor(() => {
      expect(screen.getByText(/invalid file type/i)).toBeInTheDocument();
    });
    
    // Test file too large (mock a large file)
    const largeFile = new File(['x'.repeat(10 * 1024 * 1024)], 'large.pdf', { type: 'application/pdf' });
    Object.defineProperty(largeFile, 'size', { value: 10 * 1024 * 1024 });
    
    await user.upload(fileInput, largeFile);
    
    await waitFor(() => {
      expect(screen.getByText(/file size too large/i)).toBeInTheDocument();
    });
  });

  test('auto-formats phone number input', async () => {
    renderWithProviders(<PatientForm />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    await user.type(phoneInput, '1234567890');
    
    await waitFor(() => {
      expect(phoneInput.value).toBe('(123) 456-7890');
    });
  });

  test('calculates and displays age from date of birth', async () => {
    renderWithProviders(<PatientForm />);
    
    const dobInput = screen.getByLabelText(/date of birth/i);
    const birthDate = new Date();
    birthDate.setFullYear(birthDate.getFullYear() - 25);
    
    await user.type(dobInput, birthDate.toISOString().split('T')[0]);
    
    await waitFor(() => {
      expect(screen.getByText(/age: 25/i)).toBeInTheDocument();
    });
  });

  test('handles dynamic form sections (allergies, medications)', async () => {
    renderWithProviders(<PatientForm />);
    
    // Add allergy
    const addAllergyButton = screen.getByRole('button', { name: /add allergy/i });
    await user.click(addAllergyButton);
    
    const allergyInput = screen.getByLabelText(/allergy 1/i);
    await user.type(allergyInput, 'Peanuts');
    
    expect(allergyInput.value).toBe('Peanuts');
    
    // Remove allergy
    const removeAllergyButton = screen.getByRole('button', { name: /remove allergy 1/i });
    await user.click(removeAllergyButton);
    
    expect(screen.queryByLabelText(/allergy 1/i)).not.toBeInTheDocument();
  });

  test('preserves form data when switching between tabs', async () => {
    renderWithProviders(<PatientForm />);
    
    // Fill in personal info
    await user.type(screen.getByLabelText(/first name/i), 'John');
    
    // Switch to medical info tab
    const medicalTab = screen.getByRole('tab', { name: /medical information/i });
    await user.click(medicalTab);
    
    // Fill in medical info
    await user.selectOptions(screen.getByLabelText(/blood type/i), 'A+');
    
    // Switch back to personal info tab
    const personalTab = screen.getByRole('tab', { name: /personal information/i });
    await user.click(personalTab);
    
    // Data should be preserved
    expect(screen.getByLabelText(/first name/i).value).toBe('John');
  });

  test('supports keyboard navigation', async () => {
    renderWithProviders(<PatientForm />);
    
    const firstNameInput = screen.getByLabelText(/first name/i);
    firstNameInput.focus();
    
    expect(document.activeElement).toBe(firstNameInput);
    
    // Tab to next field
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText(/last name/i));
    
    // Shift+Tab to previous field
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(firstNameInput);
  });

  test('is accessible with screen readers', () => {
    renderWithProviders(<PatientForm />);
    
    // Check for proper form structure
    expect(screen.getByRole('form')).toBeInTheDocument();
    
    // Check for fieldsets and legends
    expect(screen.getByRole('group', { name: /personal information/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /address information/i })).toBeInTheDocument();
    
    // Check for proper labeling
    const inputs = screen.getAllByRole('textbox');
    inputs.forEach(input => {
      expect(input).toHaveAccessibleName();
    });
  });

  test('shows confirmation dialog for unsaved changes', async () => {
    renderWithProviders(<PatientForm />);
    
    // Make changes to form
    await user.type(screen.getByLabelText(/first name/i), 'John');
    
    // Try to navigate away
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);
    
    // Should show confirmation dialog
    await waitFor(() => {
      expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /discard changes/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /continue editing/i })).toBeInTheDocument();
    });
  });

  test('auto-saves form data to local storage', async () => {
    const mockSetItem = jest.spyOn(Storage.prototype, 'setItem');
    
    renderWithProviders(<PatientForm />);
    
    await user.type(screen.getByLabelText(/first name/i), 'John');
    
    // Should auto-save to localStorage
    await waitFor(() => {
      expect(mockSetItem).toHaveBeenCalledWith(
        'patientFormDraft',
        expect.stringContaining('John')
      );
    });
    
    mockSetItem.mockRestore();
  });
});
// End-to-end tests for complete user workflows
// Tests user journeys from login to task completion

const { test, expect } = require('@playwright/test');

// Test configuration
const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';
const API_BASE_URL = process.env.E2E_API_URL || 'http://localhost:5000';

// Test data
const testUsers = {
  doctor: {
    email: 'doctor@test.com',
    password: 'DoctorPassword123!',
    firstName: 'Test',
    lastName: 'Doctor',
    role: 'doctor'
  },
  nurse: {
    email: 'nurse@test.com',
    password: 'NursePassword123!',
    firstName: 'Test',
    lastName: 'Nurse',
    role: 'nurse'
  },
  admin: {
    email: 'admin@test.com',
    password: 'AdminPassword123!',
    firstName: 'Test',
    lastName: 'Admin',
    role: 'admin'
  }
};

const testPatient = {
  firstName: 'John',
  lastName: 'Doe',
  dateOfBirth: '1990-01-01',
  gender: 'male',
  phoneNumber: '+1234567890',
  email: 'john.doe@example.com',
  address: {
    street: '123 Main St',
    city: 'Anytown',
    state: 'CA',
    zipCode: '12345'
  },
  emergencyContact: {
    name: 'Jane Doe',
    phoneNumber: '+1234567891',
    relationship: 'spouse'
  },
  medicalInfo: {
    bloodType: 'A+',
    allergies: ['Peanuts', 'Shellfish'],
    medicalHistory: 'No significant medical history'
  }
};

test.describe('User Authentication Workflows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('complete login workflow for doctor', async ({ page }) => {
    // Navigate to login page
    await page.click('text=Login');
    await expect(page).toHaveURL(`${BASE_URL}/login`);

    // Fill login form
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    
    // Submit login
    await page.click('[data-testid="login-button"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
    
    // Should display user greeting
    await expect(page.locator('text=Welcome back, Test Doctor')).toBeVisible();
    
    // Should show doctor-specific navigation
    await expect(page.locator('[data-testid="patients-nav"]')).toBeVisible();
    await expect(page.locator('[data-testid="appointments-nav"]')).toBeVisible();
  });

  test('handles login with invalid credentials', async ({ page }) => {
    await page.click('text=Login');
    
    await page.fill('[data-testid="email-input"]', 'invalid@test.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    
    await page.click('[data-testid="login-button"]');
    
    // Should show error message
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Invalid credentials');
    
    // Should remain on login page
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });

  test('logout workflow', async ({ page }) => {
    // Login first
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    await page.click('[data-testid="login-button"]');
    
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
    
    // Logout
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');
    
    // Should redirect to home page
    await expect(page).toHaveURL(BASE_URL);
    
    // Should show login button again
    await expect(page.locator('text=Login')).toBeVisible();
  });
});

test.describe('Patient Management Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Login as doctor
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
  });

  test('complete patient registration workflow', async ({ page }) => {
    // Navigate to patient registration
    await page.click('[data-testid="add-patient-button"]');
    await expect(page).toHaveURL(`${BASE_URL}/patients/new`);
    
    // Fill personal information
    await page.fill('[data-testid="firstName-input"]', testPatient.firstName);
    await page.fill('[data-testid="lastName-input"]', testPatient.lastName);
    await page.fill('[data-testid="dateOfBirth-input"]', testPatient.dateOfBirth);
    await page.selectOption('[data-testid="gender-select"]', testPatient.gender);
    await page.fill('[data-testid="phoneNumber-input"]', testPatient.phoneNumber);
    await page.fill('[data-testid="email-input"]', testPatient.email);
    
    // Fill address information
    await page.click('[data-testid="address-tab"]');
    await page.fill('[data-testid="street-input"]', testPatient.address.street);
    await page.fill('[data-testid="city-input"]', testPatient.address.city);
    await page.fill('[data-testid="state-input"]', testPatient.address.state);
    await page.fill('[data-testid="zipCode-input"]', testPatient.address.zipCode);
    
    // Fill emergency contact
    await page.click('[data-testid="emergency-contact-tab"]');
    await page.fill('[data-testid="emergencyContactName-input"]', testPatient.emergencyContact.name);
    await page.fill('[data-testid="emergencyContactPhone-input"]', testPatient.emergencyContact.phoneNumber);
    await page.selectOption('[data-testid="relationship-select"]', testPatient.emergencyContact.relationship);
    
    // Fill medical information
    await page.click('[data-testid="medical-info-tab"]');
    await page.selectOption('[data-testid="bloodType-select"]', testPatient.medicalInfo.bloodType);
    
    // Add allergies
    for (const allergy of testPatient.medicalInfo.allergies) {
      await page.click('[data-testid="add-allergy-button"]');
      await page.fill('[data-testid="allergy-input"]:last-of-type', allergy);
    }
    
    await page.fill('[data-testid="medicalHistory-textarea"]', testPatient.medicalInfo.medicalHistory);
    
    // Submit form
    await page.click('[data-testid="save-patient-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Patient registered successfully');
    
    // Should redirect to patient list
    await expect(page).toHaveURL(`${BASE_URL}/patients`);
    
    // Should show new patient in list
    await expect(page.locator(`text=${testPatient.firstName} ${testPatient.lastName}`)).toBeVisible();
  });

  test('search and filter patients', async ({ page }) => {
    await page.goto(`${BASE_URL}/patients`);
    
    // Search by name
    await page.fill('[data-testid="search-input"]', 'John');
    await page.press('[data-testid="search-input"]', 'Enter');
    
    // Should show filtered results
    await expect(page.locator('[data-testid="patient-card"]')).toContainText('John');
    
    // Filter by gender
    await page.selectOption('[data-testid="gender-filter"]', 'male');
    
    // Apply filters
    await page.click('[data-testid="apply-filters-button"]');
    
    // Should show filtered results
    await expect(page.locator('[data-testid="patient-card"]')).toBeVisible();
    
    // Clear filters
    await page.click('[data-testid="clear-filters-button"]');
    
    // Should show all patients
    await expect(page.locator('[data-testid="search-input"]')).toHaveValue('');
  });

  test('view patient details and edit information', async ({ page }) => {
    await page.goto(`${BASE_URL}/patients`);
    
    // Click on first patient
    await page.click('[data-testid="patient-card"]:first-of-type');
    
    // Should navigate to patient details
    await expect(page).toHaveURL(/\/patients\/[a-f0-9]{24}/);
    
    // Should display patient information
    await expect(page.locator('[data-testid="patient-name"]')).toBeVisible();
    await expect(page.locator('[data-testid="patient-details"]')).toBeVisible();
    
    // Edit patient information
    await page.click('[data-testid="edit-patient-button"]');
    
    // Should navigate to edit form
    await expect(page).toHaveURL(/\/patients\/[a-f0-9]{24}\/edit/);
    
    // Update phone number
    await page.fill('[data-testid="phoneNumber-input"]', '+1987654321');
    
    // Save changes
    await page.click('[data-testid="save-patient-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Patient updated successfully');
    
    // Should redirect back to patient details
    await expect(page).toHaveURL(/\/patients\/[a-f0-9]{24}/);
    
    // Should show updated information
    await expect(page.locator('[data-testid="patient-phone"]')).toContainText('+1987654321');
  });
});

test.describe('Health Records Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Login as doctor
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
  });

  test('create new health record for patient', async ({ page }) => {
    // Navigate to patients
    await page.goto(`${BASE_URL}/patients`);
    
    // Select first patient
    await page.click('[data-testid="patient-card"]:first-of-type');
    
    // Add new health record
    await page.click('[data-testid="add-health-record-button"]');
    
    // Fill health record form
    await page.selectOption('[data-testid="record-type-select"]', 'consultation');
    await page.fill('[data-testid="chief-complaint-input"]', 'Routine checkup');
    await page.fill('[data-testid="diagnosis-textarea"]', 'Patient appears healthy');
    await page.fill('[data-testid="treatment-plan-textarea"]', 'Continue current medications');
    
    // Add vital signs
    await page.click('[data-testid="vital-signs-tab"]');
    await page.fill('[data-testid="blood-pressure-input"]', '120/80');
    await page.fill('[data-testid="heart-rate-input"]', '72');
    await page.fill('[data-testid="temperature-input"]', '98.6');
    await page.fill('[data-testid="weight-input"]', '150');
    
    // Add medications
    await page.click('[data-testid="medications-tab"]');
    await page.click('[data-testid="add-medication-button"]');
    await page.fill('[data-testid="medication-name-input"]', 'Aspirin');
    await page.fill('[data-testid="dosage-input"]', '81mg');
    await page.fill('[data-testid="frequency-input"]', 'Once daily');
    
    // Save health record
    await page.click('[data-testid="save-health-record-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Health record saved successfully');
    
    // Should show new record in patient timeline
    await expect(page.locator('[data-testid="health-record-item"]')).toContainText('Routine checkup');
  });

  test('view and edit existing health records', async ({ page }) => {
    await page.goto(`${BASE_URL}/patients`);
    await page.click('[data-testid="patient-card"]:first-of-type');
    
    // Click on existing health record
    await page.click('[data-testid="health-record-item"]:first-of-type');
    
    // Should show health record details
    await expect(page.locator('[data-testid="health-record-details"]')).toBeVisible();
    
    // Edit health record
    await page.click('[data-testid="edit-health-record-button"]');
    
    // Update diagnosis
    await page.fill('[data-testid="diagnosis-textarea"]', 'Updated diagnosis');
    
    // Save changes
    await page.click('[data-testid="save-health-record-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Health record updated successfully');
    
    // Should show updated information
    await expect(page.locator('[data-testid="diagnosis-text"]')).toContainText('Updated diagnosis');
  });
});

test.describe('Real-time Features Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Login as doctor
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
  });

  test('real-time notifications', async ({ page }) => {
    // Navigate to dashboard
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Should show notification bell
    await expect(page.locator('[data-testid="notification-bell"]')).toBeVisible();
    
    // Click notification bell
    await page.click('[data-testid="notification-bell"]');
    
    // Should show notifications dropdown
    await expect(page.locator('[data-testid="notifications-dropdown"]')).toBeVisible();
    
    // Should show recent notifications
    await expect(page.locator('[data-testid="notification-item"]')).toBeVisible();
  });

  test('live health data updates', async ({ page }) => {
    await page.goto(`${BASE_URL}/patients`);
    await page.click('[data-testid="patient-card"]:first-of-type');
    
    // Should show live data indicator
    await expect(page.locator('[data-testid="live-data-indicator"]')).toBeVisible();
    
    // Should show real-time vital signs if available
    const vitalSigns = page.locator('[data-testid="vital-signs-live"]');
    if (await vitalSigns.isVisible()) {
      await expect(vitalSigns).toContainText('Live');
    }
  });
});

test.describe('Administrative Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.admin.email);
    await page.fill('[data-testid="password-input"]', testUsers.admin.password);
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
  });

  test('user management workflow', async ({ page }) => {
    // Navigate to user management
    await page.click('[data-testid="admin-menu"]');
    await page.click('[data-testid="user-management-link"]');
    
    await expect(page).toHaveURL(`${BASE_URL}/admin/users`);
    
    // Should show user list
    await expect(page.locator('[data-testid="user-table"]')).toBeVisible();
    
    // Add new user
    await page.click('[data-testid="add-user-button"]');
    
    // Fill user form
    await page.fill('[data-testid="firstName-input"]', 'New');
    await page.fill('[data-testid="lastName-input"]', 'User');
    await page.fill('[data-testid="email-input"]', 'newuser@test.com');
    await page.selectOption('[data-testid="role-select"]', 'nurse');
    await page.fill('[data-testid="password-input"]', 'NewUserPassword123!');
    
    // Save user
    await page.click('[data-testid="save-user-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="success-message"]')).toContainText('User created successfully');
    
    // Should show new user in list
    await expect(page.locator('text=New User')).toBeVisible();
  });

  test('system monitoring workflow', async ({ page }) => {
    // Navigate to system monitoring
    await page.click('[data-testid="admin-menu"]');
    await page.click('[data-testid="system-monitoring-link"]');
    
    await expect(page).toHaveURL(`${BASE_URL}/admin/monitoring`);
    
    // Should show system metrics
    await expect(page.locator('[data-testid="system-metrics"]')).toBeVisible();
    
    // Should show performance charts
    await expect(page.locator('[data-testid="performance-chart"]')).toBeVisible();
    
    // Should show error logs
    await expect(page.locator('[data-testid="error-logs"]')).toBeVisible();
  });
});

test.describe('Mobile Responsiveness Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Login as doctor
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
  });

  test('mobile navigation workflow', async ({ page }) => {
    // Should show mobile menu button
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible();
    
    // Open mobile menu
    await page.click('[data-testid="mobile-menu-button"]');
    
    // Should show navigation menu
    await expect(page.locator('[data-testid="mobile-nav-menu"]')).toBeVisible();
    
    // Navigate to patients
    await page.click('[data-testid="patients-nav-mobile"]');
    
    await expect(page).toHaveURL(`${BASE_URL}/patients`);
    
    // Menu should close
    await expect(page.locator('[data-testid="mobile-nav-menu"]')).not.toBeVisible();
  });

  test('mobile patient form workflow', async ({ page }) => {
    await page.goto(`${BASE_URL}/patients/new`);
    
    // Should show mobile-optimized form
    await expect(page.locator('[data-testid="mobile-patient-form"]')).toBeVisible();
    
    // Should have swipeable tabs
    await expect(page.locator('[data-testid="swipeable-tabs"]')).toBeVisible();
    
    // Fill form on mobile
    await page.fill('[data-testid="firstName-input"]', 'Mobile');
    await page.fill('[data-testid="lastName-input"]', 'Patient');
    
    // Swipe to next tab
    await page.locator('[data-testid="swipeable-tabs"]').swipeLeft();
    
    // Should show next tab content
    await expect(page.locator('[data-testid="address-tab-content"]')).toBeVisible();
  });
});

test.describe('Accessibility Workflows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
  });

  test('keyboard navigation workflow', async ({ page }) => {
    // Should be able to navigate with Tab key
    await page.keyboard.press('Tab');
    
    // First focusable element should be focused
    const focusedElement = await page.locator(':focus');
    await expect(focusedElement).toBeVisible();
    
    // Continue tabbing through elements
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Should be able to activate elements with Enter/Space
    await page.keyboard.press('Enter');
  });

  test('screen reader compatibility', async ({ page }) => {
    // Check for proper ARIA labels
    const buttons = await page.locator('button').all();
    for (const button of buttons) {
      const ariaLabel = await button.getAttribute('aria-label');
      const textContent = await button.textContent();
      
      // Button should have either aria-label or text content
      expect(ariaLabel || textContent).toBeTruthy();
    }
    
    // Check for proper heading structure
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    expect(headings.length).toBeGreaterThan(0);
    
    // Check for form labels
    const inputs = await page.locator('input').all();
    for (const input of inputs) {
      const id = await input.getAttribute('id');
      if (id) {
        const label = page.locator(`label[for="${id}"]`);
        await expect(label).toBeVisible();
      }
    }
  });
});

test.describe('Performance Workflows', () => {
  test('page load performance', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto(BASE_URL);
    
    const loadTime = Date.now() - startTime;
    
    // Page should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
    
    // Check for performance metrics
    const performanceMetrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart
      };
    });
    
    expect(performanceMetrics.domContentLoaded).toBeLessThan(2000);
    expect(performanceMetrics.loadComplete).toBeLessThan(3000);
  });

  test('large dataset handling', async ({ page }) => {
    // Login as doctor
    await page.goto(`${BASE_URL}/login`);
    await page.fill('[data-testid="email-input"]', testUsers.doctor.email);
    await page.fill('[data-testid="password-input"]', testUsers.doctor.password);
    await page.click('[data-testid="login-button"]');
    
    // Navigate to patients with large dataset
    await page.goto(`${BASE_URL}/patients?limit=1000`);
    
    // Should handle large dataset without freezing
    await expect(page.locator('[data-testid="patient-list"]')).toBeVisible({ timeout: 10000 });
    
    // Should implement virtual scrolling or pagination
    const patientCards = await page.locator('[data-testid="patient-card"]').count();
    expect(patientCards).toBeLessThanOrEqual(50); // Should limit rendered items
  });
});
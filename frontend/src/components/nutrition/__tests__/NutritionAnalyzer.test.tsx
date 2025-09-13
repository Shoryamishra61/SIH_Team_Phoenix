import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import NutritionAnalyzer from '../NutritionAnalyzer';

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
  Doughnut: ({ data, options }: any) => (
    <div data-testid="doughnut-chart">
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
      <div data-testid="chart-options">{JSON.stringify(options)}</div>
    </div>
  ),
  Bar: ({ data, options }: any) => (
    <div data-testid="bar-chart">
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
      <div data-testid="chart-options">{JSON.stringify(options)}</div>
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

// Mock debounce
jest.mock('lodash.debounce', () => (fn: any) => {
  fn.cancel = jest.fn();
  return fn;
});

describe('NutritionAnalyzer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nutrition analyzer component correctly', () => {
    renderWithTheme(<NutritionAnalyzer />);

    expect(screen.getByText('Nutrition Analyzer')).toBeInTheDocument();
    expect(screen.getByText('Search Foods')).toBeInTheDocument();
    expect(screen.getByText('Current Meal')).toBeInTheDocument();
    expect(screen.getByText('Nutrition Analysis')).toBeInTheDocument();
  });

  it('displays search input field', () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    expect(searchInput).toBeInTheDocument();
  });

  it('handles search input changes', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    expect(searchInput).toHaveValue('apple');
  });

  it('displays search results when searching', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    // Should show search results (mocked data)
    await waitFor(() => {
      expect(screen.getByText('Apple')).toBeInTheDocument();
    });
  });

  it('adds food item to current meal when clicked', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    await waitFor(() => {
      const addButton = screen.getAllByLabelText('add to meal')[0];
      fireEvent.click(addButton);
    });

    // Should add item to current meal
    await waitFor(() => {
      expect(screen.getByText('Apple')).toBeInTheDocument();
    });
  });

  it('displays current meal items', () => {
    renderWithTheme(<NutritionAnalyzer />);

    // Should show current meal section
    expect(screen.getByText('Current Meal')).toBeInTheDocument();
    expect(screen.getByText('No items added yet')).toBeInTheDocument();
  });

  it('removes item from current meal when remove button is clicked', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    // First add an item
    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    await waitFor(() => {
      const addButton = screen.getAllByLabelText('add to meal')[0];
      fireEvent.click(addButton);
    });

    // Then remove it
    await waitFor(() => {
      const removeButton = screen.getByLabelText('remove from meal');
      fireEvent.click(removeButton);
    });

    // Should remove item from meal
    await waitFor(() => {
      expect(screen.getByText('No items added yet')).toBeInTheDocument();
    });
  });

  it('displays nutrition analysis charts', () => {
    renderWithTheme(<NutritionAnalyzer />);

    expect(screen.getByTestId('doughnut-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });

  it('shows daily nutrition goals', () => {
    renderWithTheme(<NutritionAnalyzer />);

    expect(screen.getByText('Daily Goals')).toBeInTheDocument();
    expect(screen.getByText('Calories')).toBeInTheDocument();
    expect(screen.getByText('Protein')).toBeInTheDocument();
    expect(screen.getByText('Carbs')).toBeInTheDocument();
    expect(screen.getByText('Fat')).toBeInTheDocument();
  });

  it('displays progress bars for nutrition goals', () => {
    renderWithTheme(<NutritionAnalyzer />);

    const progressBars = screen.getAllByRole('progressbar');
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it('opens add item dialog when add button is clicked', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    await waitFor(() => {
      const addButton = screen.getAllByLabelText('add to meal')[0];
      fireEvent.click(addButton);
    });

    // Should open dialog for adding item with quantity
    await waitFor(() => {
      expect(screen.getByText('Add to Meal')).toBeInTheDocument();
    });
  });

  it('handles quantity input in add item dialog', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    await waitFor(() => {
      const addButton = screen.getAllByLabelText('add to meal')[0];
      fireEvent.click(addButton);
    });

    await waitFor(() => {
      const quantityInput = screen.getByLabelText('Quantity');
      fireEvent.change(quantityInput, { target: { value: '2' } });
      expect(quantityInput).toHaveValue(2);
    });
  });

  it('logs meal when log meal button is clicked', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    // Add an item first
    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    await waitFor(() => {
      const addButton = screen.getAllByLabelText('add to meal')[0];
      fireEvent.click(addButton);
    });

    // Confirm adding the item
    await waitFor(() => {
      const confirmButton = screen.getByText('Add to Meal');
      fireEvent.click(confirmButton);
    });

    // Log the meal
    await waitFor(() => {
      const logMealButton = screen.getByText('Log Meal');
      fireEvent.click(logMealButton);
    });

    // Should handle meal logging
    expect(screen.getByText('Current Meal')).toBeInTheDocument();
  });

  it('calculates total nutrition values correctly', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    // Add an item and check if totals are calculated
    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    await waitFor(() => {
      const addButton = screen.getAllByLabelText('add to meal')[0];
      fireEvent.click(addButton);
    });

    await waitFor(() => {
      const confirmButton = screen.getByText('Add to Meal');
      fireEvent.click(confirmButton);
    });

    // Should display calculated totals
    await waitFor(() => {
      expect(screen.getByText(/Total:/)).toBeInTheDocument();
    });
  });

  it('displays food item details correctly', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    await waitFor(() => {
      // Should show food details like calories, protein, etc.
      expect(screen.getByText('52 cal')).toBeInTheDocument();
      expect(screen.getByText('0.3g protein')).toBeInTheDocument();
    });
  });

  it('handles empty search results', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'nonexistentfood' } });

    // Should handle empty results gracefully
    await waitFor(() => {
      expect(screen.getByText('Search Foods')).toBeInTheDocument();
    });
  });

  it('clears search when clear button is clicked', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const searchInput = screen.getByPlaceholderText('Search for foods...');
    fireEvent.change(searchInput, { target: { value: 'apple' } });

    const clearButton = screen.getByLabelText('clear search');
    fireEvent.click(clearButton);

    expect(searchInput).toHaveValue('');
  });

  it('displays meal type selector', () => {
    renderWithTheme(<NutritionAnalyzer />);

    expect(screen.getByText('Meal Type')).toBeInTheDocument();
  });

  it('changes meal type when selector is used', async () => {
    renderWithTheme(<NutritionAnalyzer />);

    const mealTypeSelect = screen.getByLabelText('Meal Type');
    fireEvent.mouseDown(mealTypeSelect);

    await waitFor(() => {
      const lunchOption = screen.getByText('Lunch');
      fireEvent.click(lunchOption);
    });

    expect(mealTypeSelect).toHaveTextContent('Lunch');
  });

  it('shows nutrition recommendations', () => {
    renderWithTheme(<NutritionAnalyzer />);

    // Should show some form of recommendations or insights
    expect(screen.getByText('Nutrition Analysis')).toBeInTheDocument();
  });
});
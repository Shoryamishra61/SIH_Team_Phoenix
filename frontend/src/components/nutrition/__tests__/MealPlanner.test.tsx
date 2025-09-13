import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import MealPlanner from '../MealPlanner';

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
  Line: ({ data, options }: any) => (
    <div data-testid="line-chart">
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

// Mock date-fns
jest.mock('date-fns', () => ({
  format: (date: Date, formatStr: string) => {
    if (formatStr === 'MMMM yyyy') return 'January 2024';
    if (formatStr === 'MMM d') return 'Jan 1';
    if (formatStr === 'EEEE') return 'Monday';
    return date.toISOString().split('T')[0];
  },
  startOfWeek: (date: Date) => new Date(2024, 0, 1),
  addDays: (date: Date, days: number) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000),
  isSameDay: (date1: Date, date2: Date) => date1.getDate() === date2.getDate(),
  isToday: (date: Date) => date.getDate() === new Date().getDate()
}));

describe('MealPlanner', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders meal planner component correctly', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Meal Planner')).toBeInTheDocument();
    expect(screen.getByText('Weekly Overview')).toBeInTheDocument();
    expect(screen.getByText('Today\'s Meals')).toBeInTheDocument();
  });

  it('displays calendar navigation', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByLabelText('previous week')).toBeInTheDocument();
    expect(screen.getByLabelText('next week')).toBeInTheDocument();
    expect(screen.getByText('January 2024')).toBeInTheDocument();
  });

  it('navigates to previous week when previous button is clicked', () => {
    renderWithTheme(<MealPlanner />);

    const prevButton = screen.getByLabelText('previous week');
    fireEvent.click(prevButton);

    // Should navigate to previous week
    expect(prevButton).toBeInTheDocument();
  });

  it('navigates to next week when next button is clicked', () => {
    renderWithTheme(<MealPlanner />);

    const nextButton = screen.getByLabelText('next week');
    fireEvent.click(nextButton);

    // Should navigate to next week
    expect(nextButton).toBeInTheDocument();
  });

  it('displays days of the week', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Monday')).toBeInTheDocument();
    expect(screen.getByText('Jan 1')).toBeInTheDocument();
  });

  it('shows meal slots for each day', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getAllByText('Breakfast')).toHaveLength(7);
    expect(screen.getAllByText('Lunch')).toHaveLength(7);
    expect(screen.getAllByText('Dinner')).toHaveLength(7);
    expect(screen.getAllByText('Snacks')).toHaveLength(7);
  });

  it('opens add meal dialog when add button is clicked', async () => {
    renderWithTheme(<MealPlanner />);

    const addButtons = screen.getAllByLabelText('add meal');
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Add Meal')).toBeInTheDocument();
    });
  });

  it('displays meal suggestions in add meal dialog', async () => {
    renderWithTheme(<MealPlanner />);

    const addButtons = screen.getAllByLabelText('add meal');
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Meal Suggestions')).toBeInTheDocument();
      expect(screen.getByText('Grilled Chicken Salad')).toBeInTheDocument();
      expect(screen.getByText('Quinoa Bowl')).toBeInTheDocument();
    });
  });

  it('adds meal when suggestion is selected', async () => {
    renderWithTheme(<MealPlanner />);

    const addButtons = screen.getAllByLabelText('add meal');
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      const suggestion = screen.getByText('Grilled Chicken Salad');
      fireEvent.click(suggestion);
    });

    await waitFor(() => {
      const confirmButton = screen.getByText('Add Meal');
      fireEvent.click(confirmButton);
    });

    // Should add meal to the planner
    await waitFor(() => {
      expect(screen.getByText('Grilled Chicken Salad')).toBeInTheDocument();
    });
  });

  it('displays today\'s meals section', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Today\'s Meals')).toBeInTheDocument();
    expect(screen.getByText('Breakfast')).toBeInTheDocument();
    expect(screen.getByText('Lunch')).toBeInTheDocument();
    expect(screen.getByText('Dinner')).toBeInTheDocument();
  });

  it('shows nutrition summary for today', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Nutrition Summary')).toBeInTheDocument();
    expect(screen.getByText('Calories')).toBeInTheDocument();
    expect(screen.getByText('Protein')).toBeInTheDocument();
    expect(screen.getByText('Carbs')).toBeInTheDocument();
    expect(screen.getByText('Fat')).toBeInTheDocument();
  });

  it('displays progress bars for nutrition goals', () => {
    renderWithTheme(<MealPlanner />);

    const progressBars = screen.getAllByRole('progressbar');
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it('shows weekly nutrition chart', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
  });

  it('displays shopping list section', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Shopping List')).toBeInTheDocument();
    expect(screen.getByText('Generate List')).toBeInTheDocument();
  });

  it('generates shopping list when button is clicked', async () => {
    renderWithTheme(<MealPlanner />);

    const generateButton = screen.getByText('Generate List');
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(screen.getByText('Chicken breast')).toBeInTheDocument();
      expect(screen.getByText('Mixed greens')).toBeInTheDocument();
    });
  });

  it('allows checking off shopping list items', async () => {
    renderWithTheme(<MealPlanner />);

    const generateButton = screen.getByText('Generate List');
    fireEvent.click(generateButton);

    await waitFor(() => {
      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[0]);
      expect(checkboxes[0]).toBeChecked();
    });
  });

  it('removes meal when delete button is clicked', async () => {
    renderWithTheme(<MealPlanner />);

    // First add a meal
    const addButtons = screen.getAllByLabelText('add meal');
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      const suggestion = screen.getByText('Grilled Chicken Salad');
      fireEvent.click(suggestion);
    });

    await waitFor(() => {
      const confirmButton = screen.getByText('Add Meal');
      fireEvent.click(confirmButton);
    });

    // Then remove it
    await waitFor(() => {
      const deleteButton = screen.getByLabelText('remove meal');
      fireEvent.click(deleteButton);
    });

    // Should remove meal from planner
    await waitFor(() => {
      expect(screen.queryByText('Grilled Chicken Salad')).not.toBeInTheDocument();
    });
  });

  it('displays meal details when meal is clicked', async () => {
    renderWithTheme(<MealPlanner />);

    // Add a meal first
    const addButtons = screen.getAllByLabelText('add meal');
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      const suggestion = screen.getByText('Grilled Chicken Salad');
      fireEvent.click(suggestion);
    });

    await waitFor(() => {
      const confirmButton = screen.getByText('Add Meal');
      fireEvent.click(confirmButton);
    });

    // Click on the meal to view details
    await waitFor(() => {
      const meal = screen.getByText('Grilled Chicken Salad');
      fireEvent.click(meal);
    });

    // Should show meal details
    await waitFor(() => {
      expect(screen.getByText('Meal Details')).toBeInTheDocument();
    });
  });

  it('shows meal prep suggestions', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Meal Prep Tips')).toBeInTheDocument();
  });

  it('displays calorie distribution chart', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });

  it('handles empty meal slots correctly', () => {
    renderWithTheme(<MealPlanner />);

    const emptySlots = screen.getAllByText('Add meal');
    expect(emptySlots.length).toBeGreaterThan(0);
  });

  it('shows meal type badges', async () => {
    renderWithTheme(<MealPlanner />);

    // Add a meal and check for badges
    const addButtons = screen.getAllByLabelText('add meal');
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      const suggestion = screen.getByText('Grilled Chicken Salad');
      fireEvent.click(suggestion);
    });

    await waitFor(() => {
      const confirmButton = screen.getByText('Add Meal');
      fireEvent.click(confirmButton);
    });

    // Should show meal type badge
    await waitFor(() => {
      expect(screen.getByText('Healthy')).toBeInTheDocument();
    });
  });

  it('allows editing meal portions', async () => {
    renderWithTheme(<MealPlanner />);

    // Add a meal first
    const addButtons = screen.getAllByLabelText('add meal');
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      const suggestion = screen.getByText('Grilled Chicken Salad');
      fireEvent.click(suggestion);
    });

    // Should allow editing portions in the dialog
    await waitFor(() => {
      const portionInput = screen.getByLabelText('Portions');
      fireEvent.change(portionInput, { target: { value: '2' } });
      expect(portionInput).toHaveValue(2);
    });
  });

  it('displays weekly calorie goal progress', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Weekly Goals')).toBeInTheDocument();
    expect(screen.getByText(/\d+\/\d+ kcal/)).toBeInTheDocument();
  });

  it('shows meal timing recommendations', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Optimal Timing')).toBeInTheDocument();
  });

  it('handles meal plan export', async () => {
    renderWithTheme(<MealPlanner />);

    const exportButton = screen.getByText('Export Plan');
    fireEvent.click(exportButton);

    // Should handle export functionality
    expect(exportButton).toBeInTheDocument();
  });

  it('displays nutritional balance indicators', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Balance Score')).toBeInTheDocument();
  });

  it('shows meal variety suggestions', () => {
    renderWithTheme(<MealPlanner />);

    expect(screen.getByText('Variety Score')).toBeInTheDocument();
  });
});
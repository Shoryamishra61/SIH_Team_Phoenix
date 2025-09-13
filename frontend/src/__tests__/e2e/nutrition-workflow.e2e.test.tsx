import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import NutritionDashboard from '../../pages/NutritionDashboard';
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
      emitMealData: jest.fn(),
      onMealUpdate: jest.fn(),
      onNutritionUpdate: jest.fn(),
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
  ),
  Radar: ({ data, options }: any) => (
    <div data-testid="radar-chart">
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

const mockFoodData = {
  foods: [
    {
      _id: '1',
      name: 'Chicken Breast',
      calories: 165,
      protein: 31,
      carbs: 0,
      fat: 3.6,
      fiber: 0,
      sugar: 0,
      sodium: 74,
      servingSize: '100g',
      category: 'protein'
    },
    {
      _id: '2',
      name: 'Brown Rice',
      calories: 111,
      protein: 2.6,
      carbs: 23,
      fat: 0.9,
      fiber: 1.8,
      sugar: 0.4,
      sodium: 5,
      servingSize: '100g',
      category: 'grains'
    }
  ],
  pagination: { total: 2, page: 1, pages: 1 }
};

const mockMealPlan = {
  _id: '1',
  userId: 'user1',
  date: new Date().toISOString(),
  meals: {
    breakfast: [
      {
        foodId: '1',
        name: 'Oatmeal',
        quantity: 1,
        unit: 'cup',
        calories: 150,
        protein: 5,
        carbs: 27,
        fat: 3
      }
    ],
    lunch: [
      {
        foodId: '2',
        name: 'Chicken Salad',
        quantity: 1,
        unit: 'serving',
        calories: 300,
        protein: 25,
        carbs: 10,
        fat: 15
      }
    ],
    dinner: [],
    snacks: []
  },
  totalNutrition: {
    calories: 450,
    protein: 30,
    carbs: 37,
    fat: 18
  }
};

describe('Nutrition Workflow E2E Tests', () => {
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
    mockFetch(mockFoodData);
  });

  it('should render complete nutrition dashboard', async () => {
    renderWithProviders(<NutritionDashboard />);

    // Check main dashboard elements
    expect(screen.getByText('Nutrition Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Meal Planner')).toBeInTheDocument();
    expect(screen.getByText('Nutrition Analyzer')).toBeInTheDocument();
    expect(screen.getByText('Food Search')).toBeInTheDocument();

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Today\'s Nutrition')).toBeInTheDocument();
    });
  });

  it('should handle complete meal planning workflow', async () => {
    mockFetch(mockMealPlan);
    
    renderWithProviders(<NutritionDashboard />);

    // 1. Navigate to meal planner
    const mealPlannerTab = screen.getByText('Meal Planner');
    fireEvent.click(mealPlannerTab);

    await waitFor(() => {
      expect(screen.getByText('Weekly Meal Plan')).toBeInTheDocument();
    });

    // 2. Add meal to breakfast
    const addBreakfastButton = screen.getByTestId('add-breakfast-meal');
    fireEvent.click(addBreakfastButton);

    await waitFor(() => {
      expect(screen.getByText('Add Meal')).toBeInTheDocument();
    });

    // 3. Search for food
    const foodSearchInput = screen.getByLabelText('Search foods');
    fireEvent.change(foodSearchInput, { target: { value: 'chicken' } });

    // Mock search results
    mockFetch(mockFoodData);
    
    await waitFor(() => {
      expect(screen.getByText('Chicken Breast')).toBeInTheDocument();
    });

    // 4. Select food and set quantity
    const chickenOption = screen.getByText('Chicken Breast');
    fireEvent.click(chickenOption);

    const quantityInput = screen.getByLabelText('Quantity');
    fireEvent.change(quantityInput, { target: { value: '150' } });

    // 5. Add to meal plan
    mockFetch({ message: 'Meal added successfully' }, 201);
    const addMealButton = screen.getByText('Add to Meal Plan');
    fireEvent.click(addMealButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/nutrition/meal-plans'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-auth-token'
          })
        })
      );
    });
  });

  it('should handle nutrition analysis workflow', async () => {
    renderWithProviders(<NutritionDashboard />);

    // Navigate to nutrition analyzer
    const analyzerTab = screen.getByText('Nutrition Analyzer');
    fireEvent.click(analyzerTab);

    await waitFor(() => {
      expect(screen.getByText('Analyze Your Meal')).toBeInTheDocument();
    });

    // Add multiple foods to analysis
    const searchInput = screen.getByLabelText('Search foods to analyze');
    fireEvent.change(searchInput, { target: { value: 'chicken' } });

    await waitFor(() => {
      const addButton = screen.getByTestId('add-chicken-breast');
      fireEvent.click(addButton);
    });

    // Set quantity
    const quantityInput = screen.getByLabelText('Quantity (g)');
    fireEvent.change(quantityInput, { target: { value: '200' } });

    // Add second food
    fireEvent.change(searchInput, { target: { value: 'rice' } });
    
    await waitFor(() => {
      const addRiceButton = screen.getByTestId('add-brown-rice');
      fireEvent.click(addRiceButton);
    });

    // Analyze nutrition
    mockFetch({
      totalNutrition: {
        calories: 441,
        protein: 64.2,
        carbs: 23,
        fat: 8.1,
        fiber: 1.8,
        sugar: 0.4,
        sodium: 153
      },
      breakdown: [
        { name: 'Chicken Breast', calories: 330, protein: 62, carbs: 0, fat: 7.2 },
        { name: 'Brown Rice', calories: 111, protein: 2.6, carbs: 23, fat: 0.9 }
      ],
      recommendations: [
        'Add vegetables for more fiber and vitamins',
        'Consider adding healthy fats like avocado'
      ]
    });

    const analyzeButton = screen.getByText('Analyze Nutrition');
    fireEvent.click(analyzeButton);

    // Verify analysis results
    await waitFor(() => {
      expect(screen.getByText('441')).toBeInTheDocument(); // Total calories
      expect(screen.getByText('64.2g')).toBeInTheDocument(); // Protein
      expect(screen.getByTestId('nutrition-breakdown')).toBeInTheDocument();
    });

    // Check recommendations
    expect(screen.getByText(/Add vegetables for more fiber/)).toBeInTheDocument();
  });

  it('should handle meal logging and progress tracking', async () => {
    renderWithProviders(<NutritionDashboard />);

    // Navigate to progress tracking
    const progressTab = screen.getByText('Progress');
    fireEvent.click(progressTab);

    await waitFor(() => {
      expect(screen.getByText('Nutrition Progress')).toBeInTheDocument();
    });

    // Log a meal
    const logMealButton = screen.getByText('Log Meal');
    fireEvent.click(logMealButton);

    await waitFor(() => {
      expect(screen.getByText('Log Your Meal')).toBeInTheDocument();
    });

    // Select meal type
    const mealTypeSelect = screen.getByLabelText('Meal Type');
    fireEvent.change(mealTypeSelect, { target: { value: 'lunch' } });

    // Add food items
    const foodInput = screen.getByLabelText('Food Item');
    fireEvent.change(foodInput, { target: { value: 'Grilled Salmon' } });

    const caloriesInput = screen.getByLabelText('Calories');
    fireEvent.change(caloriesInput, { target: { value: '350' } });

    // Submit meal log
    mockFetch({ message: 'Meal logged successfully' }, 201);
    const submitButton = screen.getByText('Log Meal');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/nutrition/log'),
        expect.objectContaining({
          method: 'POST'
        })
      );
    });

    // Verify progress update
    mockFetch({
      dailyProgress: {
        calories: { consumed: 350, target: 2000, percentage: 17.5 },
        protein: { consumed: 25, target: 150, percentage: 16.7 },
        carbs: { consumed: 0, target: 250, percentage: 0 },
        fat: { consumed: 15, target: 67, percentage: 22.4 }
      },
      weeklyTrends: {
        calories: [1800, 1950, 2100, 1850, 2000, 1900, 350],
        weight: [70, 69.8, 69.9, 69.7, 69.6, 69.5, 69.4]
      }
    });

    await waitFor(() => {
      expect(screen.getByText('17.5%')).toBeInTheDocument(); // Calorie progress
    });
  });

  it('should generate and manage shopping lists', async () => {
    renderWithProviders(<NutritionDashboard />);

    // Navigate to shopping list
    const shoppingTab = screen.getByText('Shopping List');
    fireEvent.click(shoppingTab);

    await waitFor(() => {
      expect(screen.getByText('Weekly Shopping List')).toBeInTheDocument();
    });

    // Generate shopping list from meal plan
    mockFetch({
      shoppingList: {
        _id: '1',
        userId: 'user1',
        weekStartDate: new Date().toISOString(),
        items: [
          {
            name: 'Chicken Breast',
            quantity: 1.5,
            unit: 'kg',
            category: 'Meat & Poultry',
            estimated_price: 15.99,
            purchased: false
          },
          {
            name: 'Brown Rice',
            quantity: 2,
            unit: 'cups',
            category: 'Grains',
            estimated_price: 3.49,
            purchased: false
          }
        ],
        totalEstimatedCost: 19.48
      }
    });

    const generateButton = screen.getByText('Generate from Meal Plan');
    fireEvent.click(generateButton);

    // Verify shopping list items
    await waitFor(() => {
      expect(screen.getByText('Chicken Breast')).toBeInTheDocument();
      expect(screen.getByText('Brown Rice')).toBeInTheDocument();
      expect(screen.getByText('$19.48')).toBeInTheDocument(); // Total cost
    });

    // Mark item as purchased
    const chickenCheckbox = screen.getByLabelText('Mark Chicken Breast as purchased');
    fireEvent.click(chickenCheckbox);

    mockFetch({ message: 'Item updated' });
    
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/nutrition/shopping-list'),
        expect.objectContaining({
          method: 'PATCH'
        })
      );
    });
  });

  it('should provide personalized nutrition recommendations', async () => {
    renderWithProviders(<NutritionDashboard />);

    // Navigate to recommendations
    const recommendationsTab = screen.getByText('Recommendations');
    fireEvent.click(recommendationsTab);

    await waitFor(() => {
      expect(screen.getByText('Personalized Recommendations')).toBeInTheDocument();
    });

    // Mock recommendations data
    mockFetch({
      recommendations: [
        {
          type: 'meal',
          title: 'High Protein Breakfast',
          description: 'Try Greek yogurt with berries and nuts',
          calories: 300,
          protein: 20,
          reason: 'Based on your fitness goals',
          priority: 'high'
        },
        {
          type: 'nutrient',
          title: 'Increase Fiber Intake',
          description: 'Add more vegetables and whole grains',
          target: '25g daily',
          current: '15g daily',
          reason: 'For better digestive health',
          priority: 'medium'
        }
      ],
      nutritionalGaps: {
        fiber: { current: 15, target: 25, deficit: 10 },
        omega3: { current: 0.5, target: 1.5, deficit: 1.0 }
      }
    });

    // Verify recommendations display
    await waitFor(() => {
      expect(screen.getByText('High Protein Breakfast')).toBeInTheDocument();
      expect(screen.getByText('Increase Fiber Intake')).toBeInTheDocument();
      expect(screen.getByText(/Greek yogurt with berries/)).toBeInTheDocument();
    });

    // Test recommendation interaction
    const viewDetailsButton = screen.getByText('View Details');
    fireEvent.click(viewDetailsButton);

    await waitFor(() => {
      expect(screen.getByText('Recommendation Details')).toBeInTheDocument();
    });
  });

  it('should handle real-time nutrition updates via WebSocket', async () => {
    const mockWebSocket = {
      connect: jest.fn(),
      disconnect: jest.fn(),
      emitMealData: jest.fn(),
      onMealUpdate: jest.fn(),
      onNutritionUpdate: jest.fn((callback) => {
        // Simulate real-time nutrition update
        setTimeout(() => {
          callback({
            type: 'meal_logged',
            data: {
              mealType: 'breakfast',
              calories: 350,
              protein: 15,
              timestamp: new Date().toISOString()
            }
          });
        }, 100);
      }),
      isConnected: jest.fn(() => true)
    };

    (WebSocketService.getInstance as jest.Mock).mockReturnValue(mockWebSocket);

    renderWithProviders(<NutritionDashboard />);

    // Verify WebSocket connection
    expect(mockWebSocket.connect).toHaveBeenCalled();
    expect(mockWebSocket.onNutritionUpdate).toHaveBeenCalled();

    // Wait for real-time update
    await waitFor(() => {
      expect(screen.getByText(/meal logged/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should handle nutrition goal setting and tracking', async () => {
    renderWithProviders(<NutritionDashboard />);

    // Navigate to goals section
    const goalsTab = screen.getByText('Goals');
    fireEvent.click(goalsTab);

    await waitFor(() => {
      expect(screen.getByText('Nutrition Goals')).toBeInTheDocument();
    });

    // Set calorie goal
    const calorieGoalInput = screen.getByLabelText('Daily Calorie Goal');
    fireEvent.change(calorieGoalInput, { target: { value: '2200' } });

    // Set macronutrient goals
    const proteinGoalInput = screen.getByLabelText('Protein Goal (g)');
    fireEvent.change(proteinGoalInput, { target: { value: '165' } });

    const carbGoalInput = screen.getByLabelText('Carbohydrate Goal (g)');
    fireEvent.change(carbGoalInput, { target: { value: '275' } });

    const fatGoalInput = screen.getByLabelLabel('Fat Goal (g)');
    fireEvent.change(fatGoalInput, { target: { value: '73' } });

    // Save goals
    mockFetch({ message: 'Goals updated successfully' });
    const saveGoalsButton = screen.getByText('Save Goals');
    fireEvent.click(saveGoalsButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/nutrition/goals'),
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"calories":2200')
        })
      );
    });
  });

  it('should handle complete user nutrition workflow', async () => {
    // Mock all necessary API calls for complete workflow
    mockFetch(mockFoodData); // Initial food search
    
    renderWithProviders(<NutritionDashboard />);

    // 1. User searches for foods
    const searchInput = screen.getByLabelText('Search foods');
    fireEvent.change(searchInput, { target: { value: 'chicken' } });

    await waitFor(() => {
      expect(screen.getByText('Chicken Breast')).toBeInTheDocument();
    });

    // 2. User creates meal plan
    mockFetch(mockMealPlan, 201);
    const mealPlannerTab = screen.getByText('Meal Planner');
    fireEvent.click(mealPlannerTab);

    const addMealButton = screen.getByTestId('add-breakfast-meal');
    fireEvent.click(addMealButton);

    // 3. User analyzes nutrition
    const analyzerTab = screen.getByText('Nutrition Analyzer');
    fireEvent.click(analyzerTab);

    mockFetch({
      totalNutrition: { calories: 500, protein: 30, carbs: 40, fat: 20 },
      recommendations: ['Add more vegetables']
    });

    const analyzeButton = screen.getByText('Analyze Nutrition');
    fireEvent.click(analyzeButton);

    // 4. User logs meals
    const progressTab = screen.getByText('Progress');
    fireEvent.click(progressTab);

    mockFetch({ message: 'Meal logged' }, 201);
    const logMealButton = screen.getByText('Log Meal');
    fireEvent.click(logMealButton);

    // 5. User generates shopping list
    const shoppingTab = screen.getByText('Shopping List');
    fireEvent.click(shoppingTab);

    mockFetch({ shoppingList: { items: [], totalEstimatedCost: 0 } });
    const generateListButton = screen.getByText('Generate from Meal Plan');
    fireEvent.click(generateListButton);

    // Verify complete workflow completion
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(6); // All API calls made
    });
  });

  it('should handle error states and recovery', async () => {
    // Mock API error
    (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    renderWithProviders(<NutritionDashboard />);

    // Should display error message
    await waitFor(() => {
      expect(screen.getByText(/error loading/i)).toBeInTheDocument();
    });

    // Should show retry functionality
    const retryButton = screen.getByText('Retry');
    expect(retryButton).toBeInTheDocument();

    // Test error recovery
    mockFetch(mockFoodData);
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('Nutrition Dashboard')).toBeInTheDocument();
    });
  });

  it('should handle offline functionality', async () => {
    // Mock offline state
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false
    });

    renderWithProviders(<NutritionDashboard />);

    // Should show offline indicator
    await waitFor(() => {
      expect(screen.getByText(/offline mode/i)).toBeInTheDocument();
    });

    // Should allow offline meal logging
    const logMealButton = screen.getByText('Log Meal (Offline)');
    fireEvent.click(logMealButton);

    await waitFor(() => {
      expect(screen.getByText(/will sync when online/i)).toBeInTheDocument();
    });
  });
});
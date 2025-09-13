import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Autocomplete,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Paper,
  Stack,
  Divider,
  LinearProgress,
  CircularProgress,
  Alert,
  Tooltip,
  Badge,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Restaurant,
  Add,
  Remove,
  Search,
  Analytics,
  Timeline,
  LocalDining,
  Fastfood,
  Cake,
  LocalBar,
  Eco,
  Warning,
  CheckCircle,
  Info,
  Camera,
  QrCodeScanner,
  Share,
  Save,
  Print,
  Download,
  Refresh,
  FilterList,
  Sort,
  ViewList,
  ViewModule,
  Star,
  StarBorder,
  Delete,
  Edit,
  MoreVert,
  TrendingUp,
  TrendingDown,
  Balance
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { debounce } from 'lodash';

interface NutritionItem {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  category: string;
  servingSize: number;
  servingUnit: string;
  calories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
  };
  micros: {
    sodium: number;
    potassium: number;
    calcium: number;
    iron: number;
    vitaminC: number;
    vitaminD: number;
  };
  allergens: string[];
  healthScore: number;
  glycemicIndex?: number;
  organic?: boolean;
  verified: boolean;
}

interface MealItem {
  id: string;
  nutritionItem: NutritionItem;
  quantity: number;
  notes?: string;
  timestamp: Date;
}

interface NutritionGoals {
  calories: { min: number; max: number };
  protein: { min: number; max: number };
  carbs: { min: number; max: number };
  fat: { min: number; max: number };
  fiber: { min: number };
  sodium: { max: number };
}

interface NutritionAnalyzerProps {
  userId: string;
  goals: NutritionGoals;
  onMealLogged?: (meal: MealItem[]) => void;
  onGoalsUpdated?: (goals: NutritionGoals) => void;
  showNotification?: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

const NutritionAnalyzer: React.FC<NutritionAnalyzerProps> = ({
  userId,
  goals,
  onMealLogged,
  onGoalsUpdated,
  showNotification
}) => {
  const [currentMeal, setCurrentMeal] = useState<MealItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NutritionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [addItemDialog, setAddItemDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<NutritionItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [dailyProgress, setDailyProgress] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sodium: 0
  });

  // Mock nutrition database
  const mockNutritionItems: NutritionItem[] = [
    {
      id: '1',
      name: 'Grilled Chicken Breast',
      category: 'Protein',
      servingSize: 100,
      servingUnit: 'g',
      calories: 165,
      macros: {
        protein: 31,
        carbs: 0,
        fat: 3.6,
        fiber: 0,
        sugar: 0
      },
      micros: {
        sodium: 74,
        potassium: 256,
        calcium: 15,
        iron: 1,
        vitaminC: 0,
        vitaminD: 0.1
      },
      allergens: [],
      healthScore: 95,
      verified: true
    },
    {
      id: '2',
      name: 'Brown Rice',
      category: 'Grains',
      servingSize: 100,
      servingUnit: 'g',
      calories: 111,
      macros: {
        protein: 2.6,
        carbs: 23,
        fat: 0.9,
        fiber: 1.8,
        sugar: 0.4
      },
      micros: {
        sodium: 5,
        potassium: 43,
        calcium: 23,
        iron: 1.47,
        vitaminC: 0,
        vitaminD: 0
      },
      allergens: ['gluten'],
      healthScore: 78,
      glycemicIndex: 50,
      verified: true
    },
    {
      id: '3',
      name: 'Avocado',
      category: 'Fruits',
      servingSize: 100,
      servingUnit: 'g',
      calories: 160,
      macros: {
        protein: 2,
        carbs: 8.5,
        fat: 14.7,
        fiber: 6.7,
        sugar: 0.7
      },
      micros: {
        sodium: 7,
        potassium: 485,
        calcium: 12,
        iron: 0.6,
        vitaminC: 10,
        vitaminD: 0
      },
      allergens: [],
      healthScore: 92,
      organic: true,
      verified: true
    },
    {
      id: '4',
      name: 'Greek Yogurt',
      brand: 'Chobani',
      category: 'Dairy',
      servingSize: 170,
      servingUnit: 'g',
      calories: 100,
      macros: {
        protein: 17,
        carbs: 6,
        fat: 0,
        fiber: 0,
        sugar: 4
      },
      micros: {
        sodium: 65,
        potassium: 240,
        calcium: 200,
        iron: 0.1,
        vitaminC: 0,
        vitaminD: 0
      },
      allergens: ['dairy'],
      healthScore: 85,
      verified: true
    }
  ];

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string) => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        const filtered = mockNutritionItems.filter(item =>
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.brand?.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
        );
        setSearchResults(filtered);
        setLoading(false);
      }, 500);
    }, 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery, debouncedSearch]);

  const calculateMealTotals = () => {
    return currentMeal.reduce(
      (totals, item) => {
        const multiplier = item.quantity / item.nutritionItem.servingSize;
        return {
          calories: totals.calories + item.nutritionItem.calories * multiplier,
          protein: totals.protein + item.nutritionItem.macros.protein * multiplier,
          carbs: totals.carbs + item.nutritionItem.macros.carbs * multiplier,
          fat: totals.fat + item.nutritionItem.macros.fat * multiplier,
          fiber: totals.fiber + item.nutritionItem.macros.fiber * multiplier,
          sodium: totals.sodium + item.nutritionItem.micros.sodium * multiplier
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 }
    );
  };

  const addItemToMeal = () => {
    if (!selectedItem) return;

    const mealItem: MealItem = {
      id: Date.now().toString(),
      nutritionItem: selectedItem,
      quantity,
      timestamp: new Date()
    };

    setCurrentMeal(prev => [...prev, mealItem]);
    setAddItemDialog(false);
    setSelectedItem(null);
    setQuantity(1);
    showNotification?.('Item added to meal', 'success');
  };

  const removeItemFromMeal = (itemId: string) => {
    setCurrentMeal(prev => prev.filter(item => item.id !== itemId));
    showNotification?.('Item removed from meal', 'info');
  };

  const logMeal = () => {
    if (currentMeal.length === 0) {
      showNotification?.('Please add items to your meal first', 'warning');
      return;
    }

    onMealLogged?.(currentMeal);
    setCurrentMeal([]);
    showNotification?.('Meal logged successfully!', 'success');
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'protein': return <LocalDining />;
      case 'grains': return <Eco />;
      case 'fruits': return <Cake />;
      case 'vegetables': return <Eco />;
      case 'dairy': return <LocalBar />;
      case 'fats': return <Fastfood />;
      default: return <Restaurant />;
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return '#4caf50';
    if (score >= 60) return '#ff9800';
    return '#f44336';
  };

  const mealTotals = calculateMealTotals();

  const macroDistributionData = {
    labels: ['Protein', 'Carbs', 'Fat'],
    datasets: [
      {
        data: [mealTotals.protein * 4, mealTotals.carbs * 4, mealTotals.fat * 9],
        backgroundColor: ['#ff6384', '#36a2eb', '#ffce56'],
        borderWidth: 0
      }
    ]
  };

  const progressData = {
    labels: ['Calories', 'Protein', 'Carbs', 'Fat', 'Fiber'],
    datasets: [
      {
        label: 'Current',
        data: [
          (mealTotals.calories / goals.calories.max) * 100,
          (mealTotals.protein / goals.protein.max) * 100,
          (mealTotals.carbs / goals.carbs.max) * 100,
          (mealTotals.fat / goals.fat.max) * 100,
          (mealTotals.fiber / goals.fiber.min) * 100
        ],
        backgroundColor: 'rgba(33, 150, 243, 0.6)',
        borderColor: 'rgba(33, 150, 243, 1)',
        borderWidth: 1
      }
    ]
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" gap={1}>
          <Analytics color="primary" />
          Nutrition Analyzer
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Camera />}
            size="small"
          >
            Scan Food
          </Button>
          <Button
            variant="outlined"
            startIcon={<QrCodeScanner />}
            size="small"
          >
            Scan Barcode
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Search and Add Items */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Add Food Items
              </Typography>
              
              <TextField
                fullWidth
                placeholder="Search for food items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                }}
                sx={{ mb: 2 }}
              />

              {loading && (
                <Box display="flex" justifyContent="center" py={2}>
                  <CircularProgress size={24} />
                </Box>
              )}

              <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                {searchResults.map((item) => (
                  <ListItem
                    key={item.id}
                    sx={{
                      border: '1px solid #e0e0e0',
                      borderRadius: 1,
                      mb: 1,
                      '&:hover': { bgcolor: 'action.hover' }
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: getHealthScoreColor(item.healthScore) }}>
                        {getCategoryIcon(item.category)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="subtitle2">
                            {item.name}
                          </Typography>
                          {item.organic && (
                            <Chip size="small" label="Organic" color="success" />
                          )}
                          {item.verified && (
                            <CheckCircle fontSize="small" color="success" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {item.calories} cal per {item.servingSize}{item.servingUnit}
                          </Typography>
                          <Box display="flex" gap={1} mt={0.5}>
                            <Chip size="small" label={item.category} />
                            <Chip
                              size="small"
                              label={`Health Score: ${item.healthScore}`}
                              sx={{ bgcolor: getHealthScoreColor(item.healthScore), color: 'white' }}
                            />
                          </Box>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => {
                          setSelectedItem(item);
                          setAddItemDialog(true);
                        }}
                      >
                        Add
                      </Button>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Current Meal */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Current Meal
                </Typography>
                <Badge badgeContent={currentMeal.length} color="primary">
                  <Restaurant />
                </Badge>
              </Box>

              {currentMeal.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Typography color="text.secondary">
                    No items added yet. Search and add food items above.
                  </Typography>
                </Box>
              ) : (
                <>
                  <List sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
                    {currentMeal.map((item) => (
                      <ListItem key={item.id}>
                        <ListItemText
                          primary={item.nutritionItem.name}
                          secondary={`${item.quantity}${item.nutritionItem.servingUnit} • ${Math.round(
                            (item.nutritionItem.calories * item.quantity) / item.nutritionItem.servingSize
                          )} cal`}
                        />
                        <ListItemSecondaryAction>
                          <IconButton
                            size="small"
                            onClick={() => removeItemFromMeal(item.id)}
                          >
                            <Delete />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>

                  <Divider sx={{ my: 2 }} />

                  {/* Meal Summary */}
                  <Box mb={2}>
                    <Typography variant="subtitle2" gutterBottom>
                      Meal Summary
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2">
                          Calories: <strong>{Math.round(mealTotals.calories)}</strong>
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2">
                          Protein: <strong>{Math.round(mealTotals.protein)}g</strong>
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2">
                          Carbs: <strong>{Math.round(mealTotals.carbs)}g</strong>
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2">
                          Fat: <strong>{Math.round(mealTotals.fat)}g</strong>
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>

                  <Box display="flex" gap={1}>
                    <Button
                      variant="contained"
                      fullWidth
                      onClick={logMeal}
                    >
                      Log Meal
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => setShowAnalysis(true)}
                    >
                      Analyze
                    </Button>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Nutrition Analysis */}
        {currentMeal.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Nutritional Analysis
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Macronutrient Distribution
                    </Typography>
                    <Box height={200}>
                      <Doughnut data={macroDistributionData} options={{ maintainAspectRatio: false }} />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Goal Progress
                    </Typography>
                    <Box height={200}>
                      <Bar data={progressData} options={{ maintainAspectRatio: false }} />
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Add Item Dialog */}
      <Dialog open={addItemDialog} onClose={() => setAddItemDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Add {selectedItem?.name} to Meal
        </DialogTitle>
        <DialogContent>
          {selectedItem && (
            <Box>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Standard serving: {selectedItem.servingSize}{selectedItem.servingUnit} ({selectedItem.calories} calories)
              </Typography>
              
              <TextField
                fullWidth
                label="Quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                InputProps={{
                  endAdornment: selectedItem.servingUnit
                }}
                sx={{ mb: 2 }}
              />

              <Typography variant="body2">
                Total calories: <strong>
                  {Math.round((selectedItem.calories * quantity) / selectedItem.servingSize)}
                </strong>
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddItemDialog(false)}>Cancel</Button>
          <Button onClick={addItemToMeal} variant="contained">Add to Meal</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NutritionAnalyzer;
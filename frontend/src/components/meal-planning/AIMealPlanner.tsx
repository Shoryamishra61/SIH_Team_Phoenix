import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  IconButton,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Slider,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Tooltip,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  CircularProgress,
  LinearProgress,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Tabs,
  Tab,
  TabPanel,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  Restaurant as MealIcon,
  AutoAwesome as AIIcon,
  CalendarMonth as CalendarIcon,
  ShoppingCart as ShoppingIcon,
  Timer as TimerIcon,
  LocalDining as DiningIcon,
  Favorite as HealthIcon,
  TrendingUp as TrendIcon,
  Psychology as BrainIcon,
  Spa as AyurvedaIcon,
  Science as ScienceIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Share as ShareIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  Star as StarIcon,
  ExpandMore as ExpandIcon,
  Close as CloseIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  Bookmark as SaveIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Stop as StopIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useNotification } from '../../contexts/NotificationContext';

interface MealPlan {
  id: string;
  name: string;
  description: string;
  duration: number; // days
  targetDosha: 'vata' | 'pitta' | 'kapha' | 'tridoshic';
  healthGoals: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  totalCalories: number;
  macroBalance: {
    protein: number;
    carbs: number;
    fat: number;
  };
  ayurvedicPrinciples: string[];
  seasonalAlignment: number;
  createdAt: Date;
  meals: DailyMealPlan[];
}

interface DailyMealPlan {
  day: number;
  date: Date;
  totalCalories: number;
  doshaBalance: {
    vata: number;
    pitta: number;
    kapha: number;
  };
  meals: {
    breakfast: MealItem;
    lunch: MealItem;
    dinner: MealItem;
    snacks: MealItem[];
  };
  ayurvedicTips: string[];
  mindfulnessPractices: string[];
}

interface MealItem {
  id: string;
  name: string;
  description: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: Ingredient[];
  instructions: string[];
  nutritionalInfo: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
  };
  ayurvedicProperties: {
    taste: string[];
    virya: 'heating' | 'cooling';
    vipaka: string;
    doshaEffect: {
      vata: 'increase' | 'decrease' | 'neutral';
      pitta: 'increase' | 'decrease' | 'neutral';
      kapha: 'increase' | 'decrease' | 'neutral';
    };
  };
  tags: string[];
  imageUrl?: string;
  aiConfidence: number;
  personalizedScore: number;
}

interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  category: 'vegetable' | 'fruit' | 'grain' | 'protein' | 'dairy' | 'spice' | 'oil' | 'other';
  ayurvedicProperties?: {
    taste: string[];
    virya: 'heating' | 'cooling';
  };
}

interface PlannerPreferences {
  targetDosha: 'vata' | 'pitta' | 'kapha' | 'tridoshic';
  healthGoals: string[];
  dietaryRestrictions: string[];
  allergies: string[];
  cuisinePreferences: string[];
  mealComplexity: 'simple' | 'moderate' | 'complex';
  cookingTime: number;
  servings: number;
  budgetRange: 'low' | 'medium' | 'high';
  seasonalPreference: boolean;
  organicPreference: boolean;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`meal-planner-tabpanel-${index}`}
      aria-labelledby={`meal-planner-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const AIMealPlanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentMealPlan, setCurrentMealPlan] = useState<MealPlan | null>(null);
  const [savedMealPlans, setSavedMealPlans] = useState<MealPlan[]>([]);
  const [preferences, setPreferences] = useState<PlannerPreferences>({
    targetDosha: 'pitta',
    healthGoals: ['weight_management', 'digestive_health'],
    dietaryRestrictions: ['vegetarian'],
    allergies: [],
    cuisinePreferences: ['indian', 'mediterranean'],
    mealComplexity: 'moderate',
    cookingTime: 45,
    servings: 2,
    budgetRange: 'medium',
    seasonalPreference: true,
    organicPreference: false
  });
  const [plannerDialog, setPlannerDialog] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DailyMealPlan | null>(null);
  const [shoppingList, setShoppingList] = useState<Ingredient[]>([]);
  const [generationStep, setGenerationStep] = useState(0);
  const { showNotification } = useNotification();

  useEffect(() => {
    loadSavedMealPlans();
  }, []);

  const loadSavedMealPlans = () => {
    // Simulate loading saved meal plans
    const mockPlans: MealPlan[] = [
      {
        id: '1',
        name: 'Pitta Balancing 7-Day Plan',
        description: 'A cooling meal plan designed to balance excess Pitta dosha with anti-inflammatory foods',
        duration: 7,
        targetDosha: 'pitta',
        healthGoals: ['reduce_inflammation', 'improve_digestion', 'cool_body'],
        difficulty: 'intermediate',
        totalCalories: 1800,
        macroBalance: { protein: 20, carbs: 55, fat: 25 },
        ayurvedicPrinciples: ['Favor cooling foods', 'Avoid spicy and acidic foods', 'Eat at regular times'],
        seasonalAlignment: 0.9,
        createdAt: new Date(),
        meals: [] // Would be populated with actual meal data
      }
    ];
    setSavedMealPlans(mockPlans);
  };

  const generateAIMealPlan = async () => {
    setIsGenerating(true);
    setGenerationStep(0);
    
    const steps = [
      'Analyzing your dosha constitution...',
      'Processing health goals and preferences...',
      'Selecting optimal ingredients from 8000+ food database...',
      'Generating personalized recipes with AI...',
      'Balancing nutritional requirements...',
      'Applying Ayurvedic principles...',
      'Creating shopping list and meal schedule...',
      'Finalizing your personalized meal plan...'
    ];

    for (let i = 0; i < steps.length; i++) {
      setGenerationStep(i);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Generate mock meal plan
    const mockMealPlan: MealPlan = {
      id: Date.now().toString(),
      name: `${preferences.targetDosha.toUpperCase()} Balance Plan`,
      description: `AI-generated meal plan tailored for your ${preferences.targetDosha} constitution`,
      duration: 7,
      targetDosha: preferences.targetDosha,
      healthGoals: preferences.healthGoals,
      difficulty: preferences.mealComplexity as any,
      totalCalories: 1800,
      macroBalance: { protein: 22, carbs: 50, fat: 28 },
      ayurvedicPrinciples: [
        'Eat according to your dosha',
        'Follow seasonal eating patterns',
        'Practice mindful eating',
        'Maintain regular meal times'
      ],
      seasonalAlignment: 0.95,
      createdAt: new Date(),
      meals: generateDailyMealPlans()
    };

    setCurrentMealPlan(mockMealPlan);
    generateShoppingList(mockMealPlan);
    setIsGenerating(false);
    showNotification('🎉 Your personalized meal plan is ready!', 'success');
  };

  const generateDailyMealPlans = (): DailyMealPlan[] => {
    const dailyPlans: DailyMealPlan[] = [];
    
    for (let day = 1; day <= 7; day++) {
      const dailyPlan: DailyMealPlan = {
        day,
        date: new Date(Date.now() + (day - 1) * 24 * 60 * 60 * 1000),
        totalCalories: 1800,
        doshaBalance: { vata: 30, pitta: 50, kapha: 20 },
        meals: {
          breakfast: generateMockMeal('breakfast', day),
          lunch: generateMockMeal('lunch', day),
          dinner: generateMockMeal('dinner', day),
          snacks: [generateMockMeal('snack', day)]
        },
        ayurvedicTips: [
          'Start your day with warm water and lemon',
          'Eat your largest meal at midday when digestive fire is strongest',
          'Practice gratitude before meals'
        ],
        mindfulnessPractices: [
          '5-minute breathing exercise before breakfast',
          'Mindful chewing during lunch',
          'Evening reflection on the day\'s nourishment'
        ]
      };
      dailyPlans.push(dailyPlan);
    }
    
    return dailyPlans;
  };

  const generateMockMeal = (mealType: string, day: number): MealItem => {
    const mealVariations = {
      breakfast: [
        'Golden Turmeric Oats with Coconut',
        'Cooling Cucumber Mint Smoothie',
        'Ayurvedic Spiced Quinoa Porridge',
        'Fresh Fruit Bowl with Rose Water'
      ],
      lunch: [
        'Tri-Dosha Balancing Kitchari',
        'Cooling Coconut Curry with Vegetables',
        'Quinoa Salad with Seasonal Herbs',
        'Ayurvedic Buddha Bowl'
      ],
      dinner: [
        'Gentle Mung Dal with Basmati Rice',
        'Roasted Vegetable Medley with Ghee',
        'Soothing Vegetable Soup',
        'Light Steamed Vegetables with Quinoa'
      ],
      snack: [
        'Dates with Almonds',
        'Coconut Energy Balls',
        'Herbal Tea with Digestive Cookies',
        'Fresh Seasonal Fruit'
      ]
    };

    const mealName = mealVariations[mealType as keyof typeof mealVariations][(day - 1) % 4];
    
    return {
      id: `${mealType}-${day}`,
      name: mealName,
      description: `A nourishing ${mealType} designed to balance your ${preferences.targetDosha} dosha`,
      prepTime: 15,
      cookTime: mealType === 'snack' ? 0 : 25,
      servings: preferences.servings,
      difficulty: 'medium',
      ingredients: [
        { name: 'Organic vegetables', amount: 200, unit: 'g', category: 'vegetable' },
        { name: 'Basmati rice', amount: 100, unit: 'g', category: 'grain' },
        { name: 'Ghee', amount: 1, unit: 'tbsp', category: 'oil' },
        { name: 'Turmeric', amount: 0.5, unit: 'tsp', category: 'spice' }
      ],
      instructions: [
        'Prepare ingredients mindfully',
        'Cook with love and intention',
        'Season according to dosha needs',
        'Serve with gratitude'
      ],
      nutritionalInfo: {
        calories: mealType === 'snack' ? 150 : 400,
        protein: 12,
        carbs: 45,
        fat: 15,
        fiber: 8,
        sugar: 6
      },
      ayurvedicProperties: {
        taste: ['sweet', 'bitter'],
        virya: preferences.targetDosha === 'pitta' ? 'cooling' : 'heating',
        vipaka: 'sweet',
        doshaEffect: {
          vata: 'decrease',
          pitta: 'decrease',
          kapha: 'neutral'
        }
      },
      tags: ['ayurvedic', 'vegetarian', 'seasonal', 'dosha-balancing'],
      aiConfidence: 0.92,
      personalizedScore: 0.89
    };
  };

  const generateShoppingList = (mealPlan: MealPlan) => {
    const allIngredients: Ingredient[] = [];
    
    mealPlan.meals.forEach(dailyPlan => {
      [dailyPlan.meals.breakfast, dailyPlan.meals.lunch, dailyPlan.meals.dinner, ...dailyPlan.meals.snacks]
        .forEach(meal => {
          allIngredients.push(...meal.ingredients);
        });
    });
    
    // Consolidate ingredients
    const consolidatedIngredients = allIngredients.reduce((acc, ingredient) => {
      const existing = acc.find(item => item.name === ingredient.name && item.unit === ingredient.unit);
      if (existing) {
        existing.amount += ingredient.amount;
      } else {
        acc.push({ ...ingredient });
      }
      return acc;
    }, [] as Ingredient[]);
    
    setShoppingList(consolidatedIngredients);
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha) {
      case 'vata': return '#9C27B0';
      case 'pitta': return '#FF5722';
      case 'kapha': return '#4CAF50';
      case 'tridoshic': return '#2196F3';
      default: return '#757575';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const generationSteps = [
    'Analyzing your dosha constitution...',
    'Processing health goals and preferences...',
    'Selecting optimal ingredients from 8000+ food database...',
    'Generating personalized recipes with AI...',
    'Balancing nutritional requirements...',
    'Applying Ayurvedic principles...',
    'Creating shopping list and meal schedule...',
    'Finalizing your personalized meal plan...'
  ];

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                <BrainIcon sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold', background: 'linear-gradient(45deg, #2196F3, #21CBF3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  🧠 AI Meal Planner
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  Personalized Ayurvedic meal plans powered by machine learning
                </Typography>
              </Box>
            </Box>
            
            <Button
              variant="contained"
              size="large"
              startIcon={<AIIcon />}
              onClick={() => setPlannerDialog(true)}
              sx={{ borderRadius: 3, px: 3 }}
            >
              Create New Plan
            </Button>
          </Box>

          {/* Tabs */}
          <Paper elevation={2} sx={{ borderRadius: 3, mb: 3 }}>
            <Tabs
              value={activeTab}
              onChange={(_, newValue) => setActiveTab(newValue)}
              variant="fullWidth"
              sx={{ borderBottom: 1, borderColor: 'divider' }}
            >
              <Tab icon={<CalendarIcon />} label="Current Plan" />
              <Tab icon={<SaveIcon />} label="Saved Plans" />
              <Tab icon={<ShoppingIcon />} label="Shopping List" />
              <Tab icon={<TrendIcon />} label="Analytics" />
            </Tabs>
          </Paper>

          {/* Current Plan Tab */}
          <TabPanel value={activeTab} index={0}>
            {currentMealPlan ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {/* Plan Overview */}
                <Card elevation={4} sx={{ mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  <CardContent>
                    <Grid container spacing={3} alignItems="center">
                      <Grid item xs={12} md={8}>
                        <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
                          {currentMealPlan.name}
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', mb: 2 }}>
                          {currentMealPlan.description}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          <Chip
                            label={`${currentMealPlan.duration} Days`}
                            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
                          />
                          <Chip
                            label={currentMealPlan.targetDosha.toUpperCase()}
                            sx={{ bgcolor: getDoshaColor(currentMealPlan.targetDosha), color: 'white' }}
                          />
                          <Chip
                            label={`${currentMealPlan.totalCalories} cal/day`}
                            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
                          />
                          <Chip
                            label={currentMealPlan.difficulty}
                            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
                          />
                        </Box>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>
                            {Math.round(currentMealPlan.seasonalAlignment * 100)}%
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                            Seasonal Alignment
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* Daily Meal Plans */}
                <Grid container spacing={3}>
                  {currentMealPlan.meals.map((dailyPlan, index) => (
                    <Grid item xs={12} key={dailyPlan.day}>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card elevation={3} sx={{ borderRadius: 3 }}>
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                              <Box>
                                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                  Day {dailyPlan.day} - {formatDate(dailyPlan.date)}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {dailyPlan.totalCalories} calories • Dosha Balance: V{dailyPlan.doshaBalance.vata}% P{dailyPlan.doshaBalance.pitta}% K{dailyPlan.doshaBalance.kapha}%
                                </Typography>
                              </Box>
                              <Button
                                variant="outlined"
                                size="small"
                                onClick={() => setSelectedDay(dailyPlan)}
                              >
                                View Details
                              </Button>
                            </Box>
                            
                            <Grid container spacing={2}>
                              <Grid item xs={12} sm={6} md={3}>
                                <Paper elevation={1} sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
                                  <MealIcon color="primary" sx={{ mb: 1 }} />
                                  <Typography variant="subtitle2" gutterBottom>
                                    Breakfast
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {dailyPlan.meals.breakfast.name}
                                  </Typography>
                                  <Typography variant="caption" color="primary">
                                    {dailyPlan.meals.breakfast.nutritionalInfo.calories} cal
                                  </Typography>
                                </Paper>
                              </Grid>
                              
                              <Grid item xs={12} sm={6} md={3}>
                                <Paper elevation={1} sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
                                  <DiningIcon color="primary" sx={{ mb: 1 }} />
                                  <Typography variant="subtitle2" gutterBottom>
                                    Lunch
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {dailyPlan.meals.lunch.name}
                                  </Typography>
                                  <Typography variant="caption" color="primary">
                                    {dailyPlan.meals.lunch.nutritionalInfo.calories} cal
                                  </Typography>
                                </Paper>
                              </Grid>
                              
                              <Grid item xs={12} sm={6} md={3}>
                                <Paper elevation={1} sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
                                  <MealIcon color="primary" sx={{ mb: 1 }} />
                                  <Typography variant="subtitle2" gutterBottom>
                                    Dinner
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {dailyPlan.meals.dinner.name}
                                  </Typography>
                                  <Typography variant="caption" color="primary">
                                    {dailyPlan.meals.dinner.nutritionalInfo.calories} cal
                                  </Typography>
                                </Paper>
                              </Grid>
                              
                              <Grid item xs={12} sm={6} md={3}>
                                <Paper elevation={1} sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
                                  <HealthIcon color="primary" sx={{ mb: 1 }} />
                                  <Typography variant="subtitle2" gutterBottom>
                                    Snacks
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {dailyPlan.meals.snacks[0]?.name || 'Healthy snack'}
                                  </Typography>
                                  <Typography variant="caption" color="primary">
                                    {dailyPlan.meals.snacks[0]?.nutritionalInfo.calories || 150} cal
                                  </Typography>
                                </Paper>
                              </Grid>
                            </Grid>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              </motion.div>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 80, height: 80, mx: 'auto', mb: 2 }}>
                  <CalendarIcon sx={{ fontSize: 40 }} />
                </Avatar>
                <Typography variant="h5" gutterBottom>
                  No Active Meal Plan
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Create your first AI-powered meal plan to get started with personalized nutrition
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AIIcon />}
                  onClick={() => setPlannerDialog(true)}
                  sx={{ borderRadius: 3 }}
                >
                  Generate Meal Plan
                </Button>
              </Box>
            )}
          </TabPanel>

          {/* Saved Plans Tab */}
          <TabPanel value={activeTab} index={1}>
            <Grid container spacing={3}>
              {savedMealPlans.map((plan) => (
                <Grid item xs={12} md={6} lg={4} key={plan.id}>
                  <Card elevation={3} sx={{ borderRadius: 3, height: '100%' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Avatar sx={{ bgcolor: getDoshaColor(plan.targetDosha) }}>
                          <AyurvedaIcon />
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            {plan.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Created {plan.createdAt.toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {plan.description}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        <Chip label={`${plan.duration} days`} size="small" />
                        <Chip label={plan.targetDosha.toUpperCase()} size="small" color="primary" />
                        <Chip label={plan.difficulty} size="small" color={getDifficultyColor(plan.difficulty) as any} />
                      </Box>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" color="primary">
                          {plan.totalCalories} cal/day
                        </Typography>
                        <Box>
                          <IconButton size="small">
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small">
                            <ShareIcon />
                          </IconButton>
                          <IconButton size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* Shopping List Tab */}
          <TabPanel value={activeTab} index={2}>
            {shoppingList.length > 0 ? (
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    🛒 Shopping List
                  </Typography>
                  <Box>
                    <Button startIcon={<PrintIcon />} sx={{ mr: 1 }}>
                      Print
                    </Button>
                    <Button startIcon={<ShareIcon />}>
                      Share
                    </Button>
                  </Box>
                </Box>
                
                <Grid container spacing={3}>
                  {['vegetable', 'fruit', 'grain', 'protein', 'dairy', 'spice', 'oil', 'other'].map((category) => {
                    const categoryItems = shoppingList.filter(item => item.category === category);
                    if (categoryItems.length === 0) return null;
                    
                    return (
                      <Grid item xs={12} md={6} lg={4} key={category}>
                        <Card elevation={2} sx={{ borderRadius: 3 }}>
                          <CardContent>
                            <Typography variant="h6" gutterBottom sx={{ textTransform: 'capitalize', fontWeight: 'bold' }}>
                              {category}s
                            </Typography>
                            <List dense>
                              {categoryItems.map((item, index) => (
                                <ListItem key={index} sx={{ px: 0 }}>
                                  <ListItemIcon sx={{ minWidth: 30 }}>
                                    <Checkbox size="small" />
                                  </ListItemIcon>
                                  <ListItemText
                                    primary={item.name}
                                    secondary={`${item.amount} ${item.unit}`}
                                  />
                                </ListItem>
                              ))}
                            </List>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 80, height: 80, mx: 'auto', mb: 2 }}>
                  <ShoppingIcon sx={{ fontSize: 40 }} />
                </Avatar>
                <Typography variant="h5" gutterBottom>
                  No Shopping List Available
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Generate a meal plan to automatically create your shopping list
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Analytics Tab */}
          <TabPanel value={activeTab} index={3}>
            <Typography variant="h5" gutterBottom>
              📊 Meal Plan Analytics
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Analytics and insights will be available after generating meal plans.
            </Typography>
          </TabPanel>

          {/* Meal Plan Generation Dialog */}
          <Dialog
            open={plannerDialog}
            onClose={() => setPlannerDialog(false)}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AIIcon color="primary" />
                <Typography variant="h6">
                  Create AI-Powered Meal Plan
                </Typography>
              </Box>
            </DialogTitle>
            
            <DialogContent>
              {isGenerating ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CircularProgress size={60} sx={{ mb: 3 }} />
                  <Typography variant="h6" gutterBottom>
                    🤖 AI is creating your personalized meal plan...
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {generationSteps[generationStep]}
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={(generationStep + 1) / generationSteps.length * 100}
                    sx={{ width: '100%', height: 8, borderRadius: 4 }}
                  />
                </Box>
              ) : (
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth sx={{ mb: 2 }}>
                      <InputLabel>Target Dosha</InputLabel>
                      <Select
                        value={preferences.targetDosha}
                        label="Target Dosha"
                        onChange={(e) => setPreferences({...preferences, targetDosha: e.target.value as any})}
                      >
                        <MenuItem value="vata">Vata (Air & Space)</MenuItem>
                        <MenuItem value="pitta">Pitta (Fire & Water)</MenuItem>
                        <MenuItem value="kapha">Kapha (Earth & Water)</MenuItem>
                        <MenuItem value="tridoshic">Tridoshic (Balanced)</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <FormControl fullWidth sx={{ mb: 2 }}>
                      <InputLabel>Meal Complexity</InputLabel>
                      <Select
                        value={preferences.mealComplexity}
                        label="Meal Complexity"
                        onChange={(e) => setPreferences({...preferences, mealComplexity: e.target.value as any})}
                      >
                        <MenuItem value="simple">Simple (15-20 min)</MenuItem>
                        <MenuItem value="moderate">Moderate (30-45 min)</MenuItem>
                        <MenuItem value="complex">Complex (60+ min)</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <Typography gutterBottom>Cooking Time (minutes)</Typography>
                    <Slider
                      value={preferences.cookingTime}
                      onChange={(_, value) => setPreferences({...preferences, cookingTime: value as number})}
                      min={15}
                      max={120}
                      step={15}
                      marks
                      valueLabelDisplay="auto"
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Health Goals
                    </Typography>
                    <FormGroup sx={{ mb: 2 }}>
                      {['weight_management', 'digestive_health', 'energy_boost', 'stress_reduction', 'immunity_support'].map((goal) => (
                        <FormControlLabel
                          key={goal}
                          control={
                            <Checkbox
                              checked={preferences.healthGoals.includes(goal)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setPreferences({...preferences, healthGoals: [...preferences.healthGoals, goal]});
                                } else {
                                  setPreferences({...preferences, healthGoals: preferences.healthGoals.filter(g => g !== goal)});
                                }
                              }}
                            />
                          }
                          label={goal.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        />
                      ))}
                    </FormGroup>
                    
                    <Typography variant="subtitle2" gutterBottom>
                      Dietary Preferences
                    </Typography>
                    <FormGroup>
                      {['vegetarian', 'vegan', 'gluten_free', 'dairy_free', 'low_sodium'].map((restriction) => (
                        <FormControlLabel
                          key={restriction}
                          control={
                            <Checkbox
                              checked={preferences.dietaryRestrictions.includes(restriction)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setPreferences({...preferences, dietaryRestrictions: [...preferences.dietaryRestrictions, restriction]});
                                } else {
                                  setPreferences({...preferences, dietaryRestrictions: preferences.dietaryRestrictions.filter(r => r !== restriction)});
                                }
                              }}
                            />
                          }
                          label={restriction.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        />
                      ))}
                    </FormGroup>
                  </Grid>
                </Grid>
              )}
            </DialogContent>
            
            <DialogActions>
              <Button onClick={() => setPlannerDialog(false)} disabled={isGenerating}>
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={generateAIMealPlan}
                disabled={isGenerating}
                startIcon={<AIIcon />}
              >
                Generate Plan
              </Button>
            </DialogActions>
          </Dialog>

          {/* Day Detail Dialog */}
          <Dialog
            open={!!selectedDay}
            onClose={() => setSelectedDay(null)}
            maxWidth="lg"
            fullWidth
          >
            {selectedDay && (
              <>
                <DialogTitle>
                  Day {selectedDay.day} - {formatDate(selectedDay.date)}
                </DialogTitle>
                <DialogContent>
                  <Grid container spacing={3}>
                    {/* Breakfast, Lunch, Dinner, Snacks details would go here */}
                    <Grid item xs={12}>
                      <Typography variant="h6" gutterBottom>
                        🌅 Ayurvedic Tips for Today
                      </Typography>
                      <List>
                        {selectedDay.ayurvedicTips.map((tip, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <AyurvedaIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText primary={tip} />
                          </ListItem>
                        ))}
                      </List>
                    </Grid>
                  </Grid>
                </DialogContent>
                <DialogActions>
                  <Button onClick={() => setSelectedDay(null)}>Close</Button>
                </DialogActions>
              </>
            )}
          </Dialog>

          {/* Floating Action Button */}
          <SpeedDial
            ariaLabel="Meal Planner Actions"
            sx={{ position: 'fixed', bottom: 24, right: 24 }}
            icon={<SpeedDialIcon />}
          >
            <SpeedDialAction
              icon={<AIIcon />}
              tooltipTitle="Generate New Plan"
              onClick={() => setPlannerDialog(true)}
            />
            <SpeedDialAction
              icon={<RefreshIcon />}
              tooltipTitle="Refresh Current Plan"
              onClick={generateAIMealPlan}
            />
            <SpeedDialAction
              icon={<ShareIcon />}
              tooltipTitle="Share Plan"
            />
            <SpeedDialAction
              icon={<DownloadIcon />}
              tooltipTitle="Export Plan"
            />
          </SpeedDial>
        </motion.div>
      </Box>
    </LocalizationProvider>
  );
};

export default AIMealPlanner;
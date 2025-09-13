import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete,
  Slider,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  LinearProgress
} from '@mui/material';
import {
  Add,
  Remove,
  Save,
  Preview,
  Download,
  Share,
  Refresh,
  Search,
  FilterList,
  Restaurant,
  LocalDining,
  Fastfood,
  Coffee,
  Cake,
  Apple
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import {
  IFoodItem,
  IDietPlan,
  MealEntry as APIMealEntry,
  MealDetails as APIMealDetails,
  createDietPlan,
  getAllFoodItems as apiGetAllFoodItems, // Alias to avoid conflict
  getAllPatients as apiGetAllPatients, // Assuming a patient API call exists or will be added
} from '../../services/api';
import { usePatient } from '../../contexts/PatientContext';

interface FoodItemDisplay extends IFoodItem {
  localId: string; // Used for local UI operations, not sent to backend
}

// We will use IDietPlan directly from api.ts, but need to adapt meals for local state
interface DietPlanLocal extends Omit<IDietPlan, 'meals' | 'patient'> {
  meals: {
    breakfast: FoodItemDisplay[];
    lunch: FoodItemDisplay[];
    dinner: FoodItemDisplay[];
    snacks: FoodItemDisplay[];
  };
  patientId: string; // Store patient ID locally for easier state management
}

const DietCreation: React.FC = () => {
  const { patients: allPatients, isLoading: patientsLoading, error: patientsError } = usePatient();

  const [activeStep, setActiveStep] = useState(0);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [dietPlan, setDietPlan] = useState<DietPlanLocal>({
    _id: '',
    name: '',
    patientId: '',
    duration: 7,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: []
    },
    totalCalories: 0,
    macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 },
    ayurvedicBalance: { vata: 0, pitta: 0, kapha: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  const [foodDatabase, setFoodDatabase] = useState<IFoodItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [addFoodDialog, setAddFoodDialog] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snacks'>('breakfast');
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const steps = ['Patient Selection', 'Meal Planning', 'Nutritional Analysis', 'Ayurvedic Balance', 'Review & Save'];

  // Fetch food items from API
  useEffect(() => {
    const fetchFoodItems = async () => {
      setLoading(true);
      setApiError(null);
      try {
        const fetchedFoods = await apiGetAllFoodItems();
        setFoodDatabase(fetchedFoods);
      } catch (err: any) {
        setApiError('Failed to load food items: ' + err.message);
        console.error('Error fetching food items:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFoodItems();
  }, []);

  useEffect(() => {
    calculateNutrition();
  }, [dietPlan.meals]);

  const calculateNutrition = () => {
    const allFoods = [
      ...dietPlan.meals.breakfast,
      ...dietPlan.meals.lunch,
      ...dietPlan.meals.dinner,
      ...dietPlan.meals.snacks
    ];

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;

    const doshaCount = { vata: 0, pitta: 0, kapha: 0 };

    allFoods.forEach(food => {
      const quantity = food.quantity;
      totalCalories += food.calories * quantity;
      totalProtein += food.protein * quantity;
      totalCarbs += food.carbs * quantity;
      totalFat += food.fat * quantity;
      totalFiber += food.fiber * quantity;

      if (food.prakriti.includes('Vata')) doshaCount.vata++;
      if (food.prakriti.includes('Pitta')) doshaCount.pitta++;
      if (food.prakriti.includes('Kapha')) doshaCount.kapha++;
    });

    const totalDoshaEntries = doshaCount.vata + doshaCount.pitta + doshaCount.kapha;
    const ayurvedicBalance = {
      vata: totalDoshaEntries > 0 ? Math.round((doshaCount.vata / totalDoshaEntries) * 100) : 0,
      pitta: totalDoshaEntries > 0 ? Math.round((doshaCount.pitta / totalDoshaEntries) * 100) : 0,
      kapha: totalDoshaEntries > 0 ? Math.round((doshaCount.kapha / totalDoshaEntries) * 100) : 0
    };

    setDietPlan(prev => ({
      ...prev,
      totalCalories: Math.round(totalCalories),
      macros: {
        protein: Math.round(totalProtein),
        carbs: Math.round(totalCarbs),
        fat: Math.round(totalFat),
        fiber: Math.round(totalFiber)
      },
      ayurvedicBalance
    }));
  };

  const addFoodToMeal = (food: IFoodItem, mealType: keyof typeof dietPlan.meals) => {
    setDietPlan(prev => ({
      ...prev,
      meals: {
        ...prev.meals,
        [mealType]: [...prev.meals[mealType], { ...food, localId: `${food._id}-${Date.now()}` }]
      }
    }));
  };

  const removeFoodFromMeal = (localId: string, mealType: keyof typeof dietPlan.meals) => {
    setDietPlan(prev => ({
      ...prev,
      meals: {
        ...prev.meals,
        [mealType]: prev.meals[mealType].filter(food => food.localId !== localId)
      }
    }));
  };

  const updateFoodQuantity = (localId: string, mealType: keyof typeof dietPlan.meals, quantity: number) => {
    setDietPlan(prev => ({
      ...prev,
      meals: {
        ...prev.meals,
        [mealType]: prev.meals[mealType].map(food => 
          food.localId === localId ? { ...food, quantity } : food
        )
      }
    }));
  };

  const filteredFoods = foodDatabase.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || food.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const macroData = [
    { name: 'Protein', value: dietPlan.macros.protein, color: '#3B82F6' },
    { name: 'Carbs', value: dietPlan.macros.carbs, color: '#10B981' },
    { name: 'Fat', value: dietPlan.macros.fat, color: '#F59E0B' },
    { name: 'Fiber', value: dietPlan.macros.fiber, color: '#8B5CF6' }
  ];

  const doshaData = [
    { dosha: 'Vata', value: dietPlan.ayurvedicBalance.vata, fullMark: 100 },
    { dosha: 'Pitta', value: dietPlan.ayurvedicBalance.pitta, fullMark: 100 },
    { dosha: 'Kapha', value: dietPlan.ayurvedicBalance.kapha, fullMark: 100 }
  ];

  const mealCalories = [
    { meal: 'Breakfast', calories: dietPlan.meals.breakfast.reduce((sum, food) => sum + (food.calories * food.quantity), 0) },
    { meal: 'Lunch', calories: dietPlan.meals.lunch.reduce((sum, food) => sum + (food.calories * food.quantity), 0) },
    { meal: 'Dinner', calories: dietPlan.meals.dinner.reduce((sum, food) => sum + (food.calories * food.quantity), 0) },
    { meal: 'Snacks', calories: dietPlan.meals.snacks.reduce((sum, food) => sum + (food.calories * food.quantity), 0) }
  ];

  const handleNext = () => {
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSave = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const formattedMeals: APIMealDetails = {
        breakfast: dietPlan.meals.breakfast.map(f => ({ foodItem: f._id, quantity: f.quantity, unit: f.unit })),
        lunch: dietPlan.meals.lunch.map(f => ({ foodItem: f._id, quantity: f.quantity, unit: f.unit })),
        dinner: dietPlan.meals.dinner.map(f => ({ foodItem: f._id, quantity: f.quantity, unit: f.unit })),
        snacks: dietPlan.meals.snacks.map(f => ({ foodItem: f._id, quantity: f.quantity, unit: f.unit })),
      };

      const newDietPlan = await createDietPlan({
        name: dietPlan.name,
        patient: dietPlan.patientId,
        duration: dietPlan.duration,
        meals: formattedMeals,
      });
      alert('Diet plan saved successfully! ID: ' + newDietPlan._id);
      // Optionally reset form or navigate
    } catch (err: any) {
      setApiError('Failed to save diet plan: ' + err.message);
      console.error('Error saving diet plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Select Patient</Typography>
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Patient</InputLabel>
                <Select
                  value={selectedPatientId}
                  label="Patient"
                  onChange={(e) => {
                    setSelectedPatientId(e.target.value);
                    setDietPlan(prev => ({ ...prev, patientId: e.target.value }));
                  }}
                  disabled={patientsLoading}
                >
                  {patientsLoading && <MenuItem disabled>Loading patients...</MenuItem>}
                  {patientsError && <MenuItem disabled>Error loading patients</MenuItem>}
                  {allPatients.map(patient => (
                    <MenuItem key={patient.id} value={patient.id}>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 'medium' }}>{patient.firstName} {patient.lastName}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Age: {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()}, Prakriti: {patient.ayurvedicProfile.dominantDosha}
                        </Typography>
                        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {patient.medicalHistory.map((condition, index) => (
                            <Chip key={index} label={condition} size="small" sx={{ mr: 0.5, mb: 0.5, bgcolor: '#e0f2f1', color: '#00695c' }} />
                          ))}
                          {patient.allergies.map((allergy, index) => (
                            <Chip key={index} label={allergy} size="small" color="error" sx={{ mr: 0.5, mb: 0.5 }} />
                          ))}
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <TextField
                fullWidth
                label="Diet Plan Name"
                value={dietPlan.name}
                onChange={(e) => setDietPlan(prev => ({ ...prev, name: e.target.value }))}
                sx={{ mb: 3 }}
              />
              
              <FormControl fullWidth>
                <InputLabel>Duration (days)</InputLabel>
                <Select
                  value={dietPlan.duration}
                  label="Duration (days)"
                  onChange={(e) => setDietPlan(prev => ({ ...prev, duration: Number(e.target.value) }))}
                >
                  <MenuItem value={7}>7 days</MenuItem>
                  <MenuItem value={14}>14 days</MenuItem>
                  <MenuItem value={21}>21 days</MenuItem>
                  <MenuItem value={30}>30 days</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h6" sx={{ color: '#166534', fontWeight: 'bold' }}>Meal Planning</Typography>
                    <Button
                      variant="contained"
                      startIcon={<Add />}
                      onClick={() => setAddFoodDialog(true)}
                      sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' } }}
                    >
                      Add Food
                    </Button>
                  </Box>
                  
                  {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}
                  {loading && <LinearProgress sx={{ mb: 2 }} />}

                  {(['breakfast', 'lunch', 'dinner', 'snacks'] as const).map(mealType => (
                    <Box key={mealType} sx={{ mb: 4 }}>
                      <Typography variant="h6" sx={{ mb: 2, color: '#374151', textTransform: 'capitalize', borderBottom: '1px solid #e0f2f1', pb: 1 }}>
                        {mealType === 'snacks' ? 'Snacks' : mealType}
                      </Typography>
                      <TableContainer component={Paper} sx={{ border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                        <Table size="small">
                          <TableHead sx={{ bgcolor: '#f0fdf4' }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Food Item</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Calories</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Protein</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {dietPlan.meals[mealType].map(food => (
                              <TableRow key={food.localId}>
                                <TableCell>
                                  <Box>
                                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                                      {food.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {food.category} • {food.prakriti}
                                    </Typography>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <TextField
                                    type="number"
                                    size="small"
                                    value={food.quantity}
                                    onChange={(e) => updateFoodQuantity(food.localId, mealType, Number(e.target.value))}
                                    sx={{ width: 80, '.MuiInputBase-input': { p: 1, textAlign: 'center' } }}
                                    inputProps={{ min: 0.1, step: 0.1 }}
                                  />
                                  <Typography variant="caption" sx={{ ml: 1 }}>
                                    {food.unit}
                                  </Typography>
                                </TableCell>
                                <TableCell>{Math.round(food.calories * food.quantity)}</TableCell>
                                <TableCell>{Math.round(food.protein * food.quantity)}g</TableCell>
                                <TableCell>
                                  <IconButton
                                    size="small"
                                    onClick={() => removeFoodFromMeal(food.localId, mealType)}
                                    sx={{ color: '#dc2626', '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.1)' } }}
                                  >
                                    <Remove />
                                  </IconButton>
                                </TableCell>
                              </TableRow>
                            ))}
                            {dietPlan.meals[mealType].length === 0 && (
                              <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 3, color: '#6b7280' }}>
                                  No items added yet
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', mb: 3, boxShadow: 'none' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2, color: '#166534', fontWeight: 'bold' }}>Daily Calories by Meal</Typography>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={mealCalories} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0f2f1" />
                      <XAxis dataKey="meal" fontSize={12} tick={{ fill: '#374151' }} />
                      <YAxis fontSize={12} tick={{ fill: '#374151' }} />
                      <Tooltip cursor={{ fill: 'rgba(22, 163, 74, 0.1)' }} />
                      <Bar dataKey="calories" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2, color: '#166534', fontWeight: 'bold' }}>Quick Stats</Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Total Calories</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#374151' }}>
                      {dietPlan.totalCalories} kcal
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Protein</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#374151' }}>
                      {dietPlan.macros.protein}g
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Carbs</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#374151' }}>
                      {dietPlan.macros.carbs}g
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Fat</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#374151' }}>
                      {dietPlan.macros.fat}g
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Macronutrient Distribution</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={macroData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label
                      >
                        {macroData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Nutritional Breakdown</Typography>
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Protein ({dietPlan.macros.protein}g)</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {dietPlan.totalCalories > 0 ? Math.round((dietPlan.macros.protein * 4 / dietPlan.totalCalories) * 100) : 0}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((dietPlan.macros.protein * 4 / dietPlan.totalCalories) * 100, 100) || 0}
                      sx={{ bgcolor: '#e3f2fd', '& .MuiLinearProgress-bar': { bgcolor: '#3B82F6' } }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Carbohydrates ({dietPlan.macros.carbs}g)</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {dietPlan.totalCalories > 0 ? Math.round((dietPlan.macros.carbs * 4 / dietPlan.totalCalories) * 100) : 0}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((dietPlan.macros.carbs * 4 / dietPlan.totalCalories) * 100, 100) || 0}
                      sx={{ bgcolor: '#e8f5e8', '& .MuiLinearProgress-bar': { bgcolor: '#10B981' } }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Fat ({dietPlan.macros.fat}g)</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {dietPlan.totalCalories > 0 ? Math.round((dietPlan.macros.fat * 9 / dietPlan.totalCalories) * 100) : 0}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((dietPlan.macros.fat * 9 / dietPlan.totalCalories) * 100, 100) || 0}
                      sx={{ bgcolor: '#fef3c7', '& .MuiLinearProgress-bar': { bgcolor: '#F59E0B' } }}
                    />
                  </Box>
                  
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Fiber ({dietPlan.macros.fiber}g)</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>Target: 25-35g</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((dietPlan.macros.fiber / 30) * 100, 100) || 0}
                      sx={{ bgcolor: '#f3e8ff', '& .MuiLinearProgress-bar': { bgcolor: '#8B5CF6' } }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Dosha Balance</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={doshaData}>
                      <PolarGrid stroke="#e0f2f1" />
                      <PolarAngleAxis dataKey="dosha" tick={{ fill: '#374151' }} />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                      <Radar
                        name="Balance"
                        dataKey="value"
                        stroke="#16a34a"
                        fill="#16a34a"
                        fillOpacity={0.4}
                        strokeWidth={2}
                        animationDuration={500} // Reduced animation
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Ayurvedic Analysis</Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 1, fontWeight: 'medium' }}>Vata Balance: {dietPlan.ayurvedicBalance.vata}%</Typography>
                    <LinearProgress
                      variant="determinate"
                      value={dietPlan.ayurvedicBalance.vata}
                      sx={{ bgcolor: '#e3f2fd', '& .MuiLinearProgress-bar': { bgcolor: '#3B82F6' }, animationDuration: '0.5s' }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 1, fontWeight: 'medium' }}>Pitta Balance: {dietPlan.ayurvedicBalance.pitta}%</Typography>
                    <LinearProgress
                      variant="determinate"
                      value={dietPlan.ayurvedicBalance.pitta}
                      sx={{ bgcolor: '#fee2e2', '& .MuiLinearProgress-bar': { bgcolor: '#EF4444' }, animationDuration: '0.5s' }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 1, fontWeight: 'medium' }}>Kapha Balance: {dietPlan.ayurvedicBalance.kapha}%</Typography>
                    <LinearProgress
                      variant="determinate"
                      value={dietPlan.ayurvedicBalance.kapha}
                      sx={{ bgcolor: '#e8f5e8', '& .MuiLinearProgress-bar': { bgcolor: '#10B981' }, animationDuration: '0.5s' }}
                    />
                  </Box>
                  
                  <Divider sx={{ my: 2, borderColor: '#e0f2f1' }} />
                  
                  <Typography variant="body2" sx={{ mb: 2, color: '#374151', fontWeight: 'bold' }}>Recommendations:</Typography>
                  <Alert severity="info" sx={{ mb: 2, bgcolor: '#e0f7fa', color: '#006064', border: '1px solid #b2ebf2' }}>
                    Based on the current balance, consider adding more Vata-pacifying foods for better equilibrium.
                  </Alert>
                  <Alert severity="success" sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', border: '1px solid #c8e6c9' }}>
                    The diet plan shows good Pitta balance, suitable for the selected patient's constitution.
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      case 4:
        return (
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Diet Plan Summary</Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold', color: '#374151' }}>Plan Details</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Plan Name:</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>{dietPlan.name}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Duration:</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>{dietPlan.duration} days</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Total Daily Calories:</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>{dietPlan.totalCalories} kcal</Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold', color: '#374151' }}>Nutritional Summary</Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Protein:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'medium', color: '#374151' }}>{dietPlan.macros.protein}g</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Carbohydrates:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'medium', color: '#374151' }}>{dietPlan.macros.carbs}g</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Fat:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'medium', color: '#374151' }}>{dietPlan.macros.fat}g</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Fiber:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'medium', color: '#374151' }}>{dietPlan.macros.fiber}g</Typography>
                  </Box>
                </Grid>
              </Grid>
              
              <Divider sx={{ my: 3, borderColor: '#e0f2f1' }} />
              
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                <Button
                  variant="outlined"
                  startIcon={<Preview />}
                  onClick={() => setPreviewMode(true)}
                  sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                >
                  Preview
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                >
                  Export PDF
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Share />}
                  sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                >
                  Share
                </Button>
              </Box>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#f0fdf4', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534', mb: 1 }}>
          Diet Creation Tool
        </Typography>
        <Typography variant="body1" sx={{ color: '#6b7280' }}>
          Create personalized Ayurvedic diet plans with nutritional analysis
        </Typography>
      </Box>

      {apiError && <Alert severity="error" sx={{ mb: 3 }}>{apiError}</Alert>}
      
      {/* Stepper */}
      <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', mb: 4, boxShadow: 'none' }}>
        <CardContent>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ '& .MuiStepLabel-label.Mui-active': { color: '#16a34a' }, '& .MuiStepLabel-label.Mui-completed': { color: '#16a34a' } }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel StepIconProps={{ sx: { color: '#16a34a', '&.Mui-active': { color: '#16a34a' }, '&.Mui-completed': { color: '#16a34a' } } }}>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      {/* Step Content */}
      {renderStepContent(activeStep)}

      {/* Navigation Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button
          disabled={activeStep === 0 || loading}
          onClick={handleBack}
          variant="outlined"
          sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
        >
          Back
        </Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={loading || !selectedPatientId || !dietPlan.name || dietPlan.meals.breakfast.length === 0}
              startIcon={loading ? <Refresh sx={{ animation: 'spin 1s linear infinite' }} /> : <Save />}
              sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' } }}
            >
              {loading ? 'Saving...' : 'Save Diet Plan'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={loading || (activeStep === 0 && (!selectedPatientId || !dietPlan.name))}
              sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' } }}
            >
              Next
            </Button>
          )}
        </Box>
      </Box>

      {/* Add Food Dialog */}
      <Dialog open={addFoodDialog} onClose={() => setAddFoodDialog(false)} maxWidth="md" fullWidth PaperProps={{ sx: { border: '1px solid #bbf7d0', boxShadow: 'none' } }}>
        <DialogTitle sx={{ bgcolor: '#f0fdf4', color: '#166534', fontWeight: 'bold', borderBottom: '1px solid #bbf7d0' }}>Add Food to Meal</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
            <TextField
              placeholder="Search foods..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ flexGrow: 1 }}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: '#6b7280' }} />
              }}
              variant="outlined"
              size="small"
            />
            <FormControl sx={{ minWidth: 150 }} size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={selectedCategory}
                label="Category"
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <MenuItem value="">All Categories</MenuItem>
                <MenuItem value="Grains">Grains</MenuItem>
                <MenuItem value="Vegetables">Vegetables</MenuItem>
                <MenuItem value="Fruits">Fruits</MenuItem>
                <MenuItem value="Nuts">Nuts</MenuItem>
                <MenuItem value="Spices">Spices</MenuItem>
                <MenuItem value="Herbs">Herbs</MenuItem>
                <MenuItem value="Legumes">Legumes</MenuItem>
                <MenuItem value="Oils_Ghee">Oils & Ghee</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 120 }} size="small">
              <InputLabel>Meal</InputLabel>
              <Select
                value={selectedMealType}
                label="Meal"
                onChange={(e) => setSelectedMealType(e.target.value as any)}
              >
                <MenuItem value="breakfast">Breakfast</MenuItem>
                <MenuItem value="lunch">Lunch</MenuItem>
                <MenuItem value="dinner">Dinner</MenuItem>
                <MenuItem value="snacks">Snacks</MenuItem>
              </Select>
            </FormControl>
          </Box>
          
          {loading && <LinearProgress sx={{ mb: 2 }} />}
          {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

          <TableContainer component={Paper} sx={{ maxHeight: 400, border: '1px solid #e5e7eb', boxShadow: 'none' }}>
            <Table stickyHeader size="small">
              <TableHead sx={{ bgcolor: '#f0fdf4' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Food Item</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Calories</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Protein</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Prakriti</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredFoods.map(food => (
                  <TableRow key={food._id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                          {food.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {food.rasa.join(', ')} • {food.virya}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{food.category}</TableCell>
                    <TableCell>{food.calories}</TableCell>
                    <TableCell>{food.protein}g</TableCell>
                    <TableCell>
                      <Chip label={food.prakriti} size="small" sx={{ bgcolor: '#e0f2f1', color: '#00695c' }} />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => {
                          addFoodToMeal(food, selectedMealType);
                        }}
                        sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' } }}
                      >
                        Add
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredFoods.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 3, color: '#6b7280' }}>
                      No food items found matching your criteria.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid #bbf7d0', pt: 2, pb: 2, bgcolor: '#f0fdf4' }}>
          <Button onClick={() => setAddFoodDialog(false)} sx={{ color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>Cancel</Button>
          <Button
            onClick={() => {
              setAddFoodDialog(false);
              setSearchTerm('');
              setSelectedCategory('');
            }}
            variant="contained"
            sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' } }}
          >
            Done
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Dialog (simplified for now) */}
      <Dialog open={previewMode} onClose={() => setPreviewMode(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f0fdf4', color: '#166534', fontWeight: 'bold', borderBottom: '1px solid #bbf7d0' }}>Diet Plan Preview</DialogTitle>
        <DialogContent dividers>
          <Typography variant="h6" sx={{ mb: 2 }}>{dietPlan.name} for {allPatients.find(p => p.id === selectedPatientId)?.firstName} {allPatients.find(p => p.id === selectedPatientId)?.lastName}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Duration: {dietPlan.duration} days</Typography>

          {(['breakfast', 'lunch', 'dinner', 'snacks'] as const).map(mealType => (
            <Box key={mealType} sx={{ mb: 3 }}>
              <Typography variant="subtitle1" sx={{ textTransform: 'capitalize', fontWeight: 'bold', mb: 1, color: '#374151' }}>
                {mealType === 'snacks' ? 'Snacks' : mealType}
              </Typography>
              <TableContainer component={Paper} sx={{ border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f0fdf4' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>Food Item</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Calories</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Protein</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dietPlan.meals[mealType].map(food => (
                      <TableRow key={food.localId}>
                        <TableCell>{food.name}</TableCell>
                        <TableCell>{food.quantity} {food.unit}</TableCell>
                        <TableCell>{Math.round(food.calories * food.quantity)}</TableCell>
                        <TableCell>{Math.round(food.protein * food.quantity)}g</TableCell>
                      </TableRow>
                    ))}
                    {dietPlan.meals[mealType].length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 2, color: '#6b7280' }}>
                          No items planned for {mealType}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          ))}

          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" sx={{ mb: 2, color: '#166534' }}>Nutritional Summary</Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body1">Total Calories:</Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{dietPlan.totalCalories} kcal</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body1">Protein:</Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{dietPlan.macros.protein}g</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body1">Carbohydrates:</Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{dietPlan.macros.carbs}g</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body1">Fat:</Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{dietPlan.macros.fat}g</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body1">Fiber:</Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{dietPlan.macros.fiber}g</Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid #bbf7d0', pt: 2, pb: 2, bgcolor: '#f0fdf4' }}>
          <Button onClick={() => setPreviewMode(false)} sx={{ color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DietCreation;
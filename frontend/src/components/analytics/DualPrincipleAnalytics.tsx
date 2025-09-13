import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Tabs,
  Tab,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Switch,
  FormControlLabel,
  Paper,
  Divider,
  LinearProgress,
  Avatar,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  LinearProgressProps
} from '@mui/material';
import {
  Science as ScienceIcon,
  Spa as SpaIcon,
  TrendingUp as TrendingUpIcon,
  Balance as BalanceIcon,
  Refresh as RefreshIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Area,
  AreaChart,
  Legend
} from 'recharts';
import { usePatient } from '../../contexts/PatientContext';
import { IFoodItem, getAllFoodItems } from '../../services/api';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

interface DualPrincipleAnalyticsProps {
  showNotification: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
}

const DualPrincipleAnalytics: React.FC<DualPrincipleAnalyticsProps> = ({ showNotification }) => {
  const { patients: allPatients, isLoading: patientsLoading, error: patientsError } = usePatient();

  const [tabValue, setTabValue] = useState(0);
  const [realTimeMode, setRealTimeMode] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedFood, setSelectedFood] = useState<string>('Rice (Basmati)'); // Default food for analysis
  const [foodDatabase, setFoodDatabase] = useState<IFoodItem[]>([]);
  const [selectedFoodItem, setSelectedFoodItem] = useState<IFoodItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  useEffect(() => {
    const fetchFoodItems = async () => {
      setLoading(true);
      setApiError(null);
      try {
        const fetchedFoods = await getAllFoodItems();
        setFoodDatabase(fetchedFoods);
        if (fetchedFoods.length > 0) {
          setSelectedFood(fetchedFoods[0].name); // Set first food as default
          setSelectedFoodItem(fetchedFoods[0]);
        }
      } catch (err: any) {
        setApiError('Failed to load food items: ' + err.message);
        showNotification('Failed to load food items.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchFoodItems();
  }, []);

  useEffect(() => {
    if (selectedFood) {
      const food = foodDatabase.find(f => f.name === selectedFood);
      setSelectedFoodItem(food || null);
    }
  }, [selectedFood, foodDatabase]);

  const currentPatient = useMemo(() => allPatients.find(p => p.id === selectedPatientId), [allPatients, selectedPatientId]);

  // Dynamic food analysis data
  const foodAnalysisData = useMemo(() => {
    if (!selectedFoodItem || !currentPatient) return null;

    // Simplified logic, will need to be expanded based on actual Ayurvedic calculation needs
    const modernData = {
      calories: selectedFoodItem.calories,
      protein: selectedFoodItem.protein,
      carbs: selectedFoodItem.carbs,
      fat: selectedFoodItem.fat,
      fiber: selectedFoodItem.fiber,
      glycemicIndex: 50, // Placeholder
      vitamins: ['B1', 'B3', 'B6'], // Placeholder
      minerals: ['Manganese', 'Selenium'] // Placeholder
    };

    const ayurvedicData = {
      rasa: selectedFoodItem.rasa,
      guna: ['Laghu', 'Snigdha'], // Placeholder, needs to be derived
      virya: selectedFoodItem.virya,
      vipaka: selectedFoodItem.vipaka,
      prabhava: 'Balya', // Placeholder
      doshaEffect: {
        vata: selectedFoodItem.prakriti.includes('Vata') ? 'Increases' : 'Pacifies',
        pitta: selectedFoodItem.prakriti.includes('Pitta') ? 'Increases' : 'Pacifies',
        kapha: selectedFoodItem.prakriti.includes('Kapha') ? 'Increases' : 'Pacifies',
      },
      tissues: ['Rasa', 'Mamsa', 'Meda'], // Placeholder
      channels: ['Annavaha', 'Rasavaha'] // Placeholder
    };

    const compatibilityScore = () => {
      // This is a highly simplified compatibility score. A real implementation
      // would involve complex Ayurvedic logic matching food properties to patient prakriti/vikriti.
      let score = 0;
      if (selectedFoodItem.prakriti === currentPatient.ayurvedicProfile.dominantDosha) {
        score += 20; // Basic match
      }
      // More complex logic here
      return Math.min(80, score + 60); // Keep it high for demo
    };

    return {
      modern: modernData,
      ayurvedic: ayurvedicData,
      compatibility: {
        modernScore: 75, // Placeholder
        ayurvedicScore: compatibilityScore(),
        overallHarmony: 80, // Placeholder
        recommendations: [
          `Ideal for ${currentPatient.ayurvedicProfile.dominantDosha} constitution`,
          'Best consumed during specific seasons',
          'Combine with specific ingredients for balanced nutrition'
        ]
      }
    };
  }, [selectedFoodItem, currentPatient]);

  // Radar chart data for dosha analysis (using current patient's profile)
  const doshaRadarData = useMemo(() => {
    if (!currentPatient) return [];

    const { prakriti, vikriti } = currentPatient.ayurvedicProfile;
    return [
      { subject: 'Vata Prakriti', value: prakriti.vata, fullMark: 100 },
      { subject: 'Pitta Prakriti', value: prakriti.pitta, fullMark: 100 },
      { subject: 'Kapha Prakriti', value: prakriti.kapha, fullMark: 100 },
      { subject: 'Vata Vikriti', value: vikriti.vata, fullMark: 100 },
      { subject: 'Pitta Vikriti', value: vikriti.pitta, fullMark: 100 },
      { subject: 'Kapha Vikriti', value: vikriti.kapha, fullMark: 100 },
    ];
  }, [currentPatient]);

  // Nutritional comparison data (dynamic)
  const nutritionalComparison = useMemo(() => {
    if (!selectedFoodItem || !foodAnalysisData) return [];

    return [
      {
        nutrient: 'Energy',
        modern: { value: foodAnalysisData.modern.calories, unit: 'kcal', status: 'optimal' },
        ayurvedic: { value: foodAnalysisData.ayurvedic.prabhava, description: 'Strength-giving', status: 'excellent' }
      },
      {
        nutrient: 'Digestibility',
        modern: { value: 'Medium', unit: `GI: ${foodAnalysisData.modern.glycemicIndex}`, status: 'good' },
        ayurvedic: { value: foodAnalysisData.ayurvedic.guna.includes('Laghu') ? 'Laghu' : 'Guru', description: 'Light & easy to digest', status: 'excellent' }
      },
      {
        nutrient: 'Thermal Effect',
        modern: { value: 'Neutral', unit: 'TEF: 8%', status: 'neutral' }, // Placeholder
        ayurvedic: { value: foodAnalysisData.ayurvedic.virya, description: 'Cooling nature' || 'Heating nature', status: 'excellent' }
      },
      {
        nutrient: 'Satiety',
        modern: { value: 'Medium', unit: '3-4 hrs', status: 'good' }, // Placeholder
        ayurvedic: { value: foodAnalysisData.ayurvedic.vipaka, description: 'Satisfying post-digestion', status: 'excellent' }
      }
    ];
  }, [selectedFoodItem, foodAnalysisData]);

  // Real-time harmony tracking (simplified and placeholder)
  const harmonyTrends = useMemo(() => {
    if (!foodAnalysisData) return [];
    return [
      { time: '6 AM', modern: 65, ayurvedic: foodAnalysisData.compatibility.ayurvedicScore, harmony: 70 },
      { time: '9 AM', modern: 70, ayurvedic: foodAnalysisData.compatibility.ayurvedicScore + 5, harmony: 75 },
      { time: '12 PM', modern: 75, ayurvedic: foodAnalysisData.compatibility.ayurvedicScore + 10, harmony: 80 },
      { time: '3 PM', modern: 72, ayurvedic: foodAnalysisData.compatibility.ayurvedicScore + 7, harmony: 77 },
      { time: '6 PM', modern: 68, ayurvedic: foodAnalysisData.compatibility.ayurvedicScore + 3, harmony: 73 },
      { time: '9 PM', modern: 65, ayurvedic: foodAnalysisData.compatibility.ayurvedicScore, harmony: 70 }
    ];
  }, [foodAnalysisData]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return '#16a34a';
      case 'optimal': return '#16a34a';
      case 'good': return '#2563eb';
      case 'neutral': return '#64748b';
      case 'warning': return '#f59e0b';
      default: return '#64748b';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
      case 'optimal':
        return <CheckCircleIcon sx={{ color: '#16a34a', fontSize: 16 }} />;
      case 'good':
        return <CheckCircleIcon sx={{ color: '#2563eb', fontSize: 16 }} />;
      case 'warning':
        return <WarningIcon sx={{ color: '#f59e0b', fontSize: 16 }} />;
      default:
        return <InfoIcon sx={{ color: '#64748b', fontSize: 16 }} />;
    }
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f0fdf4', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ backgroundColor: '#16a34a', width: 48, height: 48 }}>
              <BalanceIcon />
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#166534' }}>
                Dual-Principle Analytics
              </Typography>
              <Typography variant="body1" sx={{ color: '#6b7280' }}>
                Modern Nutrition ⚖️ Ayurvedic Wisdom
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={realTimeMode}
                  onChange={(e) => setRealTimeMode(e.target.checked)}
                  color="primary"
                />
              }
              label="Real-time Analysis"
              sx={{ color: '#374151' }}
            />
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              sx={{ borderRadius: 2, textTransform: 'none', borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
              onClick={() => showNotification('Refreshing data...', 'info')}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {/* Patient and Food Selection */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Select Patient</InputLabel>
              <Select
                value={selectedPatientId || ''}
                label="Select Patient"
                onChange={(e) => setSelectedPatientId(e.target.value as string)}
                disabled={patientsLoading}
              >
                {patientsLoading && <MenuItem disabled>Loading patients...</MenuItem>}
                {patientsError && <MenuItem disabled>Error loading patients</MenuItem>}
                {allPatients.map(patient => (
                  <MenuItem key={patient.id} value={patient.id}>
                    {patient.firstName} {patient.lastName} ({patient.ayurvedicProfile.dominantDosha})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Select Food Item for Analysis</InputLabel>
              <Select
                value={selectedFood}
                label="Select Food Item for Analysis"
                onChange={(e) => setSelectedFood(e.target.value as string)}
                disabled={loading}
              >
                {loading && <MenuItem disabled>Loading food items...</MenuItem>}
                {apiError && <MenuItem disabled>Error loading food items</MenuItem>}
                {foodDatabase.map(food => (
                  <MenuItem key={food._id} value={food.name}>
                    {food.name} ({food.category})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Harmony Score */}
        {currentPatient && selectedFoodItem && foodAnalysisData && (
          <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #16a34a 0%, #34d399 100%)', color: 'white', boxShadow: 'none' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, opacity: 0.9 }}>
                    Current Harmony Score
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {foodAnalysisData.compatibility.overallHarmony}%
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Excellent balance between modern nutrition and Ayurvedic principles
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <BalanceIcon sx={{ fontSize: 48, opacity: 0.8 }} />
                  <Typography variant="caption" sx={{ display: 'block', mt: 1, opacity: 0.8 }}>
                    Live Tracking
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}
        {!currentPatient && (
          <Alert severity="info" sx={{ mb: 2 }}>Please select a patient to view Dual-Principle Analytics.</Alert>
        )}
        {currentPatient && !selectedFoodItem && (
          <Alert severity="info" sx={{ mb: 2 }}>Please select a food item for analysis.</Alert>
        )}
      </Box>

      {/* Navigation Tabs */}
      {(currentPatient && selectedFoodItem) && (
        <Card sx={{ borderRadius: 3, boxShadow: 'none', mb: 3, border: '1px solid #bbf7d0' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            textColor="primary"
            indicatorColor="primary"
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                py: 2,
                color: '#374151',
              },
              '& .Mui-selected': {
                color: '#16a34a !important',
              }
            }}
          >
            <Tab
              icon={<ScienceIcon />}
              iconPosition="start"
              label="Nutritional Analysis"
            />
            <Tab
              icon={<SpaIcon />}
              iconPosition="start"
              label="Ayurvedic Properties"
            />
            <Tab
              icon={<BalanceIcon />}
              iconPosition="start"
              label="Harmony Comparison"
            />
            <Tab
              icon={<TimelineIcon />}
              iconPosition="start"
              label="Real-time Trends"
            />
          </Tabs>
        </Card>
      )}

      {/* Tab Content */}
      {currentPatient && selectedFoodItem && foodAnalysisData && (
        <>
          <TabPanel value={tabValue} index={0}>
            {/* Modern Nutritional Analysis */}
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Card sx={{ borderRadius: 3, boxShadow: 'none', height: 400, border: '1px solid #bbf7d0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#166534' }}>
                      <ScienceIcon sx={{ color: '#3b82f6' }} />
                      Modern Nutritional Profile
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={[
                          { name: 'Calories', value: foodAnalysisData.modern.calories, target: 150 },
                          { name: 'Protein (g)', value: foodAnalysisData.modern.protein, target: 5 },
                          { name: 'Carbs (g)', value: foodAnalysisData.modern.carbs, target: 30 },
                          { name: 'Fat (g)', value: foodAnalysisData.modern.fat, target: 2 },
                          { name: 'Fiber (g)', value: foodAnalysisData.modern.fiber, target: 3 }
                        ]}
                        margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0f2f1" />
                        <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <RechartsTooltip
                          wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #bbf7d0',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} animationDuration={500} />
                        <Bar dataKey="target" fill="#e0f2f1" radius={[4, 4, 0, 0]} animationDuration={500} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{ borderRadius: 3, boxShadow: 'none', height: 400, border: '1px solid #bbf7d0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#166534' }}>
                      Micronutrients
                    </Typography>
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#374151' }}>
                          Vitamins
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {foodAnalysisData.modern.vitamins.map((vitamin) => (
                            <Chip
                              key={vitamin}
                              label={vitamin}
                              size="small"
                              sx={{
                                backgroundColor: '#dbeafe',
                                color: '#1d4ed8',
                                fontWeight: 600
                              }}
                            />
                          ))}
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#374151' }}>
                          Minerals
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {foodAnalysisData.modern.minerals.map((mineral) => (
                            <Chip
                              key={mineral}
                              label={mineral}
                              size="small"
                              sx={{
                                backgroundColor: '#dcfce7',
                                color: '#15803d',
                                fontWeight: 600
                              }}
                            />
                          ))}
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#374151' }}>
                          Glycemic Index
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <LinearProgress
                            variant="determinate"
                            value={(foodAnalysisData.modern.glycemicIndex / 100) * 100}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: '#e0f2f1',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: '#f59e0b',
                                borderRadius: 4
                              },
                              animationDuration: '0.5s'
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#374151' }}>
                            {foodAnalysisData.modern.glycemicIndex}
                          </Typography>
                        </Box>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            {/* Ayurvedic Properties */}
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 3, boxShadow: 'none', height: 400, border: '1px solid #bbf7d0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#166534' }}>
                      <SpaIcon sx={{ color: '#10b981' }} />
                      Panchamahabhuta Properties
                    </Typography>
                    <Stack spacing={3}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#374151' }}>
                          Rasa (Taste)
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {foodAnalysisData.ayurvedic.rasa.map((rasa) => (
                            <Chip
                              key={rasa}
                              label={rasa}
                              sx={{
                                backgroundColor: '#fef3c7',
                                color: '#d97706',
                                fontWeight: 600
                              }}
                            />
                          ))}
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#374151' }}>
                          Guna (Qualities)
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {foodAnalysisData.ayurvedic.guna.map((guna) => (
                            <Chip
                              key={guna}
                              label={guna}
                              sx={{
                                backgroundColor: '#e0f2fe',
                                color: '#0277bd',
                                fontWeight: 600
                              }}
                            />
                          ))}
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#374151' }}>
                          Virya (Potency)
                        </Typography>
                        <Chip
                          label={foodAnalysisData.ayurvedic.virya}
                          sx={{
                            backgroundColor: '#f0f9ff',
                            color: '#0284c7',
                            fontWeight: 600
                          }}
                        />
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#374151' }}>
                          Vipaka (Post-digestive Effect)
                        </Typography>
                        <Chip
                          label={foodAnalysisData.ayurvedic.vipaka}
                          sx={{
                            backgroundColor: '#f3e8ff',
                            color: '#7c3aed',
                            fontWeight: 600
                          }}
                        />
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 3, boxShadow: 'none', height: 400, border: '1px solid #bbf7d0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#166534' }}>
                      Dosha Effects (Prakriti vs Vikriti)
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={doshaRadarData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <PolarGrid stroke="#e0f2f1" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: '#374151' }} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                        <Radar
                          name="Prakriti"
                          dataKey="value"
                          stroke="#10b981"
                          fill="#10b981"
                          fillOpacity={0.3}
                          strokeWidth={2}
                          animationDuration={500}
                        />
                        {/* Add Vikriti Radar if needed */}
                        <RechartsTooltip
                          wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #bbf7d0',
                            borderRadius: '8px'
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            {/* Harmony Comparison */}
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card sx={{ borderRadius: 3, boxShadow: 'none', border: '1px solid #bbf7d0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#166534' }}>
                      <BalanceIcon sx={{ color: '#8b5cf6' }} />
                      Principle Harmony Analysis
                    </Typography>
                    <Grid container spacing={3}>
                      {nutritionalComparison.map((item, index) => (
                        <Grid item xs={12} md={6} lg={3} key={index}>
                          <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #e2e8f0', boxShadow: 'none' }}>
                            <Typography variant="body1" sx={{ fontWeight: 600, mb: 2, color: '#374151' }}>
                              {item.nutrient}
                            </Typography>
                            
                            {/* Modern Approach */}
                            <Box sx={{ mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <ScienceIcon sx={{ fontSize: 16, color: '#3b82f6' }} />
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748b' }}>
                                  MODERN
                                </Typography>
                                {getStatusIcon(item.modern.status)}
                              </Box>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#374151' }}>
                                {item.modern.value}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#64748b' }}>
                                {item.modern.unit}
                              </Typography>
                            </Box>
                            
                            <Divider sx={{ my: 2, borderColor: '#e0f2f1' }} />
                            
                            {/* Ayurvedic Approach */}
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <SpaIcon sx={{ fontSize: 16, color: '#10b981' }} />
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748b' }}>
                                  AYURVEDIC
                                </Typography>
                                {getStatusIcon(item.ayurvedic.status)}
                              </Box>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#374151' }}>
                                {item.ayurvedic.value}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#64748b' }}>
                                {item.ayurvedic.description}
                              </Typography>
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            {/* Real-time Trends */}
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card sx={{ borderRadius: 3, boxShadow: 'none', height: 400, border: '1px solid #bbf7d0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#166534' }}>
                      <TimelineIcon sx={{ color: '#f59e0b' }} />
                      Daily Harmony Trends
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={harmonyTrends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0f2f1" />
                        <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" domain={[0, 100]} fontSize={12} />
                        <RechartsTooltip
                          wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #bbf7d0',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="modern"
                          stroke="#3b82f6"
                          strokeWidth={3}
                          dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                          name="Modern Score"
                          animationDuration={500}
                        />
                        <Line
                          type="monotone"
                          dataKey="ayurvedic"
                          stroke="#10b981"
                          strokeWidth={3}
                          dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                          name="Ayurvedic Score"
                          animationDuration={500}
                        />
                        <Line
                          type="monotone"
                          dataKey="harmony"
                          stroke="#8b5cf6"
                          strokeWidth={3}
                          dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
                          name="Harmony Score"
                          animationDuration={500}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </>
      )}
    </Box>
  );
};

export default DualPrincipleAnalytics;
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Chip,
  Avatar,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Paper,
  Stack,
  Rating,
  Divider,
  Alert,
  Skeleton
} from '@mui/material';
import {
  Psychology,
  Restaurant,
  FitnessCenter,
  Spa,
  TrendingUp,
  Schedule,
  LocalDining,
  ExpandMore,
  Star,
  CheckCircle,
  Warning,
  Info,
  Lightbulb,
  Timeline,
  Analytics,
  PersonalVideo,
  Refresh,
  Settings,
  BookmarkBorder,
  Share
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
  CategoryScale,
  LinearScale
} from 'chart.js';
import { getMLRecommendations } from '../../services/api';
import type { MLRecommendationsRequestBody } from '../../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);
interface UserProfile {
  age: number;
  gender: string;
  height: number;
  weight: number;
  activityLevel: string;
  healthGoals: string[];
  dietaryRestrictions: string[];
  ayurvedicConstitution: {
    primary: string;
    secondary: string;
    imbalances: string[];
  };
  preferences: {
    cuisines: string[];
    spiceLevel: number;
    mealTiming: string[];
  };
}

interface Recommendation {
  id: string;
  type: 'meal' | 'exercise' | 'lifestyle' | 'supplement';
  title: string;
  description: string;
  confidence: number;
  priority: 'high' | 'medium' | 'low';
  category: string;
  benefits: string[];
  implementation: string;
  timeframe: string;
  ayurvedicRationale: string;
  scientificBasis: string;
  personalizedReason: string;
  estimatedImpact: {
    energy: number;
    digestion: number;
    mood: number;
    sleep: number;
    immunity: number;
  };
  doshaBalance: {
    vata: number;
    pitta: number;
    kapha: number;
  };
}

interface MLRecommendationsProps {
  userProfile?: UserProfile;
  recentMeals?: any[];
  healthMetrics?: any;
  onRecommendationAccept?: (recommendation: Recommendation) => void;
  showNotification?: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

const MLRecommendations: React.FC<MLRecommendationsProps> = ({
  userProfile,
  recentMeals = [],
  healthMetrics,
  onRecommendationAccept,
  showNotification = () => {}
}) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedRecommendation, setSelectedRecommendation] = useState<Recommendation | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [personalizedInsights, setPersonalizedInsights] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Mock user profile for demonstration
  const mockUserProfile: UserProfile = {
    age: 28,
    gender: 'female',
    height: 165,
    weight: 60,
    activityLevel: 'moderate',
    healthGoals: ['weight_management', 'energy_boost', 'digestive_health'],
    dietaryRestrictions: ['vegetarian'],
    ayurvedicConstitution: {
      primary: 'pitta',
      secondary: 'vata',
      imbalances: ['excess_pitta', 'low_agni']
    },
    preferences: {
      cuisines: ['indian', 'mediterranean', 'asian'],
      spiceLevel: 3,
      mealTiming: ['early_dinner', 'regular_breakfast']
    }
  };

  const currentProfile = userProfile || mockUserProfile;

  const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

  // Generate personalized recommendations using backend API
  const generateRecommendations = useCallback(async () => {
    try {
      setLoading(true);

      const payload: MLRecommendationsRequestBody = {
        userId: 'user123',
        healthGoals: currentProfile.healthGoals || [],
        currentDosha: capitalize(currentProfile.ayurvedicConstitution?.primary || 'Balanced'),
        dietaryRestrictions: currentProfile.dietaryRestrictions || [],
        preferences: currentProfile.preferences || {}
      };

      const data = await getMLRecommendations(payload);

      // Expecting shape: { success: boolean, recommendations: { personalizedMeals: [...], doshaBalance: {...}, nutritionalGaps: [...], weeklyPlan: {...}, confidenceScore, lastUpdated }, mlModelVersion, processingTime }
      const rec = data?.recommendations || {};
      const meals = Array.isArray(rec.personalizedMeals) ? rec.personalizedMeals : [];

      const mapped: Recommendation[] = meals.map((item: any) => {
        const score = typeof item.ayurvedicScore === 'number' ? Math.max(0, Math.min(1, item.ayurvedicScore)) : 0.8;
        const priority: 'high' | 'medium' | 'low' = score >= 0.9 ? 'high' : score >= 0.8 ? 'medium' : 'low';
        const calories = item?.nutrition?.calories;
        const protein = item?.nutrition?.protein;
        const carbs = item?.nutrition?.carbs;
        const fat = item?.nutrition?.fat;

        return {
          id: String(item.id ?? crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)),
          type: 'meal',
          title: item.name || 'Personalized Meal',
          description: item.description || 'AI-selected meal aligned with your profile',
          confidence: score,
          priority,
          category: 'Nutrition',
          benefits: [
            'Supports dosha balance',
            calories ? `Approx ${calories} kcal` : 'Balanced energy',
            protein != null ? `${protein}g protein` : 'Adequate protein',
            'Aids digestive comfort'
          ],
          implementation: `Ingredients: ${(item.ingredients || []).join(', ')}. Prep time: ${item.preparationTime || 'N/A'}. Difficulty: ${item.difficulty || 'N/A'}.`,
          timeframe: 'This week',
          ayurvedicRationale: 'High Ayurvedic suitability for your current constitution and goals.',
          scientificBasis: 'Optimized macro-nutrient balance and traditional Ayurvedic guidelines.',
          personalizedReason: `Optimized for ${capitalize(currentProfile.ayurvedicConstitution?.primary || 'balanced')} with goals: ${(currentProfile.healthGoals || []).map(g => g.replace(/_/g, ' ')).join(', ')}`,
          estimatedImpact: {
            energy: Math.min(100, Math.max(50, Math.round(60 + score * 35))),
            digestion: Math.min(100, Math.max(50, Math.round(65 + score * 30))),
            mood: Math.min(100, Math.max(50, Math.round(55 + score * 35))),
            sleep: Math.min(100, Math.max(50, Math.round(50 + score * 35))),
            immunity: Math.min(100, Math.max(50, Math.round(55 + score * 30)))
          },
          doshaBalance: {
            vata: rec?.doshaBalance?.improvement?.vata ?? 0,
            pitta: rec?.doshaBalance?.improvement?.pitta ?? 0,
            kapha: rec?.doshaBalance?.improvement?.kapha ?? 0
          }
        } as Recommendation;
      });

      setRecommendations(mapped);

      // Build insights block from backend signal
      const insights = {
        overallScore: Math.round((rec.confidenceScore ?? 0.75) * 100),
        primaryFocus: `${capitalize(payload.currentDosha)} Balance & Digestive Health`,
        keyInsights: [
          `Dosha targets set (V:${rec?.doshaBalance?.target?.vata ?? 0.5}, P:${rec?.doshaBalance?.target?.pitta ?? 0.5}, K:${rec?.doshaBalance?.target?.kapha ?? 0.5})`,
          `Nutritional gaps: ${(rec?.nutritionalGaps || []).map((g: any) => g.nutrient).join(', ') || 'None prominent'}`,
          'Meal plan optimized for routine and energy stability',
          'Recommendations adapt as your data updates'
        ],
        weeklyGoals: [
          'Adopt 2-3 recommended meals',
          'Keep consistent meal timing',
          'Monitor energy and digestion improvements',
          'Review weekly plan and iterate'
        ]
      };
      setPersonalizedInsights(insights);

      setLoading(false);
    } catch (err: any) {
      console.error('Failed to fetch ML recommendations', err);
      setLoading(false);
      setRecommendations([]);
      setPersonalizedInsights(null);
      showNotification?.('Unable to load recommendations. Please try again.', 'error');
    }
  }, [currentProfile]);

  useEffect(() => {
    generateRecommendations();
  }, [generateRecommendations]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await generateRecommendations();
    setRefreshing(false);
    showNotification('Recommendations updated based on latest data!', 'success');
  };

  const handleAcceptRecommendation = (recommendation: Recommendation) => {
    onRecommendationAccept?.(recommendation);
    showNotification(`Added "${recommendation.title}" to your plan!`, 'success');
  };

  const getRecommendationsByType = (type: string) => {
    return recommendations.filter(rec => rec.type === type);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const getImpactChartData = (recommendation: Recommendation) => {
    return {
      labels: ['Energy', 'Digestion', 'Mood', 'Sleep', 'Immunity'],
      datasets: [{
        label: 'Expected Impact',
        data: [
          recommendation.estimatedImpact.energy,
          recommendation.estimatedImpact.digestion,
          recommendation.estimatedImpact.mood,
          recommendation.estimatedImpact.sleep,
          recommendation.estimatedImpact.immunity
        ],
        backgroundColor: 'rgba(103, 58, 183, 0.2)',
        borderColor: 'rgba(103, 58, 183, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(103, 58, 183, 1)'
      }]
    };
  };

  const tabLabels = ['All', 'Meals', 'Exercise', 'Lifestyle', 'Supplements'];
  const tabTypes = ['all', 'meal', 'exercise', 'lifestyle', 'supplement'];

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <Psychology sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
          AI-Powered Recommendations
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Personalized suggestions based on your Ayurvedic constitution, health goals, and recent activity
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? 'Updating...' : 'Refresh Recommendations'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<Settings />}
            onClick={() => showNotification('Settings panel coming soon!', 'info')}
          >
            Customize Preferences
          </Button>
        </Box>
      </Box>

      {/* Personalized Insights Overview */}
      {personalizedInsights && !loading && (
        <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <Analytics sx={{ mr: 1 }} />
              Your Wellness Profile
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Box textAlign="center">
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {personalizedInsights.overallScore}
                  </Typography>
                  <Typography variant="body1">Wellness Score</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={9}>
                <Typography variant="h6" gutterBottom>
                  Primary Focus: {personalizedInsights.primaryFocus}
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Constitution: {currentProfile.ayurvedicConstitution.primary.toUpperCase()}-{currentProfile.ayurvedicConstitution.secondary.toUpperCase()}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {currentProfile.healthGoals.map((goal) => (
                    <Chip key={goal} label={goal.replace('_', ' ')} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                  ))}
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>Analyzing your profile...</Typography>
          <LinearProgress sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            {[1, 2, 3, 4].map((i) => (
              <Grid item xs={12} md={6} key={i}>
                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Recommendations Tabs */}
      {!loading && (
        <>
          <Paper sx={{ mb: 3 }}>
            <Tabs
              value={selectedTab}
              onChange={(_, newValue) => setSelectedTab(newValue)}
              variant="scrollable"
              scrollButtons="auto"
            >
              {tabLabels.map((label, index) => (
                <Tab key={label} label={label} />
              ))}
            </Tabs>
          </Paper>

          {/* Recommendations Grid */}
          <Grid container spacing={3}>
            {(selectedTab === 0 ? recommendations : getRecommendationsByType(tabTypes[selectedTab]))
              .map((recommendation, index) => (
                <Grid item xs={12} md={6} key={recommendation.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 6
                        }
                      }}
                      onClick={() => {
                        setSelectedRecommendation(recommendation);
                        setShowDetailDialog(true);
                      }}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                              {recommendation.type === 'meal' && <Restaurant />}
                              {recommendation.type === 'exercise' && <FitnessCenter />}
                              {recommendation.type === 'lifestyle' && <Schedule />}
                              {recommendation.type === 'supplement' && <Spa />}
                            </Avatar>
                            <Box>
                              <Typography variant="h6">{recommendation.title}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {recommendation.category}
                              </Typography>
                            </Box>
                          </Box>
                          <Chip
                            label={recommendation.priority}
                            color={getPriorityColor(recommendation.priority) as any}
                            size="small"
                          />
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {recommendation.description}
                        </Typography>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          <Rating value={recommendation.confidence * 5} readOnly size="small" />
                          <Typography variant="caption">
                            {Math.round(recommendation.confidence * 100)}% confidence
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                          {recommendation.benefits.slice(0, 2).map((benefit, i) => (
                            <Chip key={i} label={benefit} size="small" variant="outlined" />
                          ))}
                          {recommendation.benefits.length > 2 && (
                            <Chip label={`+${recommendation.benefits.length - 2} more`} size="small" variant="outlined" />
                          )}
                        </Box>

                        <Typography variant="body2" color="primary" sx={{ fontWeight: 'medium' }}>
                          {recommendation.personalizedReason}
                        </Typography>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))
            }
          </Grid>
        </>
      )}

      {/* Detailed Recommendation Dialog */}
      <Dialog
        open={showDetailDialog}
        onClose={() => setShowDetailDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              {selectedRecommendation?.type === 'meal' && <Restaurant />}
              {selectedRecommendation?.type === 'exercise' && <FitnessCenter />}
              {selectedRecommendation?.type === 'lifestyle' && <Schedule />}
              {selectedRecommendation?.type === 'supplement' && <Spa />}
            </Avatar>
            <Typography variant="h6">{selectedRecommendation?.title}</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedRecommendation && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {selectedRecommendation.description}
                </Typography>
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Personalized for you:</strong> {selectedRecommendation.personalizedReason}
                  </Typography>
                </Alert>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>Implementation</Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {selectedRecommendation.implementation}
                </Typography>
                <Typography variant="subtitle2" gutterBottom>Timeframe</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedRecommendation.timeframe}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>Expected Impact</Typography>
                <Box sx={{ height: 200 }}>
                  <Radar
                    data={getImpactChartData(selectedRecommendation)}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        r: {
                          beginAtZero: true,
                          max: 100
                        }
                      }
                    }}
                  />
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography variant="h6">Scientific & Ayurvedic Basis</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" gutterBottom color="primary.main">
                          Ayurvedic Rationale
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {selectedRecommendation.ayurvedicRationale}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" gutterBottom color="secondary.main">
                          Scientific Basis
                        </Typography>
                        <Typography variant="body2">
                          {selectedRecommendation.scientificBasis}
                        </Typography>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>Benefits</Typography>
                <List dense>
                  {selectedRecommendation.benefits.map((benefit, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={benefit} />
                    </ListItem>
                  ))}
                </List>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDetailDialog(false)}>Close</Button>
          <Button
            variant="outlined"
            startIcon={<BookmarkBorder />}
            onClick={() => {
              showNotification('Recommendation saved for later!', 'success');
            }}
          >
            Save for Later
          </Button>
          {selectedRecommendation && (
            <Button
              variant="contained"
              startIcon={<CheckCircle />}
              onClick={() => {
                handleAcceptRecommendation(selectedRecommendation);
                setShowDetailDialog(false);
              }}
            >
              Add to My Plan
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MLRecommendations;
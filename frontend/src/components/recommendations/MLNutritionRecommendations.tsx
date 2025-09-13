import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Avatar,
  Button,
  IconButton,
  Tooltip,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Paper,
  Rating,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  CircularProgress,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider
} from '@mui/material';
import {
  Psychology as AIIcon,
  Restaurant as FoodIcon,
  TrendingUp as TrendIcon,
  Star as StarIcon,
  Favorite as HealthIcon,
  Schedule as TimeIcon,
  LocalDining as MealIcon,
  Lightbulb as TipIcon,
  ExpandMore as ExpandIcon,
  ThumbUp as LikeIcon,
  ThumbDown as DislikeIcon,
  Share as ShareIcon,
  Bookmark as SaveIcon,
  Add as AddIcon,
  Science as ScienceIcon,
  Spa as AyurvedaIcon,
  Eco as NaturalIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  AutoAwesome as MagicIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotification } from '../../contexts/NotificationContext';

interface DoshaProfile {
  primary: 'vata' | 'pitta' | 'kapha';
  secondary: 'vata' | 'pitta' | 'kapha';
  balance: {
    vata: number;
    pitta: number;
    kapha: number;
  };
}

interface HealthGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  priority: 'high' | 'medium' | 'low';
  timeframe: string;
}

interface NutritionRecommendation {
  id: string;
  title: string;
  description: string;
  category: 'meal' | 'supplement' | 'timing' | 'lifestyle' | 'recipe';
  doshaAlignment: {
    vata: number;
    pitta: number;
    kapha: number;
  };
  healthBenefits: string[];
  ayurvedicPrinciple: string;
  scientificBasis: string;
  confidence: number;
  difficulty: 'easy' | 'medium' | 'hard';
  timeToImplement: string;
  ingredients?: string[];
  instructions?: string[];
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  contraindications?: string[];
  seasonalRelevance: number;
  personalizedScore: number;
}

interface UserPreferences {
  dietaryRestrictions: string[];
  allergies: string[];
  cuisinePreferences: string[];
  mealComplexity: 'simple' | 'moderate' | 'complex';
  cookingTime: number;
  budgetRange: 'low' | 'medium' | 'high';
}

const MLNutritionRecommendations: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<NutritionRecommendation[]>([]);
  const [doshaProfile, setDoshaProfile] = useState<DoshaProfile>({
    primary: 'pitta',
    secondary: 'vata',
    balance: { vata: 35, pitta: 45, kapha: 20 }
  });
  const [healthGoals, setHealthGoals] = useState<HealthGoal[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    dietaryRestrictions: ['vegetarian'],
    allergies: [],
    cuisinePreferences: ['indian', 'mediterranean'],
    mealComplexity: 'moderate',
    cookingTime: 30,
    budgetRange: 'medium'
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [feedbackDialog, setFeedbackDialog] = useState<{ open: boolean; recommendation: NutritionRecommendation | null }>({
    open: false,
    recommendation: null
  });
  const [expandedRecommendation, setExpandedRecommendation] = useState<string | null>(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    generatePersonalizedRecommendations();
    generateHealthGoals();
  }, [doshaProfile, userPreferences]);

  const generatePersonalizedRecommendations = () => {
    setIsLoading(true);
    
    // Simulate ML processing
    setTimeout(() => {
      const mockRecommendations: NutritionRecommendation[] = [
        {
          id: '1',
          title: 'Golden Turmeric Latte for Pitta Balance',
          description: 'A cooling, anti-inflammatory drink perfect for your dominant Pitta dosha. Turmeric reduces inflammation while coconut milk provides cooling properties.',
          category: 'recipe',
          doshaAlignment: { vata: 20, pitta: 85, kapha: 40 },
          healthBenefits: ['Reduces inflammation', 'Improves digestion', 'Enhances immunity', 'Promotes better sleep'],
          ayurvedicPrinciple: 'Turmeric (Haridra) pacifies Pitta and Kapha while supporting Ojas (vital essence)',
          scientificBasis: 'Curcumin in turmeric has proven anti-inflammatory and antioxidant properties (Journal of Medicinal Food, 2021)',
          confidence: 0.92,
          difficulty: 'easy',
          timeToImplement: '10 minutes',
          ingredients: ['1 cup coconut milk', '1 tsp turmeric powder', '1/2 tsp ginger', 'Pinch of black pepper', 'Raw honey to taste'],
          instructions: [
            'Heat coconut milk gently in a saucepan',
            'Whisk in turmeric, ginger, and black pepper',
            'Simmer for 3-4 minutes',
            'Strain and add honey to taste',
            'Serve warm, preferably in evening'
          ],
          nutritionalInfo: {
            calories: 180,
            protein: 2,
            carbs: 8,
            fat: 16,
            fiber: 1
          },
          contraindications: ['Avoid if taking blood thinners', 'Reduce quantity during pregnancy'],
          seasonalRelevance: 0.8,
          personalizedScore: 0.94
        },
        {
          id: '2',
          title: 'Optimize Meal Timing for Digestive Fire',
          description: 'Based on your Pitta constitution, eat your largest meal between 12-2 PM when digestive fire (Agni) is strongest.',
          category: 'timing',
          doshaAlignment: { vata: 60, pitta: 90, kapha: 70 },
          healthBenefits: ['Improved digestion', 'Better nutrient absorption', 'Stable energy levels', 'Weight management'],
          ayurvedicPrinciple: 'Agni (digestive fire) peaks at midday, aligning with the sun\'s energy',
          scientificBasis: 'Circadian rhythm research shows digestive enzymes peak during midday (Nature Reviews Endocrinology, 2020)',
          confidence: 0.88,
          difficulty: 'medium',
          timeToImplement: '1-2 weeks to establish routine',
          contraindications: ['Adjust gradually if currently eating late dinners'],
          seasonalRelevance: 1.0,
          personalizedScore: 0.91
        },
        {
          id: '3',
          title: 'Cooling Cucumber-Mint Salad',
          description: 'A refreshing salad that balances excess Pitta heat while providing hydration and essential minerals.',
          category: 'meal',
          doshaAlignment: { vata: 30, pitta: 95, kapha: 25 },
          healthBenefits: ['Hydrates body', 'Cools internal heat', 'Supports kidney function', 'Aids in detoxification'],
          ayurvedicPrinciple: 'Cucumber (Trapusha) and mint (Pudina) have cooling Virya (potency)',
          scientificBasis: 'High water content and silica in cucumbers support hydration and skin health',
          confidence: 0.85,
          difficulty: 'easy',
          timeToImplement: '15 minutes',
          ingredients: ['2 large cucumbers', 'Fresh mint leaves', 'Lime juice', 'Pink salt', 'Coconut flakes'],
          instructions: [
            'Slice cucumbers thinly',
            'Chop mint leaves finely',
            'Mix with lime juice and pink salt',
            'Garnish with coconut flakes',
            'Serve chilled'
          ],
          nutritionalInfo: {
            calories: 45,
            protein: 2,
            carbs: 10,
            fat: 1,
            fiber: 3
          },
          seasonalRelevance: 0.9,
          personalizedScore: 0.87
        },
        {
          id: '4',
          title: 'Ashwagandha Supplement Protocol',
          description: 'Adaptogenic herb to support your secondary Vata dosha and manage stress levels effectively.',
          category: 'supplement',
          doshaAlignment: { vata: 90, pitta: 60, kapha: 40 },
          healthBenefits: ['Reduces cortisol levels', 'Improves sleep quality', 'Enhances cognitive function', 'Supports immune system'],
          ayurvedicPrinciple: 'Ashwagandha (Withania somnifera) is a powerful Rasayana (rejuvenative) for Vata',
          scientificBasis: 'Clinical studies show 300-600mg daily reduces stress and improves sleep (Indian Journal of Medical Research, 2021)',
          confidence: 0.89,
          difficulty: 'easy',
          timeToImplement: 'Start with 300mg daily',
          contraindications: ['Avoid during pregnancy', 'Consult doctor if on thyroid medication', 'May interact with immunosuppressants'],
          seasonalRelevance: 0.7,
          personalizedScore: 0.83
        },
        {
          id: '5',
          title: 'Mindful Eating Practice',
          description: 'Implement conscious eating techniques to improve digestion and reduce Pitta-related digestive issues.',
          category: 'lifestyle',
          doshaAlignment: { vata: 80, pitta: 85, kapha: 70 },
          healthBenefits: ['Better digestion', 'Reduced bloating', 'Improved satiety', 'Lower stress while eating'],
          ayurvedicPrinciple: 'Eating with awareness enhances Agni and promotes proper assimilation',
          scientificBasis: 'Mindful eating practices improve digestive function and reduce overeating (Appetite Journal, 2020)',
          confidence: 0.91,
          difficulty: 'medium',
          timeToImplement: '2-3 weeks to develop habit',
          instructions: [
            'Eat in a calm, quiet environment',
            'Chew each bite 20-30 times',
            'Put utensils down between bites',
            'Focus on taste, texture, and aroma',
            'Express gratitude before meals'
          ],
          seasonalRelevance: 1.0,
          personalizedScore: 0.88
        },
        {
          id: '6',
          title: 'Seasonal Detox Kitchari',
          description: 'A tri-doshic cleansing meal that supports digestive reset and provides complete nutrition.',
          category: 'recipe',
          doshaAlignment: { vata: 75, pitta: 80, kapha: 85 },
          healthBenefits: ['Digestive reset', 'Complete protein', 'Easy to digest', 'Supports detoxification'],
          ayurvedicPrinciple: 'Kitchari balances all three doshas and kindles Agni without creating Ama (toxins)',
          scientificBasis: 'Combination of rice and lentils provides complete amino acid profile',
          confidence: 0.93,
          difficulty: 'medium',
          timeToImplement: '45 minutes',
          ingredients: [
            '1/2 cup basmati rice',
            '1/2 cup yellow mung dal',
            '1 tsp ghee',
            '1 tsp cumin seeds',
            '1 tsp turmeric',
            'Fresh ginger',
            'Seasonal vegetables'
          ],
          instructions: [
            'Wash rice and dal together',
            'Heat ghee, add cumin seeds',
            'Add rice, dal, and spices',
            'Add water and cook until soft',
            'Add vegetables in last 10 minutes'
          ],
          nutritionalInfo: {
            calories: 320,
            protein: 14,
            carbs: 58,
            fat: 6,
            fiber: 8
          },
          seasonalRelevance: 0.95,
          personalizedScore: 0.90
        }
      ];
      
      setRecommendations(mockRecommendations);
      setIsLoading(false);
    }, 2000);
  };

  const generateHealthGoals = () => {
    const goals: HealthGoal[] = [
      { id: '1', name: 'Reduce Inflammation', target: 100, current: 65, priority: 'high', timeframe: '4 weeks' },
      { id: '2', name: 'Improve Digestion', target: 100, current: 78, priority: 'high', timeframe: '6 weeks' },
      { id: '3', name: 'Balance Energy Levels', target: 100, current: 82, priority: 'medium', timeframe: '8 weeks' },
      { id: '4', name: 'Enhance Sleep Quality', target: 100, current: 70, priority: 'medium', timeframe: '3 weeks' }
    ];
    setHealthGoals(goals);
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha) {
      case 'vata': return '#9C27B0';
      case 'pitta': return '#FF5722';
      case 'kapha': return '#4CAF50';
      default: return '#757575';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'meal': return <MealIcon />;
      case 'supplement': return <ScienceIcon />;
      case 'timing': return <TimeIcon />;
      case 'lifestyle': return <AyurvedaIcon />;
      case 'recipe': return <FoodIcon />;
      default: return <TipIcon />;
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

  const handleRecommendationFeedback = (recommendation: NutritionRecommendation, liked: boolean) => {
    showNotification(
      `Thank you for your feedback! This helps our AI learn your preferences better.`,
      'success'
    );
    // In a real app, this would send feedback to the ML model
  };

  const filteredRecommendations = selectedCategory === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.category === selectedCategory);

  return (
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
              <MagicIcon sx={{ fontSize: 32 }} />
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', background: 'linear-gradient(45deg, #FF5722, #FF9800)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                🎯 ML Nutrition Recommendations
              </Typography>
              <Typography variant="subtitle1" color="text.secondary">
                Personalized for your {doshaProfile.primary.toUpperCase()}-{doshaProfile.secondary.toUpperCase()} constitution
              </Typography>
            </Box>
          </Box>
          
          <Button
            variant="contained"
            startIcon={<AIIcon />}
            onClick={generatePersonalizedRecommendations}
            disabled={isLoading}
            sx={{ borderRadius: 3 }}
          >
            {isLoading ? 'Analyzing...' : 'Refresh AI Recommendations'}
          </Button>
        </Box>

        {/* Dosha Profile Card */}
        <Card elevation={4} sx={{ mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: 'white', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AyurvedaIcon />
              Your Ayurvedic Constitution
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" sx={{ color: getDoshaColor('vata'), fontWeight: 'bold' }}>
                    {doshaProfile.balance.vata}%
                  </Typography>
                  <Typography variant="h6" sx={{ color: 'white' }}>VATA</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>Air & Space</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" sx={{ color: getDoshaColor('pitta'), fontWeight: 'bold' }}>
                    {doshaProfile.balance.pitta}%
                  </Typography>
                  <Typography variant="h6" sx={{ color: 'white' }}>PITTA</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>Fire & Water</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" sx={{ color: getDoshaColor('kapha'), fontWeight: 'bold' }}>
                    {doshaProfile.balance.kapha}%
                  </Typography>
                  <Typography variant="h6" sx={{ color: 'white' }}>KAPHA</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>Earth & Water</Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Health Goals Progress */}
        <Card elevation={3} sx={{ mb: 4, borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <HealthIcon color="primary" />
              Health Goals Progress
            </Typography>
            <Grid container spacing={2}>
              {healthGoals.map((goal) => (
                <Grid item xs={12} sm={6} md={3} key={goal.id}>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle2">{goal.name}</Typography>
                      <Chip
                        label={goal.priority}
                        size="small"
                        color={goal.priority === 'high' ? 'error' : 'default'}
                      />
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={goal.current}
                      sx={{ height: 8, borderRadius: 4, mb: 1 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {goal.current}% complete • {goal.timeframe}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        {/* Category Filter */}
        <Box sx={{ mb: 3 }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Filter by Category</InputLabel>
            <Select
              value={selectedCategory}
              label="Filter by Category"
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <MenuItem value="all">All Recommendations</MenuItem>
              <MenuItem value="meal">Meals</MenuItem>
              <MenuItem value="recipe">Recipes</MenuItem>
              <MenuItem value="supplement">Supplements</MenuItem>
              <MenuItem value="timing">Meal Timing</MenuItem>
              <MenuItem value="lifestyle">Lifestyle</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Loading State */}
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <Box sx={{ textAlign: 'center' }}>
              <CircularProgress size={60} sx={{ mb: 2 }} />
              <Typography variant="h6">🤖 AI Analyzing Your Profile...</Typography>
              <Typography variant="body2" color="text.secondary">
                Processing dosha balance, health goals, and preferences
              </Typography>
            </Box>
          </Box>
        )}

        {/* Recommendations List */}
        <AnimatePresence>
          {!isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Grid container spacing={3}>
                {filteredRecommendations
                  .sort((a, b) => b.personalizedScore - a.personalizedScore)
                  .map((recommendation, index) => (
                  <Grid item xs={12} key={recommendation.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card
                        elevation={3}
                        sx={{
                          borderRadius: 3,
                          border: recommendation.personalizedScore > 0.9 ? '2px solid' : '1px solid',
                          borderColor: recommendation.personalizedScore > 0.9 ? 'primary.main' : 'divider',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: 6
                          }
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                            <Avatar
                              sx={{
                                bgcolor: 'primary.main',
                                width: 48,
                                height: 48
                              }}
                            >
                              {getCategoryIcon(recommendation.category)}
                            </Avatar>
                            
                            <Box sx={{ flex: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                  {recommendation.title}
                                </Typography>
                                {recommendation.personalizedScore > 0.9 && (
                                  <Chip
                                    icon={<StarIcon />}
                                    label="Perfect Match"
                                    color="primary"
                                    size="small"
                                  />
                                )}
                                <Chip
                                  label={`${Math.round(recommendation.confidence * 100)}% confident`}
                                  size="small"
                                  color="success"
                                />
                                <Chip
                                  label={recommendation.difficulty}
                                  size="small"
                                  color={getDifficultyColor(recommendation.difficulty) as any}
                                />
                              </Box>
                              
                              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                                {recommendation.description}
                              </Typography>
                              
                              {/* Dosha Alignment */}
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" gutterBottom>Dosha Alignment:</Typography>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: getDoshaColor('vata') }} />
                                    <Typography variant="caption">Vata {recommendation.doshaAlignment.vata}%</Typography>
                                  </Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: getDoshaColor('pitta') }} />
                                    <Typography variant="caption">Pitta {recommendation.doshaAlignment.pitta}%</Typography>
                                  </Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: getDoshaColor('kapha') }} />
                                    <Typography variant="caption">Kapha {recommendation.doshaAlignment.kapha}%</Typography>
                                  </Box>
                                </Box>
                              </Box>
                              
                              {/* Health Benefits */}
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" gutterBottom>Health Benefits:</Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                  {recommendation.healthBenefits.slice(0, 3).map((benefit, idx) => (
                                    <Chip
                                      key={idx}
                                      label={benefit}
                                      size="small"
                                      variant="outlined"
                                      color="success"
                                    />
                                  ))}
                                  {recommendation.healthBenefits.length > 3 && (
                                    <Chip
                                      label={`+${recommendation.healthBenefits.length - 3} more`}
                                      size="small"
                                      variant="outlined"
                                    />
                                  )}
                                </Box>
                              </Box>
                              
                              {/* Action Buttons */}
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <Button
                                    variant="contained"
                                    size="small"
                                    sx={{ borderRadius: 2 }}
                                  >
                                    Try This
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={() => setExpandedRecommendation(
                                      expandedRecommendation === recommendation.id ? null : recommendation.id
                                    )}
                                  >
                                    {expandedRecommendation === recommendation.id ? 'Less Details' : 'More Details'}
                                  </Button>
                                </Box>
                                
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <Tooltip title="Like this recommendation">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleRecommendationFeedback(recommendation, true)}
                                    >
                                      <LikeIcon />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Not helpful">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleRecommendationFeedback(recommendation, false)}
                                    >
                                      <DislikeIcon />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Save for later">
                                    <IconButton size="small">
                                      <SaveIcon />
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                          
                          {/* Expanded Details */}
                          <AnimatePresence>
                            {expandedRecommendation === recommendation.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                              >
                                <Divider sx={{ my: 2 }} />
                                
                                <Grid container spacing={3}>
                                  <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" gutterBottom>
                                      🕉️ Ayurvedic Principle:
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                      {recommendation.ayurvedicPrinciple}
                                    </Typography>
                                    
                                    <Typography variant="subtitle2" gutterBottom>
                                      🔬 Scientific Basis:
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                      {recommendation.scientificBasis}
                                    </Typography>
                                  </Grid>
                                  
                                  <Grid item xs={12} md={6}>
                                    {recommendation.ingredients && (
                                      <Box sx={{ mb: 2 }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                          🥘 Ingredients:
                                        </Typography>
                                        <List dense>
                                          {recommendation.ingredients.map((ingredient, idx) => (
                                            <ListItem key={idx} sx={{ py: 0.5 }}>
                                              <ListItemIcon sx={{ minWidth: 20 }}>
                                                <CheckIcon sx={{ fontSize: 16, color: 'success.main' }} />
                                              </ListItemIcon>
                                              <ListItemText
                                                primary={ingredient}
                                                primaryTypographyProps={{ variant: 'body2' }}
                                              />
                                            </ListItem>
                                          ))}
                                        </List>
                                      </Box>
                                    )}
                                    
                                    {recommendation.instructions && (
                                      <Box>
                                        <Typography variant="subtitle2" gutterBottom>
                                          📝 Instructions:
                                        </Typography>
                                        <List dense>
                                          {recommendation.instructions.map((instruction, idx) => (
                                            <ListItem key={idx} sx={{ py: 0.5 }}>
                                              <ListItemIcon sx={{ minWidth: 20 }}>
                                                <Typography variant="caption" color="primary.main" sx={{ fontWeight: 'bold' }}>
                                                  {idx + 1}.
                                                </Typography>
                                              </ListItemIcon>
                                              <ListItemText
                                                primary={instruction}
                                                primaryTypographyProps={{ variant: 'body2' }}
                                              />
                                            </ListItem>
                                          ))}
                                        </List>
                                      </Box>
                                    )}
                                  </Grid>
                                  
                                  {recommendation.nutritionalInfo && (
                                    <Grid item xs={12}>
                                      <Typography variant="subtitle2" gutterBottom>
                                        📊 Nutritional Information (per serving):
                                      </Typography>
                                      <Grid container spacing={2}>
                                        <Grid item xs={6} sm={2.4}>
                                          <Paper elevation={1} sx={{ p: 1, textAlign: 'center' }}>
                                            <Typography variant="h6" color="primary.main">
                                              {recommendation.nutritionalInfo.calories}
                                            </Typography>
                                            <Typography variant="caption">Calories</Typography>
                                          </Paper>
                                        </Grid>
                                        <Grid item xs={6} sm={2.4}>
                                          <Paper elevation={1} sx={{ p: 1, textAlign: 'center' }}>
                                            <Typography variant="h6" color="success.main">
                                              {recommendation.nutritionalInfo.protein}g
                                            </Typography>
                                            <Typography variant="caption">Protein</Typography>
                                          </Paper>
                                        </Grid>
                                        <Grid item xs={6} sm={2.4}>
                                          <Paper elevation={1} sx={{ p: 1, textAlign: 'center' }}>
                                            <Typography variant="h6" color="info.main">
                                              {recommendation.nutritionalInfo.carbs}g
                                            </Typography>
                                            <Typography variant="caption">Carbs</Typography>
                                          </Paper>
                                        </Grid>
                                        <Grid item xs={6} sm={2.4}>
                                          <Paper elevation={1} sx={{ p: 1, textAlign: 'center' }}>
                                            <Typography variant="h6" color="warning.main">
                                              {recommendation.nutritionalInfo.fat}g
                                            </Typography>
                                            <Typography variant="caption">Fat</Typography>
                                          </Paper>
                                        </Grid>
                                        <Grid item xs={6} sm={2.4}>
                                          <Paper elevation={1} sx={{ p: 1, textAlign: 'center' }}>
                                            <Typography variant="h6" color="secondary.main">
                                              {recommendation.nutritionalInfo.fiber}g
                                            </Typography>
                                            <Typography variant="caption">Fiber</Typography>
                                          </Paper>
                                        </Grid>
                                      </Grid>
                                    </Grid>
                                  )}
                                  
                                  {recommendation.contraindications && (
                                    <Grid item xs={12}>
                                      <Alert severity="warning" sx={{ mt: 2 }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                          ⚠️ Important Considerations:
                                        </Typography>
                                        <ul style={{ margin: 0, paddingLeft: 20 }}>
                                          {recommendation.contraindications.map((contraindication, idx) => (
                                            <li key={idx}>
                                              <Typography variant="body2">{contraindication}</Typography>
                                            </li>
                                          ))}
                                        </ul>
                                      </Alert>
                                    </Grid>
                                  )}
                                </Grid>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Floating Action Button */}
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
          onClick={generatePersonalizedRecommendations}
        >
          <AIIcon />
        </Fab>
      </motion.div>
    </Box>
  );
};

export default MLNutritionRecommendations;
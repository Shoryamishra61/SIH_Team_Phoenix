import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Alert,
  AlertTitle,
  Button,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  LinearProgress,
  Tooltip,
  Paper,
  Stack,
  Divider,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch
} from '@mui/material';
import {
  Psychology,
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  Info,
  Lightbulb,
  Timeline,
  EmojiEvents,
  LocalHospital,
  Restaurant,
  FitnessCenter,
  SelfImprovement,
  Spa,
  ExpandMore,
  ExpandLess,
  Share,
  Bookmark,
  Schedule,
  Notifications,
  Star,
  ThumbUp,
  ThumbDown,
  Refresh,
  AutoAwesome,
  Science,
  Analytics
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, Doughnut } from 'react-chartjs-2';

interface HealthInsight {
  id: string;
  type: 'recommendation' | 'warning' | 'achievement' | 'trend' | 'prediction';
  category: 'nutrition' | 'fitness' | 'mental' | 'sleep' | 'vital' | 'general';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number; // 0-100
  actionable: boolean;
  actions?: {
    id: string;
    title: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    estimatedTime: string;
  }[];
  relatedMetrics: string[];
  timestamp: Date;
  aiGenerated: boolean;
  userFeedback?: 'helpful' | 'not_helpful';
  priority: number; // 1-10
}

interface HealthScore {
  overall: number;
  categories: {
    nutrition: number;
    fitness: number;
    mental: number;
    sleep: number;
    vital: number;
  };
  trends: {
    weekly: number;
    monthly: number;
  };
}

interface HealthInsightsProps {
  userId: string;
  healthScore: HealthScore;
  onActionTaken?: (insightId: string, actionId: string) => void;
  onFeedback?: (insightId: string, feedback: 'helpful' | 'not_helpful') => void;
  showNotification?: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

const HealthInsights: React.FC<HealthInsightsProps> = ({
  userId,
  healthScore,
  onActionTaken,
  onFeedback,
  showNotification
}) => {
  const [insights, setInsights] = useState<HealthInsight[]>([]);
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showAchievements, setShowAchievements] = useState(true);
  const [feedbackDialog, setFeedbackDialog] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  // Mock insights data
  useEffect(() => {
    const mockInsights: HealthInsight[] = [
      {
        id: '1',
        type: 'recommendation',
        category: 'nutrition',
        title: 'Increase Vitamin D Intake',
        description: 'Your recent blood work shows low vitamin D levels. Consider adding vitamin D-rich foods or supplements to your diet.',
        severity: 'medium',
        confidence: 85,
        actionable: true,
        actions: [
          {
            id: 'vit-d-1',
            title: 'Add Fatty Fish to Diet',
            description: 'Include salmon, mackerel, or sardines 2-3 times per week',
            difficulty: 'easy',
            estimatedTime: '15 min meal prep'
          },
          {
            id: 'vit-d-2',
            title: 'Morning Sun Exposure',
            description: 'Spend 10-15 minutes in morning sunlight daily',
            difficulty: 'easy',
            estimatedTime: '15 min daily'
          }
        ],
        relatedMetrics: ['vitamin-d', 'bone-density'],
        timestamp: new Date(),
        aiGenerated: true,
        priority: 7
      },
      {
        id: '2',
        type: 'achievement',
        category: 'fitness',
        title: 'Cardio Goal Achieved!',
        description: 'Congratulations! You\'ve maintained your target heart rate zone for 150+ minutes this week.',
        severity: 'low',
        confidence: 100,
        actionable: false,
        relatedMetrics: ['heart-rate', 'exercise-duration'],
        timestamp: new Date(Date.now() - 86400000),
        aiGenerated: false,
        priority: 3
      },
      {
        id: '3',
        type: 'warning',
        category: 'sleep',
        title: 'Sleep Pattern Disruption',
        description: 'Your sleep quality has decreased by 15% over the past week. Consider adjusting your bedtime routine.',
        severity: 'high',
        confidence: 78,
        actionable: true,
        actions: [
          {
            id: 'sleep-1',
            title: 'Digital Detox Before Bed',
            description: 'Avoid screens 1 hour before bedtime',
            difficulty: 'medium',
            estimatedTime: 'Ongoing habit'
          },
          {
            id: 'sleep-2',
            title: 'Consistent Sleep Schedule',
            description: 'Go to bed and wake up at the same time daily',
            difficulty: 'medium',
            estimatedTime: 'Ongoing habit'
          }
        ],
        relatedMetrics: ['sleep-quality', 'sleep-duration'],
        timestamp: new Date(Date.now() - 172800000),
        aiGenerated: true,
        priority: 8
      },
      {
        id: '4',
        type: 'trend',
        category: 'mental',
        title: 'Stress Levels Improving',
        description: 'Your stress indicators show a positive 20% improvement over the last month through meditation practice.',
        severity: 'low',
        confidence: 92,
        actionable: true,
        actions: [
          {
            id: 'stress-1',
            title: 'Continue Meditation',
            description: 'Maintain your current 10-minute daily meditation routine',
            difficulty: 'easy',
            estimatedTime: '10 min daily'
          }
        ],
        relatedMetrics: ['stress-level', 'hrv'],
        timestamp: new Date(Date.now() - 259200000),
        aiGenerated: true,
        priority: 5
      }
    ];

    setTimeout(() => {
      setInsights(mockInsights);
      setLoading(false);
    }, 1000);
  }, [userId]);

  const getInsightIcon = (type: string, category: string) => {
    switch (type) {
      case 'recommendation': return <Lightbulb />;
      case 'warning': return <Warning />;
      case 'achievement': return <EmojiEvents />;
      case 'trend': return <Timeline />;
      case 'prediction': return <Science />;
      default: return <Info />;
    }
  };

  const getInsightColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#4caf50';
      case 'medium': return '#ff9800';
      case 'high': return '#f44336';
      case 'critical': return '#d32f2f';
      default: return '#2196f3';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'nutrition': return <Restaurant />;
      case 'fitness': return <FitnessCenter />;
      case 'mental': return <Psychology />;
      case 'sleep': return <SelfImprovement />;
      case 'vital': return <LocalHospital />;
      default: return <Analytics />;
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
      showNotification?.('Insights refreshed successfully', 'success');
    }, 2000);
  };

  const handleActionClick = (insightId: string, actionId: string) => {
    onActionTaken?.(insightId, actionId);
    showNotification?.('Action added to your health plan', 'success');
  };

  const handleFeedback = (insightId: string, feedback: 'helpful' | 'not_helpful') => {
    onFeedback?.(insightId, feedback);
    setInsights(prev => prev.map(insight => 
      insight.id === insightId ? { ...insight, userFeedback: feedback } : insight
    ));
    showNotification?.('Thank you for your feedback!', 'success');
  };

  const filteredInsights = insights
    .filter(insight => filterCategory === 'all' || insight.category === filterCategory)
    .filter(insight => showAchievements || insight.type !== 'achievement')
    .sort((a, b) => b.priority - a.priority);

  const healthScoreData = {
    labels: ['Nutrition', 'Fitness', 'Mental', 'Sleep', 'Vital'],
    datasets: [
      {
        label: 'Health Score',
        data: [
          healthScore.categories.nutrition,
          healthScore.categories.fitness,
          healthScore.categories.mental,
          healthScore.categories.sleep,
          healthScore.categories.vital
        ],
        backgroundColor: 'rgba(33, 150, 243, 0.2)',
        borderColor: 'rgba(33, 150, 243, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(33, 150, 243, 1)'
      }
    ]
  };

  const scoreDistributionData = {
    labels: ['Excellent', 'Good', 'Fair', 'Needs Improvement'],
    datasets: [
      {
        data: [25, 35, 25, 15],
        backgroundColor: ['#4caf50', '#8bc34a', '#ff9800', '#f44336'],
        borderWidth: 0
      }
    ]
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <LinearProgress sx={{ width: '50%' }} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" gap={1}>
          <AutoAwesome color="primary" />
          AI Health Insights
        </Typography>
        <Box display="flex" gap={1}>
          <FormControlLabel
            control={
              <Switch
                checked={showAchievements}
                onChange={(e) => setShowAchievements(e.target.checked)}
                size="small"
              />
            }
            label="Show Achievements"
          />
          <Button
            variant="outlined"
            size="small"
            onClick={handleRefresh}
            disabled={refreshing}
            startIcon={<Refresh />}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Health Score Overview */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
                <Analytics color="primary" />
                Overall Health Score
              </Typography>
              <Box textAlign="center" mb={2}>
                <Typography variant="h2" fontWeight="bold" color="primary">
                  {healthScore.overall}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  out of 100
                </Typography>
              </Box>
              <Box height={200}>
                <Radar data={healthScoreData} options={{ maintainAspectRatio: false }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Insights List */}
        <Grid item xs={12} md={8}>
          <Stack spacing={2}>
            {filteredInsights.map((insight) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card
                  sx={{
                    border: `2px solid ${getInsightColor(insight.severity)}20`,
                    '&:hover': { boxShadow: 3 }
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Avatar sx={{ bgcolor: `${getInsightColor(insight.severity)}20` }}>
                          {getInsightIcon(insight.type, insight.category)}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" fontWeight="bold">
                            {insight.title}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                            <Chip
                              size="small"
                              icon={getCategoryIcon(insight.category)}
                              label={insight.category}
                              variant="outlined"
                            />
                            <Chip
                              size="small"
                              label={`${insight.confidence}% confidence`}
                              color={insight.confidence > 80 ? 'success' : 'default'}
                            />
                            {insight.aiGenerated && (
                              <Chip size="small" label="AI" color="primary" />
                            )}
                          </Box>
                        </Box>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        <IconButton
                          size="small"
                          onClick={() => setExpandedInsight(
                            expandedInsight === insight.id ? null : insight.id
                          )}
                        >
                          {expandedInsight === insight.id ? <ExpandLess /> : <ExpandMore />}
                        </IconButton>
                      </Box>
                    </Box>

                    <Typography variant="body1" color="text.secondary" mb={2}>
                      {insight.description}
                    </Typography>

                    <Collapse in={expandedInsight === insight.id}>
                      {insight.actions && insight.actions.length > 0 && (
                        <Box mb={2}>
                          <Typography variant="subtitle2" fontWeight="bold" mb={1}>
                            Recommended Actions:
                          </Typography>
                          <List dense>
                            {insight.actions.map((action) => (
                              <ListItem
                                key={action.id}
                                sx={{
                                  border: '1px solid #e0e0e0',
                                  borderRadius: 1,
                                  mb: 1
                                }}
                              >
                                <ListItemText
                                  primary={action.title}
                                  secondary={
                                    <Box>
                                      <Typography variant="body2">
                                        {action.description}
                                      </Typography>
                                      <Box display="flex" gap={1} mt={0.5}>
                                        <Chip
                                          size="small"
                                          label={action.difficulty}
                                          color={action.difficulty === 'easy' ? 'success' : 'default'}
                                        />
                                        <Chip
                                          size="small"
                                          label={action.estimatedTime}
                                          variant="outlined"
                                        />
                                      </Box>
                                    </Box>
                                  }
                                />
                                <Button
                                  size="small"
                                  variant="contained"
                                  onClick={() => handleActionClick(insight.id, action.id)}
                                >
                                  Add to Plan
                                </Button>
                              </ListItem>
                            ))}
                          </List>
                        </Box>
                      )}

                      <Divider sx={{ my: 2 }} />
                      
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" color="text.secondary">
                          {insight.timestamp.toLocaleDateString()}
                        </Typography>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Helpful">
                            <IconButton
                              size="small"
                              color={insight.userFeedback === 'helpful' ? 'success' : 'default'}
                              onClick={() => handleFeedback(insight.id, 'helpful')}
                            >
                              <ThumbUp fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Not Helpful">
                            <IconButton
                              size="small"
                              color={insight.userFeedback === 'not_helpful' ? 'error' : 'default'}
                              onClick={() => handleFeedback(insight.id, 'not_helpful')}
                            >
                              <ThumbDown fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </Collapse>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default HealthInsights;
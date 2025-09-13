import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  Avatar,
  IconButton,
  Tooltip,
  Alert,
  Divider,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Psychology as AIIcon,
  Insights as InsightsIcon,
  Timeline as TimelineIcon,
  Warning as WarningIcon,
  CheckCircle as SuccessIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Lightbulb as RecommendationIcon,
  LocalDining as MealIcon,
  FitnessCenter as FitnessIcon,
  Favorite as HealthIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  RadialLinearScale,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Radar, Doughnut } from 'react-chartjs-2';
import { useNotification } from '../../contexts/NotificationContext';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  RadialLinearScale,
  ArcElement,
  Filler
);

interface DoshaBalance {
  vata: number;
  pitta: number;
  kapha: number;
}

interface HealthMetric {
  name: string;
  value: number;
  target: number;
  trend: 'up' | 'down' | 'stable';
  status: 'excellent' | 'good' | 'needs_attention' | 'critical';
}

interface AIInsight {
  id: string;
  type: 'recommendation' | 'warning' | 'achievement' | 'prediction';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  priority: 'high' | 'medium' | 'low';
}

interface NutritionalTrend {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  doshaBalance: DoshaBalance;
}

const AIAnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [isLoading, setIsLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>([]);
  const [doshaBalance, setDoshaBalance] = useState<DoshaBalance>({ vata: 35, pitta: 40, kapha: 25 });
  const [nutritionalTrends, setNutritionalTrends] = useState<NutritionalTrend[]>([]);
  const { showNotification } = useNotification();

  // Generate mock data for demonstration
  useEffect(() => {
    generateMockData();
  }, [timeRange]);

  const generateMockData = () => {
    setIsLoading(true);
    
    // Simulate AI processing delay
    setTimeout(() => {
      // Generate AI insights
      const insights: AIInsight[] = [
        {
          id: '1',
          type: 'recommendation',
          title: 'Optimize Breakfast Timing',
          description: 'AI analysis suggests eating breakfast 30 minutes earlier to improve your Pitta balance and energy levels.',
          confidence: 0.87,
          actionable: true,
          priority: 'high'
        },
        {
          id: '2',
          type: 'warning',
          title: 'Kapha Imbalance Detected',
          description: 'Your recent food choices show increased Kapha. Consider adding more warming spices like ginger and black pepper.',
          confidence: 0.92,
          actionable: true,
          priority: 'medium'
        },
        {
          id: '3',
          type: 'achievement',
          title: 'Protein Goal Achieved!',
          description: 'Congratulations! You\'ve consistently met your daily protein targets for 7 days straight.',
          confidence: 1.0,
          actionable: false,
          priority: 'low'
        },
        {
          id: '4',
          type: 'prediction',
          title: 'Health Trend Forecast',
          description: 'Based on current patterns, you\'re likely to achieve optimal dosha balance within 2 weeks.',
          confidence: 0.78,
          actionable: false,
          priority: 'medium'
        }
      ];
      setAiInsights(insights);

      // Generate health metrics
      const metrics: HealthMetric[] = [
        { name: 'Energy Level', value: 85, target: 90, trend: 'up', status: 'good' },
        { name: 'Digestive Health', value: 78, target: 85, trend: 'up', status: 'good' },
        { name: 'Sleep Quality', value: 92, target: 90, trend: 'stable', status: 'excellent' },
        { name: 'Stress Level', value: 35, target: 30, trend: 'down', status: 'needs_attention' },
        { name: 'Hydration', value: 88, target: 95, trend: 'up', status: 'good' },
        { name: 'Meal Timing', value: 95, target: 90, trend: 'stable', status: 'excellent' }
      ];
      setHealthMetrics(metrics);

      // Generate nutritional trends
      const trends: NutritionalTrend[] = [];
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        trends.push({
          date: date.toISOString().split('T')[0],
          calories: 1800 + Math.random() * 400,
          protein: 80 + Math.random() * 40,
          carbs: 200 + Math.random() * 100,
          fat: 60 + Math.random() * 30,
          doshaBalance: {
            vata: 30 + Math.random() * 20,
            pitta: 35 + Math.random() * 20,
            kapha: 25 + Math.random() * 20
          }
        });
      }
      setNutritionalTrends(trends);
      
      setIsLoading(false);
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return '#4caf50';
      case 'good': return '#8bc34a';
      case 'needs_attention': return '#ff9800';
      case 'critical': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'recommendation': return <RecommendationIcon />;
      case 'warning': return <WarningIcon />;
      case 'achievement': return <SuccessIcon />;
      case 'prediction': return <InsightsIcon />;
      default: return <InfoIcon />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'recommendation': return 'info';
      case 'warning': return 'warning';
      case 'achievement': return 'success';
      case 'prediction': return 'secondary';
      default: return 'default';
    }
  };

  // Chart configurations
  const doshaRadarData = {
    labels: ['Vata (Air)', 'Pitta (Fire)', 'Kapha (Earth)'],
    datasets: [
      {
        label: 'Current Balance',
        data: [doshaBalance.vata, doshaBalance.pitta, doshaBalance.kapha],
        backgroundColor: 'rgba(103, 58, 183, 0.2)',
        borderColor: 'rgba(103, 58, 183, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(103, 58, 183, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(103, 58, 183, 1)'
      },
      {
        label: 'Ideal Balance',
        data: [33.3, 33.3, 33.3],
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        borderColor: 'rgba(76, 175, 80, 0.8)',
        borderWidth: 1,
        borderDash: [5, 5],
        pointBackgroundColor: 'rgba(76, 175, 80, 0.8)',
        pointBorderColor: '#fff'
      }
    ]
  };

  const nutritionTrendData = {
    labels: nutritionalTrends.slice(-14).map(trend => 
      new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Calories',
        data: nutritionalTrends.slice(-14).map(trend => trend.calories),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Protein (×10)',
        data: nutritionalTrends.slice(-14).map(trend => trend.protein * 10),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const macroDistributionData = {
    labels: ['Protein', 'Carbohydrates', 'Fats'],
    datasets: [
      {
        data: [25, 50, 25],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 205, 86, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      }
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 60,
        ticks: {
          stepSize: 20
        }
      }
    }
  };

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
              <AIIcon sx={{ fontSize: 32 }} />
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', background: 'linear-gradient(45deg, #2196F3, #21CBF3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                🧠 AI Analytics Dashboard
              </Typography>
              <Typography variant="subtitle1" color="text.secondary">
                Powered by Advanced Machine Learning & Ayurvedic Intelligence
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value as '7d' | '30d' | '90d')}
              >
                <MenuItem value="7d">Last 7 days</MenuItem>
                <MenuItem value="30d">Last 30 days</MenuItem>
                <MenuItem value="90d">Last 90 days</MenuItem>
              </Select>
            </FormControl>
            
            <Tooltip title="Refresh AI Analysis">
              <IconButton onClick={generateMockData} disabled={isLoading}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              size="small"
            >
              Export Report
            </Button>
          </Box>
        </Box>

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <Box sx={{ textAlign: 'center' }}>
              <CircularProgress size={60} sx={{ mb: 2 }} />
              <Typography variant="h6">🤖 AI Processing Your Data...</Typography>
              <Typography variant="body2" color="text.secondary">
                Analyzing patterns and generating insights
              </Typography>
            </Box>
          </Box>
        )}

        <AnimatePresence>
          {!isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* AI Insights Section */}
              <Card elevation={4} sx={{ mb: 4, borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <InsightsIcon color="primary" />
                    🚀 AI-Powered Insights
                  </Typography>
                  <Grid container spacing={2}>
                    {aiInsights.map((insight, index) => (
                      <Grid item xs={12} md={6} key={insight.id}>
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Paper
                            elevation={2}
                            sx={{
                              p: 2,
                              borderRadius: 2,
                              border: insight.priority === 'high' ? '2px solid' : '1px solid',
                              borderColor: insight.priority === 'high' ? 'warning.main' : 'divider',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: 4
                              }
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                              <Avatar
                                sx={{
                                  bgcolor: `${getInsightColor(insight.type)}.main`,
                                  width: 40,
                                  height: 40
                                }}
                              >
                                {getInsightIcon(insight.type)}
                              </Avatar>
                              <Box sx={{ flex: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                    {insight.title}
                                  </Typography>
                                  <Chip
                                    label={`${Math.round(insight.confidence * 100)}% confident`}
                                    size="small"
                                    color="success"
                                  />
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                  {insight.description}
                                </Typography>
                                {insight.actionable && (
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    color={getInsightColor(insight.type) as any}
                                  >
                                    Take Action
                                  </Button>
                                )}
                              </Box>
                            </Box>
                          </Paper>
                        </motion.div>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>

              {/* Health Metrics Grid */}
              <Grid container spacing={3} sx={{ mb: 4 }}>
                {healthMetrics.map((metric, index) => (
                  <Grid item xs={12} sm={6} md={4} key={metric.name}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card elevation={3} sx={{ borderRadius: 3, height: '100%' }}>
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                              {metric.name}
                            </Typography>
                            <Chip
                              label={metric.status.replace('_', ' ')}
                              size="small"
                              sx={{
                                bgcolor: getStatusColor(metric.status),
                                color: 'white',
                                textTransform: 'capitalize'
                              }}
                            />
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Typography variant="h4" sx={{ fontWeight: 'bold', color: getStatusColor(metric.status) }}>
                              {metric.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              / {metric.target}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <TrendingUpIcon
                                sx={{
                                  fontSize: 16,
                                  color: metric.trend === 'up' ? 'success.main' : metric.trend === 'down' ? 'error.main' : 'text.secondary',
                                  transform: metric.trend === 'down' ? 'rotate(180deg)' : 'none'
                                }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                {metric.trend}
                              </Typography>
                            </Box>
                          </Box>
                          
                          <LinearProgress
                            variant="determinate"
                            value={(metric.value / metric.target) * 100}
                            sx={{
                              height: 8,
                              borderRadius: 4,
                              bgcolor: 'grey.200',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: getStatusColor(metric.status),
                                borderRadius: 4
                              }
                            }}
                          />
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>

              {/* Charts Section */}
              <Grid container spacing={3}>
                {/* Dosha Balance Radar Chart */}
                <Grid item xs={12} md={6}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <Card elevation={4} sx={{ borderRadius: 3, height: 400 }}>
                      <CardContent sx={{ height: '100%' }}>
                        <Typography variant="h6" gutterBottom>
                          🕉️ Dosha Balance Analysis
                        </Typography>
                        <Box sx={{ height: 300, position: 'relative' }}>
                          <Radar data={doshaRadarData} options={radarOptions} />
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>

                {/* Macro Distribution */}
                <Grid item xs={12} md={6}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <Card elevation={4} sx={{ borderRadius: 3, height: 400 }}>
                      <CardContent sx={{ height: '100%' }}>
                        <Typography variant="h6" gutterBottom>
                          🥗 Macronutrient Distribution
                        </Typography>
                        <Box sx={{ height: 300, position: 'relative' }}>
                          <Doughnut data={macroDistributionData} options={{ responsive: true, maintainAspectRatio: false }} />
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>

                {/* Nutritional Trends */}
                <Grid item xs={12}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Card elevation={4} sx={{ borderRadius: 3 }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          📈 Nutritional Trends & Predictions
                        </Typography>
                        <Box sx={{ height: 300, position: 'relative' }}>
                          <Line data={nutritionTrendData} options={chartOptions} />
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              </Grid>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </Box>
  );
};

export default AIAnalyticsDashboard;
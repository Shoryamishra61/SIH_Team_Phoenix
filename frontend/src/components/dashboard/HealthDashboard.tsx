import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Chip,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Fab,
  Badge,
  Tooltip,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Stack,
  CircularProgress
} from '@mui/material';
import {
  Dashboard,
  Person,
  Healing,
  Psychology,
  Restaurant,
  FitnessCenter,
  Timeline,
  Notifications,
  Settings,
  MoreVert,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Warning,
  Info,
  Schedule,
  LocalHospital,
  Spa,
  Nature,
  CameraAlt,
  Add,
  Refresh,
  Share,
  Download,
  Star,
  WbSunny,
  Nightlight,
  Water,
  Air
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ArcElement,
  BarElement
} from 'chart.js';
import { useTheme, alpha } from '@mui/material/styles';

// Import our AI components
import RealTimeHealthMonitoring from '../health/RealTimeHealthMonitoring';
import FoodRecognition from '../ai/FoodRecognition';
import MLRecommendations from '../ai/MLRecommendations';
import AyurvedicConsultation from '../ai/AyurvedicConsultation';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  BarElement
);

interface HealthMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  status: 'excellent' | 'good' | 'fair' | 'poor';
  lastUpdated: Date;
  target?: number;
}

interface DashboardNotification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionRequired?: boolean;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  onClick: () => void;
}

interface HealthDashboardProps {
  userId?: string;
  showNotification?: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

const HealthDashboard: React.FC<HealthDashboardProps> = ({
  userId = 'user123',
  showNotification = () => {}
}) => {
  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>([]);
  const [notifications, setNotifications] = useState<DashboardNotification[]>([]);
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const theme = useTheme();
  
  // Mock user data
  const userData = {
    name: 'John Doe',
    age: 32,
    avatar: '/api/placeholder/150/150',
    constitution: 'Vata-Pitta',
    healthScore: 85,
    streak: 12,
    level: 'Wellness Warrior'
  };

  useEffect(() => {
    // Simulate loading health data
    const loadHealthData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockMetrics: HealthMetric[] = [
        {
          id: 'heart_rate',
          name: 'Heart Rate',
          value: 72,
          unit: 'bpm',
          trend: 'stable',
          status: 'good',
          lastUpdated: new Date(),
          target: 70
        },
        {
          id: 'sleep_quality',
          name: 'Sleep Quality',
          value: 8.2,
          unit: '/10',
          trend: 'up',
          status: 'excellent',
          lastUpdated: new Date(),
          target: 8.0
        },
        {
          id: 'stress_level',
          name: 'Stress Level',
          value: 3.5,
          unit: '/10',
          trend: 'down',
          status: 'good',
          lastUpdated: new Date(),
          target: 3.0
        },
        {
          id: 'hydration',
          name: 'Hydration',
          value: 2.1,
          unit: 'L',
          trend: 'up',
          status: 'fair',
          lastUpdated: new Date(),
          target: 2.5
        },
        {
          id: 'activity',
          name: 'Daily Activity',
          value: 8500,
          unit: 'steps',
          trend: 'up',
          status: 'good',
          lastUpdated: new Date(),
          target: 10000
        },
        {
          id: 'nutrition',
          name: 'Nutrition Score',
          value: 78,
          unit: '/100',
          trend: 'stable',
          status: 'good',
          lastUpdated: new Date(),
          target: 85
        }
      ];
      
      const mockNotifications: DashboardNotification[] = [
        {
          id: '1',
          type: 'info',
          title: 'Daily Meditation Reminder',
          message: 'Time for your 10-minute mindfulness session',
          timestamp: new Date(),
          read: false,
          actionRequired: true
        },
        {
          id: '2',
          type: 'success',
          title: 'Goal Achieved!',
          message: 'You\'ve reached your daily step goal of 10,000 steps',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          read: false
        },
        {
          id: '3',
          type: 'warning',
          title: 'Hydration Alert',
          message: 'You\'re behind on your daily water intake goal',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
          read: true,
          actionRequired: true
        }
      ];
      
      setHealthMetrics(mockMetrics);
      setNotifications(mockNotifications);
      setLoading(false);
    };

    loadHealthData();
  }, []);

  const quickActions: QuickAction[] = [
    {
      id: 'food_scan',
      title: 'Scan Food',
      description: 'Analyze nutrition with AI',
      icon: <CameraAlt />,
      color: theme.palette.success.main,
      onClick: () => setActiveDialog('food_recognition')
    },
    {
      id: 'health_check',
      title: 'Health Monitor',
      description: 'Real-time vital tracking',
      icon: <LocalHospital />,
      color: theme.palette.primary.main,
      onClick: () => setActiveDialog('health_monitoring')
    },
    {
      id: 'ayurvedic_consult',
      title: 'Ayurvedic Consultation',
      description: 'Personalized wellness plan',
      icon: <Healing />,
      color: theme.palette.warning.main,
      onClick: () => setActiveDialog('ayurvedic_consultation')
    },
    {
      id: 'ai_recommendations',
      title: 'AI Recommendations',
      description: 'Personalized health insights',
      icon: <Psychology />,
      color: theme.palette.secondary.main,
      onClick: () => setActiveDialog('ml_recommendations')
    }
  ];

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
    showNotification('Health data refreshed successfully!', 'success');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return theme.palette.success.main;
      case 'good': return theme.palette.success.light;
      case 'fair': return theme.palette.warning.main;
      case 'poor': return theme.palette.error.main;
      default: return theme.palette.text.secondary;
    }
  };

  const getHealthScoreData = () => {
    const primary = theme.palette.primary.main;
    return {
      labels: ['Physical', 'Mental', 'Nutritional', 'Sleep', 'Activity'],
      datasets: [{
        label: 'Health Score',
        data: [85, 78, 82, 90, 75],
        backgroundColor: alpha(primary, 0.2),
        borderColor: primary,
        borderWidth: 2,
        fill: true
      }]
    };
  };

  const getWeeklyTrendData = () => {
    const primary = theme.palette.primary.main;
    const success = theme.palette.success.main;
    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Health Score',
          data: [82, 85, 83, 87, 85, 88, 85],
          borderColor: primary,
          backgroundColor: alpha(primary, 0.1),
          tension: 0.4
        },
        {
          label: 'Energy Level',
          data: [75, 78, 80, 82, 79, 85, 83],
          borderColor: success,
          backgroundColor: alpha(success, 0.1),
          tension: 0.4
        }
      ]
    };
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp color="success" />;
      case 'down': return <TrendingDown color="error" />;
      default: return <Timeline color="action" />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Dashboard sx={{ fontSize: 60, color: 'primary.main' }} />
        </motion.div>
        <Typography variant="h6" sx={{ ml: 2 }}>Loading your health dashboard...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar
                src={userData.avatar}
                sx={{ width: 80, height: 80, mr: 3 }}
              >
                {userData.name.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="h4" gutterBottom>
                  Welcome back, {userData.name}!
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Chip
                    icon={<Healing />}
                    label={`Constitution: ${userData.constitution}`}
                    color="primary"
                    variant="outlined"
                  />
                  <Chip
                    icon={<Star />}
                    label={`${userData.streak} day streak`}
                    color="success"
                  />
                  <Chip
                    label={userData.level}
                    color="secondary"
                  />
                </Box>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Tooltip title="Refresh Data">
                <IconButton onClick={handleRefresh} disabled={refreshing}>
                  {refreshing ? <CircularProgress size={24} /> : <Refresh />}
                </IconButton>
              </Tooltip>
              <Tooltip title="Notifications">
                <IconButton>
                  <Badge badgeContent={notifications.filter(n => !n.read).length} color="error">
                    <Notifications />
                  </Badge>
                </IconButton>
              </Tooltip>
              <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)}>
                <MoreVert />
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Health Score Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`, color: (theme) => theme.palette.getContrastText(theme.palette.primary.main) }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" gutterBottom>Overall Health Score</Typography>
              <Typography variant="h2" sx={{ mb: 2, fontWeight: 'bold' }}>
                {userData.healthScore}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Excellent! Keep up the great work
              </Typography>
              <LinearProgress
                variant="determinate"
                value={userData.healthScore}
                sx={{
                  mt: 2,
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'rgba(255,255,255,0.3)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: 'rgba(255,255,255,0.9)'
                  }
                }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Weekly Health Trends</Typography>
              <Box sx={{ height: 200 }}>
                <Line
                  data={getWeeklyTrendData()}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'top'
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        max: 100
                      }
                    }
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <Dashboard sx={{ mr: 1 }} />
            Quick Actions
          </Typography>
          <Grid container spacing={2}>
            {quickActions.map((action) => (
              <Grid item xs={12} sm={6} md={3} key={action.id}>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 6
                      }
                    }}
                    onClick={action.onClick}
                  >
                    <CardContent sx={{ textAlign: 'center', py: 3 }}>
                      <Avatar
                        sx={{
                          bgcolor: action.color,
                          width: 56,
                          height: 56,
                          mx: 'auto',
                          mb: 2
                        }}
                      >
                        {action.icon}
                      </Avatar>
                      <Typography variant="h6" gutterBottom>
                        {action.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {action.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Health Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {healthMetrics.map((metric) => (
          <Grid item xs={12} sm={6} md={4} key={metric.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6">{metric.name}</Typography>
                  {getTrendIcon(metric.trend)}
                </Box>
                <Typography variant="h4" sx={{ color: getStatusColor(metric.status), mb: 1 }}>
                  {metric.value}{metric.unit}
                </Typography>
                {metric.target && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Target: {metric.target}{metric.unit}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((metric.value / metric.target) * 100, 100)}
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        bgcolor: 'grey.200',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: getStatusColor(metric.status)
                        }
                      }}
                    />
                  </Box>
                )}
                <Chip
                  label={metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
                  size="small"
                  sx={{
                    bgcolor: getStatusColor(metric.status),
                    color: 'white'
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Recent Notifications */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <Notifications sx={{ mr: 1 }} />
            Recent Notifications
          </Typography>
          <List>
            {notifications.slice(0, 5).map((notification, index) => (
              <React.Fragment key={notification.id}>
                <ListItem
                  sx={{
                    bgcolor: notification.read ? 'transparent' : 'action.hover',
                    borderRadius: 1,
                    mb: 1
                  }}
                >
                  <ListItemIcon>
                    {notification.type === 'success' && <CheckCircle color="success" />}
                    {notification.type === 'warning' && <Warning color="warning" />}
                    {notification.type === 'error' && <Warning color="error" />}
                    {notification.type === 'info' && <Info color="info" />}
                  </ListItemIcon>
                  <ListItemText
                    primary={notification.title}
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {notification.message}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {notification.timestamp.toLocaleTimeString()}
                        </Typography>
                      </Box>
                    }
                  />
                  {notification.actionRequired && (
                    <ListItemSecondaryAction>
                      <Button size="small" variant="outlined">
                        Action
                      </Button>
                    </ListItemSecondaryAction>
                  )}
                </ListItem>
                {index < notifications.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        sx={{ position: 'fixed', bottom: 24, right: 24 }}
        onClick={() => setActiveDialog('food_recognition')}
      >
        <Add />
      </Fab>

      {/* Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Settings sx={{ mr: 1 }} /> Settings
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Share sx={{ mr: 1 }} /> Share Dashboard
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Download sx={{ mr: 1 }} /> Export Data
        </MenuItem>
      </Menu>

      {/* AI Feature Dialogs */}
      <Dialog
        open={activeDialog === 'food_recognition'}
        onClose={() => setActiveDialog(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: '80vh' }
        }}
      >
        <DialogTitle>AI Food Recognition & Analysis</DialogTitle>
        <DialogContent>
          <FoodRecognition
            showNotification={showNotification}
            onAnalysisComplete={(result) => {
              console.log('Food analysis completed:', result);
              showNotification('Food analysis completed successfully!', 'success');
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActiveDialog(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={activeDialog === 'health_monitoring'}
        onClose={() => setActiveDialog(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: '80vh' }
        }}
      >
        <DialogTitle>Real-Time Health Monitoring</DialogTitle>
        <DialogContent>
          <RealTimeHealthMonitoring
            userId={userId}
            showNotification={showNotification}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActiveDialog(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={activeDialog === 'ayurvedic_consultation'}
        onClose={() => setActiveDialog(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: '80vh' }
        }}
      >
        <DialogTitle>Ayurvedic Constitution Assessment</DialogTitle>
        <DialogContent>
          <AyurvedicConsultation
            showNotification={showNotification}
            onConsultationComplete={(result) => {
              console.log('Ayurvedic consultation completed:', result);
              showNotification('Ayurvedic consultation completed successfully!', 'success');
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActiveDialog(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={activeDialog === 'ml_recommendations'}
        onClose={() => setActiveDialog(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: '80vh' }
        }}
      >
        <DialogTitle>AI-Powered Health Recommendations</DialogTitle>
        <DialogContent>
          <MLRecommendations
            userId={userId}
            showNotification={showNotification}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActiveDialog(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HealthDashboard;
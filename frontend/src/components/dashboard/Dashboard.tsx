import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Button,
  LinearProgress,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Paper,
  Stack,
  Tab,
  Tabs,
  Fade,
  Slide,
  Grow
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Restaurant as RestaurantIcon,
  Analytics as AnalyticsIcon,
  Notifications as NotificationsIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ArrowForward as ArrowForwardIcon,
  Refresh as RefreshIcon,
  CameraAlt as CameraIcon,
  Psychology as AIIcon,
  SmartToy as BotIcon,
  Timeline as TrendIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import FoodRecognition from '../ai/FoodRecognition';
import AIAnalyticsDashboard from '../analytics/AIAnalyticsDashboard';
import MLNutritionRecommendations from '../recommendations/MLNutritionRecommendations';
import AIMealPlanner from '../meal-planning/AIMealPlanner';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface MetricCardProps {
  title: string;
  value: string | number;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, changeType, icon, color }) => {
  const getChangeColor = () => {
    switch (changeType) {
      case 'positive': return '#16a34a';
      case 'negative': return '#dc2626';
      default: return '#64748b';
    }
  };

  return (
    <Card sx={{ height: '100%', borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Avatar sx={{ backgroundColor: color, width: 48, height: 48 }}>
            {icon}
          </Avatar>
          <Typography variant="body2" sx={{ color: getChangeColor(), fontWeight: 600 }}>
            {change}
          </Typography>
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: '#1e293b' }}>
          {value}
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748b' }}>
          {title}
        </Typography>
      </CardContent>
    </Card>
  );
};

const Dashboard: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [showAIFeatures, setShowAIFeatures] = useState(true);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Sample data for charts
  const doshaDistribution = [
    { name: 'Vata', value: 35, color: '#3b82f6' },
    { name: 'Pitta', value: 40, color: '#ef4444' },
    { name: 'Kapha', value: 25, color: '#10b981' }
  ];

  // MetricCard Component
  const MetricCard: React.FC<{
    title: string;
    value: string | number;
    change: string;
    changeType: 'positive' | 'negative';
    icon: React.ReactNode;
    color: string;
  }> = ({ title, value, change, changeType, icon, color }) => (
    <Card sx={{ 
      borderRadius: 3, 
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)', 
      background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
      transition: 'transform 0.2s ease-in-out',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
      }
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 1 }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'white' }}>
              {value}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
              <TrendingUpIcon sx={{ 
                color: changeType === 'positive' ? '#10b981' : '#ef4444', 
                fontSize: 16, 
                mr: 0.5 
              }} />
              <Typography variant="caption" sx={{ 
                color: changeType === 'positive' ? '#10b981' : '#ef4444', 
                fontWeight: 600 
              }}>
                {change}
              </Typography>
            </Box>
          </Box>
          <Avatar sx={{ backgroundColor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
            {React.cloneElement(icon as React.ReactElement, { 
              sx: { color: 'white', fontSize: 28 } 
            })}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const weeklyConsultations = [
    { day: 'Mon', consultations: 12, dietPlans: 8 },
    { day: 'Tue', consultations: 15, dietPlans: 11 },
    { day: 'Wed', consultations: 18, dietPlans: 14 },
    { day: 'Thu', consultations: 14, dietPlans: 10 },
    { day: 'Fri', consultations: 20, dietPlans: 16 },
    { day: 'Sat', consultations: 16, dietPlans: 12 },
    { day: 'Sun', consultations: 8, dietPlans: 6 }
  ];

  const aiInsights = [
    {
      type: 'success',
      title: 'High Success Rate',
      message: '92% of AI-generated diet plans show positive patient outcomes',
      time: '2 hours ago'
    },
    {
      type: 'info',
      title: 'Seasonal Recommendation',
      message: 'Winter diet patterns detected - suggesting warming foods for Vata patients',
      time: '4 hours ago'
    },
    {
      type: 'warning',
      title: 'Pattern Alert',
      message: 'Increased Pitta imbalance cases - review cooling food recommendations',
      time: '6 hours ago'
    }
  ];

  const recentPatients = [
    {
      id: 1,
      name: 'Priya Sharma',
      age: 32,
      dosha: 'Vata-Pitta',
      lastVisit: '2 hours ago',
      status: 'Active',
      progress: 85
    },
    {
      id: 2,
      name: 'Raj Kumar',
      age: 45,
      dosha: 'Kapha',
      lastVisit: '1 day ago',
      status: 'Follow-up',
      progress: 72
    },
    {
      id: 3,
      name: 'Anita Desai',
      age: 28,
      dosha: 'Pitta',
      lastVisit: '3 days ago',
      status: 'Completed',
      progress: 95
    }
  ];

  const upcomingAppointments = [
    {
      id: 1,
      patient: 'Vikram Singh',
      time: '10:30 AM',
      type: 'Initial Consultation',
      duration: '45 min'
    },
    {
      id: 2,
      patient: 'Meera Patel',
      time: '2:00 PM',
      type: 'Follow-up',
      duration: '30 min'
    },
    {
      id: 3,
      patient: 'Arjun Reddy',
      time: '4:15 PM',
      type: 'Diet Review',
      duration: '30 min'
    }
  ];

  return (
    <Box sx={{ p: 3, backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b', mb: 1 }}>
            🚀 NutriVeda AI Platform
          </Typography>
          <Typography variant="body1" sx={{ color: '#64748b' }}>
            AI-Powered Ayurvedic Nutrition Intelligence Dashboard
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Chip 
            icon={<AIIcon />} 
            label="AI Powered" 
            color="primary" 
            variant="filled"
            sx={{ fontWeight: 600 }}
          />
          <Button
            variant="outlined"
            startIcon={refreshing ? <RefreshIcon sx={{ animation: 'spin 1s linear infinite' }} /> : <RefreshIcon />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
            fontWeight: 600
          }}
        >
           Refresh Data
         </Button>
        </Stack>
      </Box>

      {/* AI Features Showcase */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card sx={{ mb: 4, borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 2 }}>
                <BotIcon sx={{ fontSize: 32 }} />
                AI-Powered Features
              </Typography>
              <Chip 
                label="Live Demo Ready" 
                sx={{ 
                  backgroundColor: 'rgba(255,255,255,0.2)', 
                  color: 'white', 
                  fontWeight: 600,
                  backdropFilter: 'blur(10px)'
                }}
              />
            </Box>
            
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange}
              sx={{
                '& .MuiTab-root': {
                  color: 'rgba(255,255,255,0.7)',
                  fontWeight: 600,
                  textTransform: 'none',
                  minHeight: 48
                },
                '& .Mui-selected': {
                  color: 'white !important'
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: 'white',
                  height: 3,
                  borderRadius: 2
                }
              }}
            >
              <Tab icon={<CameraIcon />} label="AI Food Recognition" />
              <Tab icon={<AIIcon />} label="ML Recommendations" />
              <Tab icon={<TrendIcon />} label="AI Analytics" />
              <Tab icon={<RestaurantIcon />} label="Smart Meal Planning" />
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>

      {/* AI Feature Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Box sx={{ mb: 4 }}>
            {activeTab === 0 && <FoodRecognition />}
            {activeTab === 1 && <MLNutritionRecommendations />}
            {activeTab === 2 && <AIAnalyticsDashboard />}
            {activeTab === 3 && <AIMealPlanner />}
          </Box>
        </motion.div>
      </AnimatePresence>

      <Grid container spacing={3}>
        {/* AI-Powered Key Metrics */}
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <MetricCard
              title="AI Food Recognition"
              value="8,247"
              change="98.5% Accuracy"
              changeType="positive"
              icon={<CameraIcon />}
              color="#667eea"
            />
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <MetricCard
              title="ML Recommendations"
              value="3,456"
              change="94.2% Success"
              changeType="positive"
              icon={<AIIcon />}
              color="#8b5cf6"
            />
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <MetricCard
              title="Smart Meal Plans"
              value="1,892"
              change="+15% This Week"
              changeType="positive"
              icon={<BotIcon />}
              color="#10b981"
            />
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <MetricCard
              title="AI Analytics"
              value="92%"
              change="+5% Improvement"
              changeType="positive"
              icon={<TrendIcon />}
              color="#f59e0b"
            />
          </motion.div>
        </Grid>

        {/* Charts Row */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)', height: 400 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Weekly Activity Overview
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyConsultations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Bar dataKey="consultations" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="dietPlans" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)', height: 400 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Dosha Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={doshaDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {doshaDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}>
                {doshaDistribution.map((item) => (
                  <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: item.color
                      }}
                    />
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                      {item.name}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* AI Insights */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)', height: 400 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  AI Insights
                </Typography>
                <Chip
                  label="Live"
                  size="small"
                  sx={{
                    backgroundColor: '#dcfce7',
                    color: '#16a34a',
                    fontWeight: 600,
                    animation: 'pulse 2s infinite'
                  }}
                />
              </Box>
              <List sx={{ p: 0 }}>
                {aiInsights.map((insight, index) => {
                  const getIcon = () => {
                    switch (insight.type) {
                      case 'success': return <CheckCircleIcon sx={{ color: '#16a34a' }} />;
                      case 'warning': return <WarningIcon sx={{ color: '#f59e0b' }} />;
                      default: return <InfoIcon sx={{ color: '#3b82f6' }} />;
                    }
                  };

                  return (
                    <React.Fragment key={index}>
                      <ListItem sx={{ px: 0, py: 2 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ backgroundColor: 'transparent', width: 40, height: 40 }}>
                            {getIcon()}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                              {insight.title}
                            </Typography>
                          }
                          secondary={
                            <>
                              <Typography variant="body2" sx={{ color: '#64748b', mb: 1 }}>
                                {insight.message}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                                {insight.time}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                      {index < aiInsights.length - 1 && <Divider />}
                    </React.Fragment>
                  );
                })}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Patients */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)', height: 400 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Recent Patients
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowForwardIcon />}
                  sx={{ textTransform: 'none', fontWeight: 600 }}
                >
                  View All
                </Button>
              </Box>
              <List sx={{ p: 0 }}>
                {recentPatients.map((patient, index) => (
                  <React.Fragment key={patient.id}>
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ backgroundColor: '#3b82f6', width: 40, height: 40 }}>
                          {patient.name.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {patient.name}, {patient.age}
                            </Typography>
                            <Chip
                              label={patient.status}
                              size="small"
                              sx={{
                                backgroundColor: patient.status === 'Active' ? '#dcfce7' : 
                                               patient.status === 'Follow-up' ? '#fef3c7' : '#f0f9ff',
                                color: patient.status === 'Active' ? '#16a34a' : 
                                       patient.status === 'Follow-up' ? '#d97706' : '#0284c7',
                                fontWeight: 600,
                                fontSize: '0.75rem'
                              }}
                            />
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" sx={{ color: '#64748b', mb: 1 }}>
                              {patient.dosha} • {patient.lastVisit}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <LinearProgress
                                variant="determinate"
                                value={patient.progress}
                                sx={{
                                  flexGrow: 1,
                                  height: 6,
                                  borderRadius: 3,
                                  backgroundColor: '#e2e8f0',
                                  '& .MuiLinearProgress-bar': {
                                    backgroundColor: '#10b981',
                                    borderRadius: 3
                                  }
                                }}
                              />
                              <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
                                {patient.progress}%
                              </Typography>
                            </Box>
                          </>
                        }
                      />
                    </ListItem>
                    {index < recentPatients.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Today's Schedule */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <ScheduleIcon sx={{ color: '#3b82f6' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Today's Appointments
                </Typography>
              </Box>
              <Grid container spacing={2}>
                {upcomingAppointments.map((appointment) => (
                  <Grid item xs={12} sm={6} md={4} key={appointment.id}>
                    <Paper
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: '1px solid #e2e8f0',
                        backgroundColor: '#f8fafc'
                      }}
                    >
                      <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                        {appointment.patient}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#64748b', mb: 1 }}>
                        {appointment.time} • {appointment.duration}
                      </Typography>
                      <Chip
                        label={appointment.type}
                        size="small"
                        sx={{
                          backgroundColor: '#e0f2fe',
                          color: '#0277bd',
                          fontWeight: 600,
                          fontSize: '0.75rem'
                        }}
                      />
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
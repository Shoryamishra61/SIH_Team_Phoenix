import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  Alert,
  AlertTitle,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Switch,
  FormControlLabel,
  Tooltip,
  Badge,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Paper,
  Stack
} from '@mui/material';
import {
  Favorite,
  MonitorHeart,
  Thermostat,
  Speed,
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  Error,
  Info,
  Notifications,
  Settings,
  Refresh,
  PlayArrow,
  Pause,
  Stop,
  Bluetooth,
  Wifi,
  Battery3Bar,
  WatchLater,
  LocalHospital,
  Psychology,
  SelfImprovement,
  Spa,
  EmojiEvents,
  Timeline
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Doughnut, Radar } from 'react-chartjs-2';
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
  RadialLinearScale
} from 'chart.js';
import io from 'socket.io-client';
import { useTheme, alpha } from '@mui/material/styles';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);

interface VitalSigns {
  heartRate: number;
  bloodPressure: { systolic: number; diastolic: number };
  temperature: number;
  oxygenSaturation: number;
  respiratoryRate: number;
  stress: number;
  energy: number;
  mood: number;
  sleep: number;
  timestamp: string;
}

interface HealthAlert {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  actionRequired: boolean;
  recommendations?: string[];
}

interface DeviceStatus {
  connected: boolean;
  batteryLevel: number;
  signalStrength: number;
  lastSync: string;
  deviceName: string;
}

const RealTimeHealthMonitoring: React.FC = () => {
  const theme = useTheme();
  const [vitals, setVitals] = useState<VitalSigns>({
    heartRate: 72,
    bloodPressure: { systolic: 120, diastolic: 80 },
    temperature: 98.6,
    oxygenSaturation: 98,
    respiratoryRate: 16,
    stress: 3,
    energy: 8,
    mood: 7,
    sleep: 7.5,
    timestamp: new Date().toISOString()
  });

  const [historicalData, setHistoricalData] = useState<VitalSigns[]>([]);
  const [alerts, setAlerts] = useState<HealthAlert[]>([]);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>({
    connected: true,
    batteryLevel: 85,
    signalStrength: 4,
    lastSync: new Date().toISOString(),
    deviceName: 'NutriVeda Health Band'
  });

  const [isMonitoring, setIsMonitoring] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [socket, setSocket] = useState<any>(null);
  const [aiInsights, setAiInsights] = useState<any>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to health monitoring server');
      newSocket.emit('join-user-room', 'user123');
    });

    newSocket.on('health-analysis', (analysis) => {
      setAiInsights(analysis);
    });

    newSocket.on('health-alert', (alert) => {
      setAlerts(prev => [alert, ...prev.slice(0, 9)]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Simulate real-time data updates
  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      const newVitals: VitalSigns = {
        heartRate: Math.max(60, Math.min(100, vitals.heartRate + (Math.random() - 0.5) * 4)),
        bloodPressure: {
          systolic: Math.max(90, Math.min(140, vitals.bloodPressure.systolic + (Math.random() - 0.5) * 6)),
          diastolic: Math.max(60, Math.min(90, vitals.bloodPressure.diastolic + (Math.random() - 0.5) * 4))
        },
        temperature: Math.max(97, Math.min(100, vitals.temperature + (Math.random() - 0.5) * 0.2)),
        oxygenSaturation: Math.max(95, Math.min(100, vitals.oxygenSaturation + (Math.random() - 0.5) * 1)),
        respiratoryRate: Math.max(12, Math.min(20, vitals.respiratoryRate + (Math.random() - 0.5) * 2)),
        stress: Math.max(1, Math.min(10, vitals.stress + (Math.random() - 0.5) * 0.5)),
        energy: Math.max(1, Math.min(10, vitals.energy + (Math.random() - 0.5) * 0.3)),
        mood: Math.max(1, Math.min(10, vitals.mood + (Math.random() - 0.5) * 0.2)),
        sleep: Math.max(1, Math.min(10, vitals.sleep + (Math.random() - 0.5) * 0.1)),
        timestamp: new Date().toISOString()
      };

      setVitals(newVitals);
      setHistoricalData(prev => [...prev.slice(-19), newVitals]);

      // Send data to backend for AI analysis
      if (socket) {
        socket.emit('health-data', { vitals: newVitals, userId: 'user123' });
      }

      // Generate alerts based on thresholds
      if (newVitals.heartRate > 90) {
        const alert: HealthAlert = {
          id: Date.now().toString(),
          type: 'warning',
          title: 'Elevated Heart Rate',
          message: `Heart rate is ${newVitals.heartRate} BPM - consider rest`,
          timestamp: new Date().toISOString(),
          actionRequired: true,
          recommendations: ['Take deep breaths', 'Sit down and relax', 'Drink water']
        };
        setAlerts(prev => [alert, ...prev.slice(0, 9)]);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isMonitoring, vitals, socket]);

  const getVitalStatus = (vital: string, value: number) => {
    const ranges: Record<string, { normal: [number, number]; color: string }> = {
      heartRate: { normal: [60, 100], color: theme.palette.secondary.main },
      systolic: { normal: [90, 120], color: theme.palette.error.main },
      diastolic: { normal: [60, 80], color: theme.palette.error.main },
      temperature: { normal: [97.5, 99.5], color: theme.palette.warning.main },
      oxygenSaturation: { normal: [95, 100], color: theme.palette.info.main },
      respiratoryRate: { normal: [12, 20], color: theme.palette.success.main }
    };

    const range = ranges[vital];
    if (!range) return { status: 'normal', color: theme.palette.success.main };

    if (value >= range.normal[0] && value <= range.normal[1]) {
      return { status: 'normal', color: theme.palette.success.main };
    } else if (value < range.normal[0] * 0.8 || value > range.normal[1] * 1.2) {
      return { status: 'critical', color: theme.palette.error.main };
    } else {
      return { status: 'warning', color: theme.palette.warning.main };
    }
  };

  const chartData = {
    labels: historicalData.slice(-10).map((_, index) => `${index + 1}m`),
    datasets: [
      {
        label: 'Heart Rate',
        data: historicalData.slice(-10).map(d => d.heartRate),
        borderColor: theme.palette.secondary.main,
        backgroundColor: alpha(theme.palette.secondary.main, 0.1),
        tension: 0.4
      },
      {
        label: 'Stress Level',
        data: historicalData.slice(-10).map(d => d.stress * 10),
        borderColor: theme.palette.warning.main,
        backgroundColor: alpha(theme.palette.warning.main, 0.1),
        tension: 0.4
      }
    ]
  };

  const doshaData = {
    labels: ['Vata', 'Pitta', 'Kapha'],
    datasets: [{
      data: [30, 45, 25],
      backgroundColor: ['#3b82f6', '#ef4444', '#10b981'],
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  };

  const wellnessRadarData = {
    labels: ['Energy', 'Mood', 'Sleep', 'Stress', 'Digestion', 'Focus'],
    datasets: [{
      label: 'Current State',
      data: [vitals.energy, vitals.mood, vitals.sleep, 10 - vitals.stress, 8, 7],
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: '#3b82f6',
      pointBackgroundColor: '#3b82f6'
    }]
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
              🏥 Real-Time Health Monitoring
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              AI-Powered Ayurvedic Health Insights
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Tooltip title="Device Status">
              <Chip
                icon={deviceStatus.connected ? <Bluetooth /> : <Error />}
                label={deviceStatus.connected ? 'Connected' : 'Disconnected'}
                color={deviceStatus.connected ? 'success' : 'error'}
                variant="outlined"
              />
            </Tooltip>
            <Badge badgeContent={alerts.length} color="error">
              <IconButton onClick={() => setAlertsOpen(true)}>
                <Notifications />
              </IconButton>
            </Badge>
            <IconButton onClick={() => setSettingsOpen(true)}>
              <Settings />
            </IconButton>
            <Button
              variant={isMonitoring ? 'contained' : 'outlined'}
              color={isMonitoring ? 'error' : 'success'}
              startIcon={isMonitoring ? <Pause /> : <PlayArrow />}
              onClick={() => setIsMonitoring(!isMonitoring)}
            >
              {isMonitoring ? 'Pause' : 'Start'}
            </Button>
          </Stack>
        </Box>
      </motion.div>

      <Grid container spacing={3}>
        {/* Vital Signs Cards */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            {/* Heart Rate */}
            <Grid item xs={6} sm={3}>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #e91e63 0%, #ad1457 100%)',
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <MonitorHeart sx={{ mr: 1 }} />
                      <Typography variant="caption">Heart Rate</Typography>
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {vitals.heartRate}
                    </Typography>
                    <Typography variant="caption">BPM</Typography>
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 0, 
                      right: 0, 
                      width: 40, 
                      height: 40, 
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '0 0 0 40px'
                    }} />
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            {/* Blood Pressure */}
            <Grid item xs={6} sm={3}>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #f44336 0%, #c62828 100%)',
                  color: 'white'
                }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Speed sx={{ mr: 1 }} />
                      <Typography variant="caption">Blood Pressure</Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {vitals.bloodPressure.systolic}/{vitals.bloodPressure.diastolic}
                    </Typography>
                    <Typography variant="caption">mmHg</Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            {/* Temperature */}
            <Grid item xs={6} sm={3}>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                  color: 'white'
                }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Thermostat sx={{ mr: 1 }} />
                      <Typography variant="caption">Temperature</Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {vitals.temperature.toFixed(1)}
                    </Typography>
                    <Typography variant="caption">°F</Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            {/* Oxygen Saturation */}
            <Grid item xs={6} sm={3}>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #2196f3 0%, #1565c0 100%)',
                  color: 'white'
                }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocalHospital sx={{ mr: 1 }} />
                      <Typography variant="caption">SpO2</Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {vitals.oxygenSaturation}
                    </Typography>
                    <Typography variant="caption">%</Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>

          {/* Charts */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    📈 Vital Trends (Last 10 minutes)
                  </Typography>
                  <Box sx={{ height: 300 }}>
                    <Line 
                      data={chartData} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: 'top' as const }
                        },
                        scales: {
                          y: { beginAtZero: true }
                        }
                      }} 
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🧘 Dosha Balance
                  </Typography>
                  <Box sx={{ height: 200 }}>
                    <Doughnut 
                      data={doshaData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: 'bottom' as const }
                        }
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Wellness Dashboard */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🌟 Wellness Radar
              </Typography>
              <Box sx={{ height: 250 }}>
                <Radar 
                  data={wellnessRadarData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      r: {
                        beginAtZero: true,
                        max: 10
                      }
                    }
                  }}
                />
              </Box>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🤖 AI Health Insights
              </Typography>
              {aiInsights ? (
                <Box>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    <AlertTitle>Current Analysis</AlertTitle>
                    Heart rate: {aiInsights.analysis?.heartRate || 'Normal'}
                  </Alert>
                  <List dense>
                    {aiInsights.recommendations?.map((rec: string, index: number) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText primary={rec} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              ) : (
                <Typography color="text.secondary">
                  Analyzing your health data...
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alerts Dialog */}
      <Dialog open={alertsOpen} onClose={() => setAlertsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Notifications sx={{ mr: 1 }} />
            Health Alerts ({alerts.length})
          </Box>
        </DialogTitle>
        <DialogContent>
          {alerts.length === 0 ? (
            <Typography color="text.secondary">No alerts at this time</Typography>
          ) : (
            <List>
              {alerts.map((alert, index) => (
                <React.Fragment key={alert.id}>
                  <ListItem>
                    <ListItemIcon>
                      {alert.type === 'critical' && <Error color="error" />}
                      {alert.type === 'warning' && <Warning color="warning" />}
                      {alert.type === 'info' && <Info color="info" />}
                      {alert.type === 'success' && <CheckCircle color="success" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={alert.title}
                      secondary={
                        <Box>
                          <Typography variant="body2">{alert.message}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(alert.timestamp).toLocaleString()}
                          </Typography>
                          {alert.recommendations && (
                            <Box sx={{ mt: 1 }}>
                              {alert.recommendations.map((rec, i) => (
                                <Chip key={i} label={rec} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                              ))}
                            </Box>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < alerts.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAlerts([])} color="error">
            Clear All
          </Button>
          <Button onClick={() => setAlertsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Health Monitoring Settings</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormControlLabel
              control={<Switch checked={isMonitoring} onChange={(e) => setIsMonitoring(e.target.checked)} />}
              label="Enable Real-time Monitoring"
            />
            <Typography gutterBottom sx={{ mt: 2 }}>Alert Thresholds</Typography>
            <Box sx={{ px: 2 }}>
              <Typography variant="body2">Heart Rate (BPM)</Typography>
              <Slider
                defaultValue={[60, 100]}
                valueLabelDisplay="auto"
                min={40}
                max={120}
                sx={{ mb: 2 }}
              />
              <Typography variant="body2">Stress Level (1-10)</Typography>
              <Slider
                defaultValue={7}
                valueLabelDisplay="auto"
                min={1}
                max={10}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Cancel</Button>
          <Button onClick={() => setSettingsOpen(false)} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RealTimeHealthMonitoring;
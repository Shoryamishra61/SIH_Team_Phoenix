import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  ButtonGroup,
  Paper,
  Divider,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  LinearProgress,
  Tooltip,
  IconButton,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  People as PeopleIcon,
  Restaurant as RestaurantIcon,
  Psychology as PsychologyIcon,
  Timeline as TimelineIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  Insights as InsightsIcon
} from '@mui/icons-material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  RadialLinearScale,
  ArcElement,
  BarElement,
  Filler
} from 'chart.js';
import {
  Line,
  Radar,
  Doughnut,
  Bar
} from 'react-chartjs-2';
import { usePatient } from '../../contexts/PatientContext';
import { useNotification } from '../../contexts/NotificationContext';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

interface DoshaAnalytics {
  vata: number;
  pitta: number;
  kapha: number;
  balance: number;
  trend: 'improving' | 'stable' | 'declining';
}

interface PatientProgress {
  patientId: string;
  patientName: string;
  doshaImprovement: number;
  complianceRate: number;
  weightChange: number;
  energyLevel: number;
  lastAssessment: string;
}

interface ClinicMetrics {
  totalPatients: number;
  activePatients: number;
  completedConsultations: number;
  dietPlansCreated: number;
  averageCompliance: number;
  patientSatisfaction: number;
}

const AnalyticsDashboard: React.FC = () => {
  const { patients, getPatientStats } = usePatient();
  const { showSuccess, showInfo } = useNotification();
  
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedDosha, setSelectedDosha] = useState<'all' | 'vata' | 'pitta' | 'kapha'>('all');
  const [viewMode, setViewMode] = useState<'overview' | 'detailed'>('overview');
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);
  const [loading, setLoading] = useState(false);

  // Mock analytics data
  const [clinicMetrics] = useState<ClinicMetrics>({
    totalPatients: 247,
    activePatients: 189,
    completedConsultations: 1456,
    dietPlansCreated: 312,
    averageCompliance: 78.5,
    patientSatisfaction: 4.6
  });

  const [doshaAnalytics] = useState<DoshaAnalytics>({
    vata: 35.2,
    pitta: 42.8,
    kapha: 22.0,
    balance: 73.5,
    trend: 'improving'
  });

  const [patientProgress] = useState<PatientProgress[]>([
    {
      patientId: '1',
      patientName: 'Priya Sharma',
      doshaImprovement: 23.5,
      complianceRate: 89.2,
      weightChange: -3.2,
      energyLevel: 8.5,
      lastAssessment: '2024-02-15'
    },
    {
      patientId: '2',
      patientName: 'Arjun Reddy',
      doshaImprovement: 18.7,
      complianceRate: 76.4,
      weightChange: -1.8,
      energyLevel: 7.2,
      lastAssessment: '2024-02-14'
    },
    {
      patientId: '3',
      patientName: 'Kavya Nair',
      doshaImprovement: 31.2,
      complianceRate: 94.1,
      weightChange: -4.5,
      energyLevel: 9.1,
      lastAssessment: '2024-02-13'
    }
  ]);

  // Chart configurations
  const doshaRadarData = {
    labels: ['Vata Balance', 'Pitta Balance', 'Kapha Balance', 'Overall Harmony', 'Energy Flow', 'Digestive Fire'],
    datasets: [
      {
        label: 'Current State',
        data: [75, 82, 68, 73, 79, 85],
        backgroundColor: 'rgba(76, 175, 80, 0.2)',
        borderColor: '#4CAF50',
        borderWidth: 2,
        pointBackgroundColor: '#4CAF50',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#4CAF50'
      },
      {
        label: 'Target State',
        data: [85, 90, 80, 85, 88, 92],
        backgroundColor: 'rgba(33, 150, 243, 0.2)',
        borderColor: '#2196F3',
        borderWidth: 2,
        borderDash: [5, 5],
        pointBackgroundColor: '#2196F3',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#2196F3'
      }
    ]
  };

  const doshaRadarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      title: {
        display: true,
        text: 'Dosha Balance Analysis',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      r: {
        angleLines: {
          display: true,
          color: 'rgba(0, 0, 0, 0.1)'
        },
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: {
          stepSize: 20,
          color: '#666'
        },
        pointLabels: {
          font: {
            size: 12
          },
          color: '#333'
        }
      }
    }
  };

  const progressLineData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
    datasets: [
      {
        label: 'Dosha Balance Score',
        data: [65, 68, 72, 75, 78, 76, 79, 82],
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Compliance Rate',
        data: [70, 75, 78, 82, 85, 83, 87, 89],
        borderColor: '#2196F3',
        backgroundColor: 'rgba(33, 150, 243, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Energy Level',
        data: [60, 65, 70, 73, 76, 78, 80, 85],
        borderColor: '#FF9800',
        backgroundColor: 'rgba(255, 152, 0, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const progressLineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      title: {
        display: true,
        text: 'Patient Progress Trends',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function(value: any) {
            return value + '%';
          }
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index' as const
    }
  };

  const doshaDistributionData = {
    labels: ['Vata Dominant', 'Pitta Dominant', 'Kapha Dominant', 'Balanced'],
    datasets: [
      {
        data: [35.2, 42.8, 22.0, 15.5],
        backgroundColor: [
          '#E3F2FD', // Light blue for Vata
          '#FFF3E0', // Light orange for Pitta
          '#E8F5E8', // Light green for Kapha
          '#F3E5F5'  // Light purple for Balanced
        ],
        borderColor: [
          '#2196F3', // Blue for Vata
          '#FF9800', // Orange for Pitta
          '#4CAF50', // Green for Kapha
          '#9C27B0'  // Purple for Balanced
        ],
        borderWidth: 2
      }
    ]
  };

  const doshaDistributionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          usePointStyle: true,
          padding: 15
        }
      },
      title: {
        display: true,
        text: 'Patient Dosha Distribution',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    }
  };

  const complianceBarData = {
    labels: ['Diet Plan', 'Exercise', 'Meditation', 'Sleep Schedule', 'Herbal Supplements'],
    datasets: [
      {
        label: 'Compliance Rate (%)',
        data: [89.2, 76.4, 82.1, 71.8, 94.3],
        backgroundColor: [
          '#4CAF50',
          '#2196F3',
          '#FF9800',
          '#9C27B0',
          '#00BCD4'
        ],
        borderRadius: 8,
        borderSkipped: false
      }
    ]
  };

  const complianceBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Treatment Compliance by Category',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function(value: any) {
            return value + '%';
          }
        }
      }
    }
  };

  const handleRefreshData = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
    showSuccess('Analytics data refreshed successfully');
  };

  const handleExportReport = () => {
    showInfo('Generating comprehensive analytics report...', 'Export Started');
    // Simulate report generation
    setTimeout(() => {
      showSuccess('Analytics report exported successfully', 'Export Complete');
    }, 2000);
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'patients':
        return <PeopleIcon />;
      case 'consultations':
        return <PsychologyIcon />;
      case 'diet':
        return <RestaurantIcon />;
      case 'trends':
        return <TimelineIcon />;
      default:
        return <InsightsIcon />;
    }
  };

  const formatNumber = (num: number, decimals: number = 1): string => {
    return num.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a237e', mb: 1 }}>
            Analytics Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Comprehensive insights into patient progress and clinic performance
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControlLabel
            control={
              <Switch
                checked={realTimeUpdates}
                onChange={(e) => setRealTimeUpdates(e.target.checked)}
                color="primary"
              />
            }
            label="Real-time Updates"
          />
          
          <ButtonGroup variant="outlined" size="small">
            <Button
              startIcon={<RefreshIcon />}
              onClick={handleRefreshData}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              startIcon={<DownloadIcon />}
              onClick={handleExportReport}
            >
              Export
            </Button>
          </ButtonGroup>
        </Box>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3, backgroundColor: '#f8f9fa' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(e.target.value as any)}
            >
              <MenuItem value="7d">Last 7 Days</MenuItem>
              <MenuItem value="30d">Last 30 Days</MenuItem>
              <MenuItem value="90d">Last 90 Days</MenuItem>
              <MenuItem value="1y">Last Year</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Dosha Focus</InputLabel>
            <Select
              value={selectedDosha}
              label="Dosha Focus"
              onChange={(e) => setSelectedDosha(e.target.value as any)}
            >
              <MenuItem value="all">All Doshas</MenuItem>
              <MenuItem value="vata">Vata</MenuItem>
              <MenuItem value="pitta">Pitta</MenuItem>
              <MenuItem value="kapha">Kapha</MenuItem>
            </Select>
          </FormControl>
          
          <ButtonGroup size="small">
            <Button
              variant={viewMode === 'overview' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('overview')}
            >
              Overview
            </Button>
            <Button
              variant={viewMode === 'detailed' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('detailed')}
            >
              Detailed
            </Button>
          </ButtonGroup>
        </Box>
      </Paper>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {clinicMetrics.totalPatients}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Total Patients
                  </Typography>
                </Box>
                {getMetricIcon('patients')}
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption">
                  +12% from last month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {formatNumber(clinicMetrics.averageCompliance)}%
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Avg. Compliance
                  </Typography>
                </Box>
                {getMetricIcon('trends')}
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption">
                  +5.2% improvement
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {clinicMetrics.dietPlansCreated}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Diet Plans Created
                  </Typography>
                </Box>
                {getMetricIcon('diet')}
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption">
                  +18 this week
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {formatNumber(clinicMetrics.patientSatisfaction, 1)}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Satisfaction Score
                  </Typography>
                </Box>
                {getMetricIcon('consultations')}
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption">
                  Excellent rating
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Dosha Balance Radar Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent sx={{ height: '100%' }}>
              <Box sx={{ height: '100%', position: 'relative' }}>
                <Radar data={doshaRadarData} options={doshaRadarOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Patient Progress Line Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent sx={{ height: '100%' }}>
              <Box sx={{ height: '100%', position: 'relative' }}>
                <Line data={progressLineData} options={progressLineOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Dosha Distribution Pie Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent sx={{ height: '100%' }}>
              <Box sx={{ height: '100%', position: 'relative' }}>
                <Doughnut data={doshaDistributionData} options={doshaDistributionOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Compliance Bar Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent sx={{ height: '100%' }}>
              <Box sx={{ height: '100%', position: 'relative' }}>
                <Bar data={complianceBarData} options={complianceBarOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Patient Progress List */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            Top Performing Patients
          </Typography>
          <List>
            {patientProgress.map((patient, index) => (
              <React.Fragment key={patient.patientId}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#4CAF50' }}>
                      {patient.patientName.charAt(0)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {patient.patientName}
                        </Typography>
                        <Chip
                          label={`${formatNumber(patient.doshaImprovement)}% improvement`}
                          size="small"
                          color="success"
                          variant="outlined"
                        />
                      </Box>
                    }
                    secondary={
                      <Box sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Compliance: {formatNumber(patient.complianceRate)}%
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Energy: {formatNumber(patient.energyLevel)}/10
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Weight: {patient.weightChange > 0 ? '+' : ''}{formatNumber(patient.weightChange)} kg
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={patient.complianceRate}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#f0f0f0',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 3,
                              backgroundColor: patient.complianceRate > 80 ? '#4CAF50' : patient.complianceRate > 60 ? '#FF9800' : '#f44336'
                            }
                          }}
                        />
                      </Box>
                    }
                  />
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" color="text.secondary">
                      Last Assessment
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {new Date(patient.lastAssessment).toLocaleDateString('en-IN')}
                    </Typography>
                  </Box>
                </ListItem>
                {index < patientProgress.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AnalyticsDashboard;
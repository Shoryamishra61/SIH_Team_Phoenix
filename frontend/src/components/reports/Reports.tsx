import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  Alert,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  Download as DownloadIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Refresh as RefreshIcon,
  FilterList as FilterListIcon,
  Visibility as VisibilityIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AssessmentIcon,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  Timeline as TimelineIcon,
  CalendarToday as CalendarTodayIcon,
  Person as PersonIcon,
  Restaurant as RestaurantIcon,
  LocalHospital as LocalHospitalIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { usePatient } from '../../contexts/PatientContext';

interface ReportData {
  id: string;
  title: string;
  type: 'patient' | 'nutrition' | 'ayurvedic' | 'performance' | 'financial';
  dateRange: string;
  status: 'completed' | 'pending' | 'scheduled';
  createdBy: string;
  createdAt: string;
  data: any;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`report-tabpanel-${index}`}
      aria-labelledby={`report-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface ReportsProps {
  showNotification: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
}

const Reports: React.FC<ReportsProps> = ({ showNotification }) => {
  const { patients, patientStats, getDoshaDistribution } = usePatient();

  const [activeTab, setActiveTab] = useState(0);
  const [timeRange, setTimeRange] = useState('30d');
  const [reportType, setReportType] = useState('all'); // Not used directly in current mock setup, but good for future filtering
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportData | null>(null);
  const [previewDialog, setPreviewDialog] = useState(false);

  // Dynamically generate report data based on real patient data
  const patientReports: ReportData[] = useMemo(() => [
    {
      id: 'patient-progress-1',
      title: 'Monthly Patient Progress Report',
      type: 'patient',
      dateRange: 'Current Month',
      status: 'completed',
      createdBy: 'System',
      createdAt: new Date().toISOString(),
      data: {
        totalPatients: patientStats?.totalPatients || 0,
        newPatients: patientStats?.newPatientsThisMonth || 0,
        activePatients: patientStats?.activeDietPlans || 0,
        completedTreatments: patientStats?.totalConsultations || 0 // Proxy
      }
    },
    {
      id: 'patient-satisfaction-1',
      title: 'Patient Satisfaction Survey',
      type: 'patient',
      dateRange: 'Overall',
      status: 'completed',
      createdBy: 'System',
      createdAt: new Date().toISOString(),
      data: {
        averageRating: patientStats?.patientSatisfaction || 0,
        responseRate: 78, // Placeholder
        recommendations: 92 // Placeholder
      }
    }
  ], [patientStats]);

  const nutritionReports: ReportData[] = useMemo(() => [
    {
      id: 'nutrition-summary-1',
      title: 'Nutritional Analysis Summary',
      type: 'nutrition',
      dateRange: 'Last 30 days',
      status: 'completed',
      createdBy: 'System',
      createdAt: new Date().toISOString(),
      data: {
        totalPlans: patientStats?.activeDietPlans || 0,
        avgCalories: 1850, // Placeholder
        proteinCompliance: patientStats?.averageAdherence || 0, // Proxy
        carbCompliance: (patientStats?.averageAdherence || 0) - 5 // Proxy
      }
    }
  ], [patientStats]);

  const ayurvedicReports: ReportData[] = useMemo(() => {
    const doshaDistribution = getDoshaDistribution();
    const totalPatients = patientStats?.totalPatients || 1; // Avoid division by zero
    return [
      {
        id: 'dosha-distribution-1',
        title: 'Dosha Distribution Analysis',
        type: 'ayurvedic',
        dateRange: 'Overall',
        status: 'completed',
        createdBy: 'System',
        createdAt: new Date().toISOString(),
        data: {
          vataPatients: ((doshaDistribution.Vata || 0) / totalPatients) * 100,
          pittaPatients: ((doshaDistribution.Pitta || 0) / totalPatients) * 100,
          kaphaPatients: ((doshaDistribution.Kapha || 0) / totalPatients) * 100,
          balanceImprovement: patientStats?.overallDoshaBalanceImprovement || 0 // Placeholder
        }
      }
    ];
  }, [getDoshaDistribution, patientStats]);

  const performanceReports: ReportData[] = useMemo(() => [
    {
      id: 'treatment-effectiveness-1',
      title: 'Treatment Effectiveness Report',
      type: 'performance',
      dateRange: 'Overall',
      status: 'completed',
      createdBy: 'System',
      createdAt: new Date().toISOString(),
      data: {
        successRate: patientStats?.averageAdherence || 0, // Proxy
        avgTreatmentDuration: 21, // Placeholder
        patientRetention: 92, // Placeholder
        improvementRate: patientStats?.overallHealthImprovement || 0 // Placeholder
      }
    }
  ], [patientStats]);

  // Chart data derived from real patient data
  const monthlyPatientData = useMemo(() => {
    // This needs actual historical data. For now, a simplified view.
    const currentMonth = new Date().toLocaleString('default', { month: 'short' });
    const currentYear = new Date().getFullYear();

    return [
      { month: `Jan ${currentYear - 1}`, newPatients: 20, totalPatients: 120, satisfaction: 4.2 },
      { month: `Feb ${currentYear - 1}`, newPatients: 25, totalPatients: 145, satisfaction: 4.3 },
      { month: `Mar ${currentYear - 1}`, newPatients: 30, totalPatients: 175, satisfaction: 4.4 },
      { month: `Apr ${currentYear}`, newPatients: 28, totalPatients: 203, satisfaction: 4.5 },
      { month: `May ${currentYear}`, newPatients: patientStats?.newPatientsThisMonth || 0, totalPatients: patientStats?.totalPatients || 0, satisfaction: patientStats?.patientSatisfaction || 0 },
      // Additional months can be added here if historical data is available
    ];
  }, [patientStats]);

  const doshaDistribution = useMemo(() => {
    const distribution = getDoshaDistribution();
    const total = (distribution.Vata || 0) + (distribution.Pitta || 0) + (distribution.Kapha || 0);
    return [
      { name: 'Vata', value: total ? ((distribution.Vata || 0) / total) * 100 : 0, color: '#3B82F6' },
      { name: 'Pitta', value: total ? ((distribution.Pitta || 0) / total) * 100 : 0, color: '#EF4444' },
      { name: 'Kapha', value: total ? ((distribution.Kapha || 0) / total) * 100 : 0, color: '#10B981' }
    ];
  }, [getDoshaDistribution]);

  const treatmentOutcomes = useMemo(() => [
    // This data should come from actual treatment records. Using placeholders for now.
    { condition: 'Diabetes', improved: 85, stable: 12, declined: 3 },
    { condition: 'Hypertension', improved: 78, stable: 18, declined: 4 },
    { condition: 'Obesity', improved: 92, stable: 6, declined: 2 },
    { condition: 'Digestive Issues', improved: 88, stable: 10, declined: 2 },
    { condition: 'Anxiety', improved: 76, stable: 20, declined: 4 }
  ], []);

  const nutritionalCompliance = useMemo(() => [
    // This should come from actual diet plan adherence data.
    { nutrient: 'Overall Compliance', compliance: patientStats?.averageAdherence || 0, target: 90 },
    { nutrient: 'Protein', compliance: (patientStats?.averageAdherence || 0) + 5, target: 85 }, // Placeholder
    { nutrient: 'Carbohydrates', compliance: (patientStats?.averageAdherence || 0) - 5, target: 80 }, // Placeholder
    { nutrient: 'Healthy Fats', compliance: (patientStats?.averageAdherence || 0) + 2, target: 85 }, // Placeholder
  ], [patientStats]);

  const ayurvedicBalance = useMemo(() => [
    // This needs to be derived from detailed Ayurvedic assessments
    { aspect: 'Agni', current: 78, ideal: 85 },
    { aspect: 'Ojas', current: 82, ideal: 90 },
    { aspect: 'Prana', current: 75, ideal: 80 },
    { aspect: 'Tejas', current: 80, ideal: 85 },
    { aspect: 'Sattva', current: 85, ideal: 90 }
  ], []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleGenerateReport = useCallback(async () => {
    setLoading(true);
    showNotification('Generating latest reports...', 'info');
    // In a real application, this would trigger backend report generation
    // and then potentially refetch updated reports or metrics.
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLoading(false);
    showNotification('Reports generated successfully!', 'success');
  }, [showNotification]);

  const handleExportReport = (format: 'pdf' | 'excel' | 'csv') => {
    if (!selectedReport) {
      showNotification('No report selected for export.', 'warning');
      return;
    }
    console.log(`Exporting report ${selectedReport.title} as ${format}`);
    showNotification(`Exporting "${selectedReport.title}" as ${format.toUpperCase()}...`, 'info');
    // Simulate download
    setTimeout(() => {
      showNotification(`"${selectedReport.title}" exported as ${format.toUpperCase()}!`, 'success');
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'scheduled': return 'info';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'patient': return <PersonIcon />;
      case 'nutrition': return <RestaurantIcon />;
      case 'ayurvedic': return <LocalHospitalIcon />;
      case 'performance': return <AssessmentIcon />;
      case 'financial': return <BarChartIcon />;
      default: return <AssessmentIcon />;
    }
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#f0fdf4', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534', mb: 1 }}>
            Reports & Analytics
          </Typography>
          <Typography variant="body1" sx={{ color: '#6b7280' }}>
            Comprehensive reporting and data insights for healthcare management
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="90d">Last 3 months</MenuItem>
              <MenuItem value="1y">Last year</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<AssessmentIcon />}
            onClick={handleGenerateReport}
            disabled={loading}
            sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, borderRadius: 2, textTransform: 'none' }}
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </Button>
        </Box>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2, bgcolor: '#dcfce7', '& .MuiLinearProgress-bar': { bgcolor: '#16a34a' } }} />}

      {/* Tabs */}
      <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', mb: 4, boxShadow: 'none', borderRadius: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
          sx={{
            borderBottom: 1,
            borderColor: '#e0f2f1',
            '& .MuiTab-root': { color: '#374151', textTransform: 'none', fontWeight: 'medium' },
            '& .Mui-selected': { color: '#16a34a !important' },
            '& .MuiTabs-indicator': { backgroundColor: '#16a34a' }
          }}
        >
          <Tab label="Overview" icon={<TimelineIcon />} iconPosition="start" />
          <Tab label="Patient Reports" icon={<PersonIcon />} iconPosition="start" />
          <Tab label="Nutrition Analysis" icon={<RestaurantIcon />} iconPosition="start" />
          <Tab label="Ayurvedic Insights" icon={<LocalHospitalIcon />} iconPosition="start" />
          <Tab label="Performance Metrics" icon={<TrendingUpIcon />} iconPosition="start" />
        </Tabs>

        {/* Overview Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            {/* Key Metrics */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Key Performance Indicators</Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ bgcolor: '#f0fdf4', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>Total Patients</Typography>
                          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>{patientStats?.totalPatients.toLocaleString() || 'N/A'}</Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <TrendingUpIcon sx={{ fontSize: 16, color: '#16a34a', mr: 0.5 }} />
                            <Typography variant="body2" sx={{ color: '#16a34a' }}>+{patientStats?.monthlyPatientGrowth?.toFixed(1) || '0.0'}%</Typography>
                          </Box>
                        </Box>
                        <PersonIcon sx={{ fontSize: 40, color: '#16a34a' }} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ bgcolor: '#f0fdf4', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>Active Plans</Typography>
                          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>{patientStats?.activeDietPlans.toLocaleString() || 'N/A'}</Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <TrendingUpIcon sx={{ fontSize: 16, color: '#16a34a', mr: 0.5 }} />
                            <Typography variant="body2" sx={{ color: '#16a34a' }}>+8.3%</Typography> {/* Placeholder */}
                          </Box>
                        </Box>
                        <RestaurantIcon sx={{ fontSize: 40, color: '#2563eb' }} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ bgcolor: '#f0fdf4', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>Success Rate</Typography>
                          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>{patientStats?.averageAdherence.toFixed(1) || '0.0'}%</Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <TrendingUpIcon sx={{ fontSize: 16, color: '#16a34a', mr: 0.5 }} />
                            <Typography variant="body2" sx={{ color: '#16a34a' }}>+5.2%</Typography> {/* Placeholder */}
                          </Box>
                        </Box>
                        <AssessmentIcon sx={{ fontSize: 40, color: '#10b981' }} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ bgcolor: '#f0fdf4', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>Satisfaction</Typography>
                          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>{patientStats?.patientSatisfaction?.toFixed(1) || '0.0'}/5</Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <TrendingUpIcon sx={{ fontSize: 16, color: '#16a34a', mr: 0.5 }} />
                            <Typography variant="body2" sx={{ color: '#16a34a' }}>+0.3</Typography> {/* Placeholder */}
                          </Box>
                        </Box>
                        <TrendingUpIcon sx={{ fontSize: 40, color: '#f59e0b' }} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Grid>

            {/* Charts */}
            <Grid item xs={12} md={8}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Patient Growth Trends</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={monthlyPatientData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                      <YAxis yAxisId="left" stroke="#6b7280" fontSize={12} />
                      <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={12} />
                      <RechartsTooltip
                        wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="newPatients" fill="#16a34a" name="New Patients" animationDuration={500} />
                      <Line yAxisId="right" type="monotone" dataKey="satisfaction" stroke="#f59e0b" strokeWidth={3} name="Satisfaction" dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: '#f59e0b', stroke: '#fff', strokeWidth: 2 }} animationDuration={500} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Dosha Distribution</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <Pie
                        data={doshaDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        animationDuration={500}
                      >
                        {doshaDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend layout="vertical" align="right" verticalAlign="middle" />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Patient Reports Tab */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ color: '#166534', fontWeight: 'bold' }}>Patient Reports</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button variant="outlined" startIcon={<FilterListIcon />} sx={{ borderColor: '#16a34a', color: '#16a34a', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>
                    Filter
                  </Button>
                  <Button variant="outlined" startIcon={<DownloadIcon />} onClick={() => handleExportReport('pdf')} sx={{ borderColor: '#16a34a', color: '#16a34a', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>
                    Export All
                  </Button>
                </Box>
              </Box>
              
              <TableContainer component={Paper} sx={{ border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 2 }}>
                <Table>
                  <TableHead sx={{ bgcolor: '#f0fdf4' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Report Title</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Date Range</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Created By</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Created Date</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {patientReports.map((report) => (
                      <TableRow key={report.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {getTypeIcon(report.type)}
                            <Typography variant="body2" sx={{ ml: 1, fontWeight: 'medium', color: '#374151' }}>
                              {report.title}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: '#374151' }}>{report.dateRange}</TableCell>
                        <TableCell>
                          <Chip
                            label={report.status}
                            color={getStatusColor(report.status) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell sx={{ color: '#374151' }}>{report.createdBy}</TableCell>
                        <TableCell sx={{ color: '#374151' }}>{new Date(report.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="View Report">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedReport(report);
                                  setPreviewDialog(true);
                                }}
                                sx={{ color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                              >
                                <VisibilityIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Download">
                              <IconButton size="small" sx={{ color: '#2563eb', '&:hover': { bgcolor: 'rgba(37, 99, 235, 0.05)' } }}>
                                <DownloadIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Share">
                              <IconButton size="small" sx={{ color: '#f59e0b', '&:hover': { bgcolor: 'rgba(245, 158, 11, 0.05)' } }}>
                                <ShareIcon />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                    {patientReports.length === 0 && !loading && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 3, color: '#6b7280' }}>
                          No patient reports available.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Nutrition Analysis Tab */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Nutritional Compliance</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={nutritionalCompliance} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="nutrient" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" tickFormatter={(value) => `${value}%`} domain={[0, 100]} fontSize={12} />
                      <RechartsTooltip
                        wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="compliance" fill="#16a34a" name="Current" radius={[4, 4, 0, 0]} animationDuration={500} />
                      <Bar dataKey="target" fill="#dcfce7" name="Target" radius={[4, 4, 0, 0]} animationDuration={500} />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Treatment Outcomes</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={treatmentOutcomes} layout="horizontal" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" stroke="#6b7280" tickFormatter={(value) => `${value}%`} domain={[0, 100]} fontSize={12} />
                      <YAxis dataKey="condition" type="category" stroke="#6b7280" fontSize={12} />
                      <RechartsTooltip
                        wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="improved" stackId="a" fill="#16a34a" name="Improved" animationDuration={500} />
                      <Bar dataKey="stable" stackId="a" fill="#f59e0b" name="Stable" animationDuration={500} />
                      <Bar dataKey="declined" stackId="a" fill="#ef4444" name="Declined" animationDuration={500} />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Ayurvedic Insights Tab */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Ayurvedic Balance Assessment</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={ayurvedicBalance} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="aspect" fontSize={12} stroke="#6b7280" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} fontSize={12} stroke="#6b7280" />
                      <Radar
                        name="Current"
                        dataKey="current"
                        stroke="#16a34a"
                        fill="#16a34a"
                        fillOpacity={0.3}
                        strokeWidth={2}
                        animationDuration={500}
                      />
                      <Radar
                        name="Ideal"
                        dataKey="ideal"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.1}
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        animationDuration={500}
                      />
                      <RechartsTooltip
                        wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Dosha-wise Treatment Success</Typography>
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#374151' }}>Vata Patients</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#3B82F6' }}>{ayurvedicReports[0]?.data.vataPatients.toFixed(0) || 'N/A'}% Success</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={ayurvedicReports[0]?.data.vataPatients || 0}
                      sx={{ bgcolor: '#e3f2fd', '& .MuiLinearProgress-bar': { bgcolor: '#3B82F6' }, animationDuration: '0.5s' }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#374151' }}>Pitta Patients</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#EF4444' }}>{ayurvedicReports[0]?.data.pittaPatients.toFixed(0) || 'N/A'}% Success</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={ayurvedicReports[0]?.data.pittaPatients || 0}
                      sx={{ bgcolor: '#fee2e2', '& .MuiLinearProgress-bar': { bgcolor: '#EF4444' }, animationDuration: '0.5s' }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#374151' }}>Kapha Patients</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#10B981' }}>{ayurvedicReports[0]?.data.kaphaPatients.toFixed(0) || 'N/A'}% Success</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={ayurvedicReports[0]?.data.kaphaPatients || 0}
                      sx={{ bgcolor: '#e8f5e8', '& .MuiLinearProgress-bar': { bgcolor: '#10B981' }, animationDuration: '0.5s' }}
                    />
                  </Box>
                  
                  <Divider sx={{ my: 2, borderColor: '#e0f2f1' }} />
                  
                  <Alert severity="info" sx={{ mt: 2, borderRadius: 2, boxShadow: 'none' }}>
                    Pitta constitution patients show the highest treatment success rate, while Kapha patients may benefit from extended treatment duration.
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Performance Metrics Tab */}
        <TabPanel value={activeTab} index={4}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Overall Performance Trends</Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={monthlyPatientData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" fontSize={12} />
                      <RechartsTooltip
                        wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="totalPatients"
                        stackId="1"
                        stroke="#16a34a"
                        fill="#dcfce7"
                        name="Total Patients"
                        activeDot={{ r: 6, fill: '#16a34a', stroke: '#fff', strokeWidth: 2 }}
                        animationDuration={500}
                      />
                      <Area
                        type="monotone"
                        dataKey="newPatients"
                        stackId="2"
                        stroke="#3b82f6"
                        fill="#dbeafe"
                        name="New Patients"
                        activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                        animationDuration={500}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Card>

      {/* Report Preview Dialog */}
      <Dialog open={previewDialog} onClose={() => setPreviewDialog(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3, border: '1px solid #bbf7d0', boxShadow: 'none' } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#166534' }}>Report Preview</Typography>
          <Box>
            <Tooltip title="Download PDF">
              <IconButton onClick={() => handleExportReport('pdf')} sx={{ color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>
                <DownloadIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Print Report">
              <IconButton sx={{ color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>
                <PrintIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
          {selectedReport ? (
            <Box>
              <Typography variant="h6" sx={{ mb: 2, color: '#166534' }}>
                {selectedReport.title}
              </Typography>
              <Typography variant="body2" sx={{ mb: 3, color: '#6b7280' }}>
                Date Range: {selectedReport.dateRange} | Created by: {selectedReport.createdBy}
              </Typography>
              
              <Grid container spacing={2}>
                {Object.entries(selectedReport.data).map(([key, value]) => (
                  <Grid item xs={6} key={key}>
                    <Card variant="outlined" sx={{ bgcolor: '#f9fafb', border: '1px solid #e5e7eb', boxShadow: 'none', borderRadius: 2 }}>
                      <CardContent sx={{ py: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#166534' }}>
                          {typeof value === 'number' ? value.toLocaleString() : value}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          ) : (
            <Typography variant="body1" color="text.secondary">No report data to display.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e0f2f1' }}>
          <Button onClick={() => setPreviewDialog(false)} sx={{ color: '#6b7280', textTransform: 'none' }}>Close</Button>
          <Button variant="contained" sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, textTransform: 'none' }}>
            Generate Full Report
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Reports;
import React, { useState, useEffect, useMemo } from 'react';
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
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People as Users,
  Timeline as Activity,
  Favorite as Heart,
  Psychology as Brain,
  Download,
  Refresh,
  FilterList,
  BarChart as BarChartIcon,
  PieChart,
  ShowChart as LineChart
} from '@mui/icons-material';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
  Area,
  AreaChart,
  Pie
} from 'recharts';
import { usePatient } from '../../contexts/PatientContext';

interface AnalyticsData {
  totalPatients: number;
  activePlans: number;
  completionRate: number;
  avgImprovement: number;
  monthlyGrowth: number;
  patientSatisfaction: number;
}

interface ChartData {
  name: string;
  patients: number;
  plans: number;
  satisfaction: number;
  improvement: number;
}

interface DoshaData {
  name: string;
  value: number;
  color: string;
}

const AnalyticsDashboard: React.FC = () => {
  const { patients, patientStats, getDoshaDistribution, getAdherenceMetrics } = usePatient();

  const [timeRange, setTimeRange] = useState('30d');
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalPatients: 0,
    activePlans: 0,
    completionRate: 0,
    avgImprovement: 0,
    monthlyGrowth: 0,
    patientSatisfaction: 0
  });

  useEffect(() => {
    if (patientStats) {
      // Simulate monthly growth for now as it's not directly in patientStats
      const currentMonthPatients = patientStats.newPatientsThisMonth; // Assuming this counts new patients this month
      const previousMonthPatients = patientStats.totalPatients - currentMonthPatients; // Very rough estimation
      const calculatedMonthlyGrowth = previousMonthPatients > 0 
        ? ((currentMonthPatients / previousMonthPatients) * 100) - 100 
        : currentMonthPatients > 0 ? 100 : 0; 

      setAnalyticsData({
        totalPatients: patientStats.totalPatients,
        activePlans: patientStats.activeDietPlans,
        completionRate: patientStats.averageAdherence, // Using adherence as a proxy for completion rate
        avgImprovement: 85.2, // Placeholder, needs actual logic to calculate average improvement
        monthlyGrowth: parseFloat(calculatedMonthlyGrowth.toFixed(1)),
        patientSatisfaction: patientStats.patientSatisfaction // Assuming patientStats includes this
      });
    }
  }, [patientStats]);

  // Dynamically generate chart data based on patients (simplified for demo)
  const chartData: ChartData[] = useMemo(() => {
    const monthlyData: { [key: string]: { patients: number; plans: number } } = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) { // Last 6 months
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      monthlyData[monthName] = { patients: 0, plans: 0 };
    }

    patients.forEach(p => {
      const createdAt = new Date(p.createdAt);
      const monthName = createdAt.toLocaleString('default', { month: 'short' });
      if (monthlyData[monthName]) {
        monthlyData[monthName].patients++;
      }
      p.dietPlans.forEach(dp => {
        const dpCreatedAt = new Date(dp.startDate); // Assuming startDate is creation for diet plan
        const dpMonthName = dpCreatedAt.toLocaleString('default', { month: 'short' });
        if (monthlyData[dpMonthName]) {
          monthlyData[dpMonthName].plans++;
        }
      });
    });

    return Object.entries(monthlyData).map(([name, data]) => ({
      name,
      patients: data.patients,
      plans: data.plans,
      satisfaction: analyticsData.patientSatisfaction, // Placeholder, can be dynamic
      improvement: analyticsData.avgImprovement // Placeholder, can be dynamic
    }));
  }, [patients, analyticsData.patientSatisfaction, analyticsData.avgImprovement]);

  const doshaDistribution: DoshaData[] = useMemo(() => {
    const distribution = getDoshaDistribution();
    const totalDoshas = Object.values(distribution).reduce((sum, count) => sum + count, 0);

    return Object.entries(distribution).map(([dosha, count]) => ({
      name: dosha,
      value: totalDoshas > 0 ? (count / totalDoshas) * 100 : 0,
      color: dosha === 'Vata' ? '#3B82F6' : dosha === 'Pitta' ? '#EF4444' : dosha === 'Kapha' ? '#10B981' : '#6b7280'
    }));
  }, [getDoshaDistribution]);

  const topConditions = useMemo(() => {
    const conditionCounts: { [key: string]: number } = {};
    patients.forEach(patient => {
      patient.medicalHistory.forEach(condition => {
        conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;
      });
    });

    return Object.entries(conditionCounts)
      .sort(([, countA], [, countB]) => countB - countA)
      .slice(0, 5) // Get top 5
      .map(([condition, patientsCount]) => ({
        condition,
        patients: patientsCount,
        trend: 'up', // Placeholder for now
        change: '+X%' // Placeholder for now
      }));
  }, [patients]);

  const handleRefresh = async () => {
    setLoading(true);
    // In a real app, you'd refetch patient data here
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
  };

  const handleExport = () => {
    // Export functionality
    console.log('Exporting analytics data...');
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#f0fdf4', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534', mb: 1 }}>
            Analytics Dashboard
          </Typography>
          <Typography variant="body1" sx={{ color: '#6b7280' }}>
            Comprehensive health analytics and performance insights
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
            variant="outlined"
            startIcon={<Refresh />}
            onClick={handleRefresh}
            disabled={loading}
            sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleExport}
            sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' } }}
          >
            Export
          </Button>
        </Box>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2, bgcolor: '#dcfce7', '& .MuiLinearProgress-bar': { bgcolor: '#16a34a' } }} />}

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Total Patients
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>
                    {analyticsData.totalPatients.toLocaleString()}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp sx={{ height: 16, width: 16, color: '#16a34a', mr: 1 }} />
                    <Typography variant="body2" sx={{ color: '#16a34a' }}>
                      +{analyticsData.monthlyGrowth}%
                    </Typography>
                  </Box>
                </Box>
                <Users sx={{ height: 32, width: 32, color: '#16a34a' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Active Plans
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>
                    {analyticsData.activePlans}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Activity sx={{ height: 16, width: 16, color: '#2563eb', mr: 1 }} />
                    <Typography variant="body2" sx={{ color: '#2563eb' }}>
                      {analyticsData.totalPatients > 0 ? ((analyticsData.activePlans / analyticsData.totalPatients) * 100).toFixed(1) : 0}% active
                    </Typography>
                  </Box>
                </Box>
                <Activity sx={{ height: 32, width: 32, color: '#2563eb' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Compliance Rate
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>
                    {analyticsData.completionRate}%
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={analyticsData.completionRate}
                    sx={{
                      mt: 1,
                      bgcolor: '#dcfce7',
                      '& .MuiLinearProgress-bar': { bgcolor: '#16a34a' },
                      animationDuration: '0.5s'
                    }}
                  />
                </Box>
                <Heart sx={{ height: 32, width: 32, color: '#ef4444' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Avg Improvement
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>
                    {analyticsData.avgImprovement}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp sx={{ height: 16, width: 16, color: '#16a34a', mr: 1 }} />
                    <Typography variant="body2" sx={{ color: '#16a34a' }}>
                      Excellent
                    </Typography>
                  </Box>
                </Box>
                <Brain sx={{ height: 32, width: 32, color: '#8b5cf6' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Satisfaction
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>
                    {analyticsData.patientSatisfaction}/5
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                    {[...Array(5)].map((_, i) => (
                      <Box
                        key={i}
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: i < Math.floor(analyticsData.patientSatisfaction) ? '#fbbf24' : '#e5e7eb'
                        }}
                      />
                    ))}
                  </Box>
                </Box>
                <Heart sx={{ height: 32, width: 32, color: '#fbbf24' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Growth Rate
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534' }}>
                    +{analyticsData.monthlyGrowth}%
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#6b7280', mt: 1 }}>
                    This month
                  </Typography>
                </Box>
                <TrendingUp sx={{ height: 32, width: 32, color: '#16a34a' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Patient Growth Chart */}
        <Grid item xs={12} md={8}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#166534' }}>
                  Patient Growth & Plan Adoption
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip label="Patients" size="small" sx={{ bgcolor: '#dcfce7', color: '#166534' }} />
                  <Chip label="Plans" size="small" sx={{ bgcolor: '#dbeafe', color: '#2563eb' }} />
                </Box>
              </Box>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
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
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="patients"
                    stackId="1"
                    stroke="#16a34a"
                    fill="#dcfce7"
                    name="Patients"
                    activeDot={{ r: 6, fill: '#16a34a', stroke: '#fff', strokeWidth: 2 }}
                    animationDuration={500}
                  />
                  <Area
                    type="monotone"
                    dataKey="plans"
                    stackId="1"
                    stroke="#2563eb"
                    fill="#dbeafe"
                    name="Active Plans"
                    activeDot={{ r: 6, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }}
                    animationDuration={500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Dosha Distribution */}
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#166534', mb: 3 }}>
                Dosha Distribution
              </Typography>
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

      {/* Performance Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#166534', mb: 3 }}>
                Patient Satisfaction Trends
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <RechartsLineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                  <YAxis domain={[3.5, 5.0]} stroke="#6b7280" fontSize={12} />
                  <RechartsTooltip
                    wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #bbf7d0',
                      borderRadius: '8px'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="satisfaction"
                    stroke="#fbbf24"
                    strokeWidth={3}
                    dot={{ fill: '#fbbf24', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#fbbf24', stroke: '#fff', strokeWidth: 2 }}
                    animationDuration={500}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#166534', mb: 3 }}>
                Health Improvement Rates
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                  <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} stroke="#6b7280" fontSize={12} />
                  <RechartsTooltip
                    wrapperStyle={{ boxShadow: '0px 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #bbf7d0',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="improvement" fill="#16a34a" radius={[4, 4, 0, 0]} animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Conditions Table */}
      <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#166534' }}>
              Top Health Conditions
            </Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FilterList />}
              sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
            >
              Filter
            </Button>
          </Box>
          <TableContainer component={Paper} sx={{ border: '1px solid #e5e7eb', boxShadow: 'none' }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f0fdf4' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Condition</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Patients</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Trend</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Change</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#374151' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topConditions.map((condition, index) => (
                  <TableRow key={index} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'medium', color: '#374151' }}>
                        {condition.condition}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: '#374151' }}>
                        {condition.patients}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {condition.trend === 'up' && <TrendingUp sx={{ height: 16, width: 16, color: '#16a34a', mr: 1 }} />}
                        {condition.trend === 'down' && <TrendingDown sx={{ height: 16, width: 16, color: '#dc2626', mr: 1 }} />}
                        {condition.trend === 'stable' && <Box sx={{ width: 16, height: 16, bgcolor: '#6b7280', borderRadius: '50%', mr: 1 }} />}
                        <Typography
                          variant="body2"
                          sx={{
                            color: condition.trend === 'up' ? '#16a34a' : condition.trend === 'down' ? '#dc2626' : '#6b7280'
                          }}
                        >
                          {condition.trend}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: condition.change.startsWith('+') ? '#16a34a' : condition.change.startsWith('-') ? '#dc2626' : '#6b7280',
                          fontWeight: 'medium'
                        }}
                      >
                        {condition.change}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Tooltip title="View Details">
                        <IconButton size="small" sx={{ color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>
                          <BarChartIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {topConditions.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 3, color: '#6b7280' }}>
                      No health conditions data available.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AnalyticsDashboard;
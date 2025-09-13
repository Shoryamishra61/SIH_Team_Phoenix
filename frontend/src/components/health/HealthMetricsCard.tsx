import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  LinearProgress,
  Tooltip,
  Avatar,
  Stack,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Grid
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Remove,
  MoreVert,
  Edit,
  Share,
  History,
  Warning,
  CheckCircle,
  Info,
  Favorite,
  MonitorHeart,
  Thermostat,
  Speed,
  LocalHospital,
  Psychology
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Line } from 'react-chartjs-2';

interface HealthMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  lastUpdated: Date;
  target?: number;
  range?: { min: number; max: number };
  history?: { timestamp: Date; value: number }[];
  icon?: string;
  category: 'vital' | 'fitness' | 'mental' | 'nutrition';
}

interface HealthMetricsCardProps {
  metric: HealthMetric;
  onEdit?: (metric: HealthMetric) => void;
  onShare?: (metric: HealthMetric) => void;
  onViewHistory?: (metric: HealthMetric) => void;
  compact?: boolean;
  showTrend?: boolean;
  showChart?: boolean;
}

const HealthMetricsCard: React.FC<HealthMetricsCardProps> = ({
  metric,
  onEdit,
  onShare,
  onViewHistory,
  compact = false,
  showTrend = true,
  showChart = false
}) => {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [editDialog, setEditDialog] = useState(false);
  const [editValue, setEditValue] = useState(metric.value.toString());
  const [editNotes, setEditNotes] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return '#4caf50';
      case 'good': return '#8bc34a';
      case 'fair': return '#ff9800';
      case 'poor': return '#f44336';
      case 'critical': return '#d32f2f';
      default: return '#9e9e9e';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
      case 'good':
        return <CheckCircle sx={{ color: getStatusColor(status) }} />;
      case 'fair':
        return <Info sx={{ color: getStatusColor(status) }} />;
      case 'poor':
      case 'critical':
        return <Warning sx={{ color: getStatusColor(status) }} />;
      default:
        return <Info sx={{ color: getStatusColor(status) }} />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'vital': return <Favorite color="error" />;
      case 'fitness': return <MonitorHeart color="primary" />;
      case 'mental': return <Psychology color="secondary" />;
      case 'nutrition': return <LocalHospital color="success" />;
      default: return <Speed />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp color="success" />;
      case 'down': return <TrendingDown color="error" />;
      case 'stable': return <Remove color="action" />;
      default: return <Remove color="action" />;
    }
  };

  const getProgressValue = () => {
    if (!metric.range) return 0;
    const { min, max } = metric.range;
    return ((metric.value - min) / (max - min)) * 100;
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleEdit = () => {
    setEditDialog(true);
    handleMenuClose();
  };

  const handleSaveEdit = () => {
    const newValue = parseFloat(editValue);
    if (!isNaN(newValue) && onEdit) {
      onEdit({
        ...metric,
        value: newValue,
        lastUpdated: new Date()
      });
    }
    setEditDialog(false);
  };

  const chartData = {
    labels: metric.history?.slice(-7).map((_, index) => `Day ${index + 1}`) || [],
    datasets: [
      {
        label: metric.name,
        data: metric.history?.slice(-7).map(h => h.value) || [],
        borderColor: getStatusColor(metric.status),
        backgroundColor: `${getStatusColor(metric.status)}20`,
        tension: 0.4,
        fill: true
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        display: false
      },
      y: {
        display: false
      }
    },
    elements: {
      point: {
        radius: 2
      }
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card 
          sx={{ 
            height: compact ? 'auto' : 280,
            position: 'relative',
            background: `linear-gradient(135deg, ${getStatusColor(metric.status)}10, transparent)`,
            border: `1px solid ${getStatusColor(metric.status)}30`,
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: 3
            },
            transition: 'all 0.3s ease'
          }}
        >
          <CardContent sx={{ p: compact ? 2 : 3 }}>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
              <Box display="flex" alignItems="center" gap={1}>
                <Avatar sx={{ bgcolor: `${getStatusColor(metric.status)}20`, width: 32, height: 32 }}>
                  {getCategoryIcon(metric.category)}
                </Avatar>
                <Box>
                  <Typography variant={compact ? 'body2' : 'h6'} fontWeight="bold">
                    {metric.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Updated {metric.lastUpdated.toLocaleTimeString()}
                  </Typography>
                </Box>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                {showTrend && (
                  <Tooltip title={`Trend: ${metric.trend}`}>
                    {getTrendIcon(metric.trend)}
                  </Tooltip>
                )}
                {getStatusIcon(metric.status)}
                <IconButton size="small" onClick={handleMenuClick}>
                  <MoreVert />
                </IconButton>
              </Box>
            </Box>

            {/* Value Display */}
            <Box textAlign="center" mb={2}>
              <Typography 
                variant={compact ? 'h5' : 'h3'} 
                fontWeight="bold" 
                color={getStatusColor(metric.status)}
              >
                {metric.value.toFixed(1)}
                <Typography component="span" variant="h6" color="text.secondary" ml={1}>
                  {metric.unit}
                </Typography>
              </Typography>
              {metric.target && (
                <Typography variant="caption" color="text.secondary">
                  Target: {metric.target} {metric.unit}
                </Typography>
              )}
            </Box>

            {/* Progress Bar */}
            {metric.range && (
              <Box mb={2}>
                <LinearProgress 
                  variant="determinate" 
                  value={getProgressValue()} 
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: `${getStatusColor(metric.status)}20`,
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: getStatusColor(metric.status)
                    }
                  }}
                />
                <Box display="flex" justifyContent="space-between" mt={0.5}>
                  <Typography variant="caption">{metric.range.min}</Typography>
                  <Typography variant="caption">{metric.range.max}</Typography>
                </Box>
              </Box>
            )}

            {/* Status Chip */}
            <Box display="flex" justifyContent="center" mb={showChart ? 2 : 0}>
              <Chip 
                label={metric.status.toUpperCase()} 
                size="small"
                sx={{
                  backgroundColor: `${getStatusColor(metric.status)}20`,
                  color: getStatusColor(metric.status),
                  fontWeight: 'bold'
                }}
              />
            </Box>

            {/* Mini Chart */}
            {showChart && metric.history && metric.history.length > 0 && (
              <Box height={60}>
                <Line data={chartData} options={chartOptions} />
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit Value
        </MenuItem>
        <MenuItem onClick={() => { onViewHistory?.(metric); handleMenuClose(); }}>
          <History fontSize="small" sx={{ mr: 1 }} />
          View History
        </MenuItem>
        <MenuItem onClick={() => { onShare?.(metric); handleMenuClose(); }}>
          <Share fontSize="small" sx={{ mr: 1 }} />
          Share
        </MenuItem>
      </Menu>

      {/* Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit {metric.name}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={`${metric.name} (${metric.unit})`}
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                inputProps={{
                  step: 0.1,
                  min: metric.range?.min || 0,
                  max: metric.range?.max || 1000
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes (optional)"
                multiline
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add any notes about this measurement..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveEdit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default HealthMetricsCard;
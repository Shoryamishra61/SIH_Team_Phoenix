import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Divider,
  Avatar,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Restaurant as RestaurantIcon,
  Analytics as AnalyticsIcon,
  Timeline as TimelineIcon,
  Psychology as PsychologyIcon,
  Assessment as ReportsIcon,
  Settings as SettingsIcon,
  LocalHospital as ClinicIcon,
  Psychology as AIIcon,
  Security as SecurityIcon,
  Upload as UploadIcon,
  Spa as AyurvedicIcon,
  PersonAdd as PatientIcon,
  Science as ScienceIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const DRAWER_WIDTH = 280;

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: string;
  disabled?: boolean;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <DashboardIcon />,
    path: '/dashboard'
  },
  {
    id: 'patients',
    label: 'Patient Management',
    icon: <PeopleIcon />,
    path: '/patients'
  },
  {
    id: 'diet-creation',
    label: 'Diet Creation',
    icon: <RestaurantIcon />,
    path: '/diet-creation'
  },
  {
    id: 'analytics',
    label: 'Analytics Dashboard',
    icon: <AnalyticsIcon />,
    path: '/analytics',
    badge: '3'
  },
  {
     id: 'dual-principle-analytics',
     label: 'Dual-Principle Analytics',
     icon: <TimelineIcon />,
     path: '/dual-principle-analytics'
   },
   {
     id: 'prescription',
     label: 'Prescription Upload',
     icon: <UploadIcon />,
     path: '/prescription',
     badge: 'NEW'
   },
   {
     id: 'ayurvedic-database',
     label: 'Ayurvedic Database',
     icon: <AyurvedicIcon />,
     path: '/ayurvedic-database',
     badge: '8K+'
   },
  {
    id: 'reports',
    label: 'Reports',
    icon: <ReportsIcon />,
    path: '/reports'
  },
  {
    id: 'ai-engine',
    label: 'AI Engine',
    icon: <AIIcon />,
    path: '/ai-engine',
    badge: 'AI'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <SettingsIcon />,
    path: '/settings'
  }
];

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const isActive = (path: string) => {
    return location.pathname === path || (path === '/dashboard' && location.pathname === '/');
  };

  return (
    <Drawer
      variant="permanent"
      sx={(theme) => ({
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: '#16a34a',
          color: 'white',
          borderRight: '1px solid #bbf7d0',
        },
      })}
    >
      {/* Header */}
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <ClinicIcon sx={(theme) => ({ fontSize: 32, color: theme.palette.primary.main, mr: 1 })} />
          <Typography variant="h5" sx={(theme) => ({ fontWeight: 700, color: theme.palette.text.primary })}>
            NutriVeda
          </Typography>
        </Box>
        <Typography variant="body2" sx={(theme) => ({ color: theme.palette.text.secondary, fontSize: '0.875rem' })}>
          AI-Powered Ayurvedic Nutrition Platform
        </Typography>
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* Navigation */}
      <Box sx={{ flexGrow: 1, px: 2, py: 1 }}>
        <List sx={{ padding: 0 }}>
          {navigationItems.map((item) => (
            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                disabled={item.disabled}
                sx={(theme) => ({
                  borderRadius: 2,
                  mx: 1,
                  px: 2,
                  py: 1.5,
                  backgroundColor: isActive(item.path) ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: isActive(item.path) ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.08)',
                  },
                  '&.Mui-disabled': {
                     opacity: 0.5,
                   },
                 })}
              >
                <ListItemIcon
                  sx={(theme) => ({
                    color: 'white',
                    minWidth: 40,
                  })}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  sx={{
                    color: 'white',
                    '& .MuiListItemText-primary': {
                      fontSize: '0.875rem',
                      fontWeight: isActive(item.path) ? 600 : 500,
                      color: 'white',
                    },
                  }}
                />
                {item.badge && (
                  <Chip
                    label={item.badge}
                    size="small"
                    sx={(theme) => ({
                      height: 20,
                      fontSize: '0.75rem',
                      backgroundColor: theme.palette.warning.main,
                      color: theme.palette.getContrastText(theme.palette.warning.main),
                      fontWeight: 600,
                    })}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* Security & Compliance Badge */}
      <Box sx={{ p: 2 }}>
        <Box
          sx={(theme) => ({
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(22,163,74,0.12)' : 'rgba(22,163,74,0.08)',
            border: 1,
            borderColor: 'success.light',
            borderRadius: 2,
            p: 2,
            textAlign: 'center',
          })}
        >
          <SecurityIcon sx={(theme) => ({ color: theme.palette.success.main, mb: 1 })} />
          <Typography variant="caption" sx={(theme) => ({ display: 'block', color: theme.palette.success.dark, fontWeight: 600 })}>
            HIPAA Compliant
          </Typography>
          <Typography variant="caption" sx={(theme) => ({ display: 'block', color: theme.palette.success.main, fontSize: '0.75rem' })}>
            End-to-end encrypted
          </Typography>
        </Box>
      </Box>

      {/* User Profile Section */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar
            sx={(theme) => ({
              width: 40,
              height: 40,
              backgroundColor: theme.palette.primary.main,
              fontSize: '1rem',
              fontWeight: 600,
            })}
          >
            Dr
          </Avatar>
          <Box sx={{ ml: 2, flexGrow: 1 }}>
            <Typography variant="body2" sx={(theme) => ({ fontWeight: 600, color: theme.palette.text.primary })}>
              Dr. Practitioner
            </Typography>
            <Typography variant="caption" sx={(theme) => ({ color: theme.palette.text.secondary })}>
              Ayurvedic Specialist
            </Typography>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
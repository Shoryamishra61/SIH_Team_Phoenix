import React, { useMemo, useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Toolbar, Typography, IconButton, Box, Container } from '@mui/material';
import { DarkMode, LightMode, Menu as MenuIcon } from '@mui/icons-material';
import { Routes, Route, Navigate } from 'react-router-dom';
import HealthDashboard from './components/dashboard/HealthDashboard';
import EnhancedDashboard from './components/dashboard/EnhancedDashboard';
import AnalyticsDashboard from './components/dashboard/AnalyticsDashboard';
import LandingPage from './components/landing/LandingPage';
import Sidebar from './components/layout/Sidebar';
import MLRecommendations from './components/ai/MLRecommendations';
import FoodRecognition from './components/ai/FoodRecognition';
import PrescriptionUpload from './components/prescription/PrescriptionUpload';
import AyurvedicDatabase from './components/ayurvedic/AyurvedicDatabase';
import PatientManagementHub from './components/patients/PatientManagementHub';
import DualPrincipleAnalytics from './components/analytics/DualPrincipleAnalytics';
import DietCreation from './components/diet/DietCreation';
import Reports from './components/reports/Reports';
import Settings from './components/settings/Settings';
import { Snackbar, Alert } from '@mui/material';

interface NotificationState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('nv_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [notification, setNotification] = useState<NotificationState>({ open: false, message: '', severity: 'info' });
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const theme = useMemo(() =>
    createTheme({
      palette: {
        mode: darkMode ? 'dark' : 'light',
        primary: { 
          main: '#2d5016', // Ayurvedic deep green
          light: '#4a7c59',
          dark: '#1a3009'
        },
        secondary: { 
          main: '#6a8f39', // Complementary green
          light: '#8fb85c',
          dark: '#4a6327'
        },
        success: {
          main: '#388e3c',
          light: '#66bb6a',
          dark: '#2e7d32'
        },
        background: {
          default: darkMode ? '#121212' : '#f1f8e9',
          paper: darkMode ? '#1e1e1e' : '#ffffff'
        }
      },
      shape: { borderRadius: 12 },
      typography: { fontFamily: 'Inter, Roboto, Helvetica, Arial, sans-serif' }
    }), [darkMode]);

  const handleShowNotification = (message: string, severity: NotificationState['severity'] = 'info') => {
    setNotification({ open: true, message, severity });
  };

  const handleCloseNotification = () => setNotification({ ...notification, open: false });

  React.useEffect(() => {
    try {
      localStorage.setItem('nv_theme', darkMode ? 'dark' : 'light');
    } catch {}
  }, [darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f0fdf4' }}>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <AppBar position="static" color="transparent" elevation={0} sx={(theme) => ({ backgroundColor: theme.palette.background.paper, borderBottom: 1, borderColor: 'divider', color: theme.palette.text.primary })}>
            <Toolbar>
              <IconButton edge="start" color="inherit" onClick={() => setSidebarOpen(!sidebarOpen)} sx={{ mr: 2 }}>
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" sx={{ flexGrow: 1 }}>NutriVeda</Typography>
              <IconButton color="inherit" aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
            </Toolbar>
          </AppBar>

          <Container maxWidth="xl" sx={{ py: 3 }}>
            <Routes>
              <Route path="/" element={<div style={{padding: '20px', textAlign: 'center'}}><h1>NutriVeda - Ayurvedic Diet Management</h1><p>Welcome to the dashboard!</p></div>} />
              <Route path="/dashboard" element={<EnhancedDashboard />} />
              <Route path="/patients" element={<PatientManagementHub />} />
              <Route path="/diet-creation" element={<DietCreation />} />
              <Route path="/analytics" element={<AnalyticsDashboard />} />
              <Route path="/dual-principle-analytics" element={<DualPrincipleAnalytics />} />
              <Route path="/ai-engine" element={<MLRecommendations showNotification={handleShowNotification} />} />
              <Route path="/prescription" element={<PrescriptionUpload />} />
              <Route path="/ayurvedic-database" element={<AyurvedicDatabase />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/food-recognition" element={<FoodRecognition showNotification={handleShowNotification} />} />
              <Route path="*" element={<Typography>Page not found</Typography>} />
            </Routes>
          </Container>
        </Box>
      </Box>

      {/* Global Notification */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseNotification} severity={notification.severity} variant="filled" sx={{ width: '100%' }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
};

export default App;

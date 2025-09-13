import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  ListItemIcon,
  ListItemText,
  Chip,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Search as SearchIcon,
  AccountCircle as AccountIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Help as HelpIcon,
  Brightness4 as ThemeIcon,
  Language as LanguageIcon
} from '@mui/icons-material';
import { useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotificationMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setNotificationAnchor(null);
  };

  const getPageTitle = () => {
    const pathMap: { [key: string]: string } = {
      '/': 'Dashboard',
      '/dashboard': 'Dashboard',
      '/patients': 'Patient Management',
      '/diet-creation': 'Diet Creation',
      '/analytics': 'Analytics',
      '/reports': 'Reports',
      '/settings': 'Settings',
      '/ai-engine': 'AI Engine'
    };
    return pathMap[location.pathname] || 'NutriVeda';
  };

  const notifications = [
    {
      id: 1,
      title: 'New Patient Registration',
      message: 'Priya Sharma has registered for consultation',
      time: '5 min ago',
      type: 'info'
    },
    {
      id: 2,
      title: 'Diet Plan Approved',
      message: 'Diet plan for Raj Kumar has been approved',
      time: '15 min ago',
      type: 'success'
    },
    {
      id: 3,
      title: 'System Update',
      message: 'AI engine has been updated with new recommendations',
      time: '1 hour ago',
      type: 'warning'
    }
  ];

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        color: '#1e293b',
        zIndex: 1200,
      }}
    >
      <Toolbar sx={{ px: 3, py: 1 }}>
        {/* Page Title */}
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>
            {getPageTitle()}
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Typography>
        </Box>

        {/* Search Bar */}
        <Box sx={{ mx: 3, minWidth: 300 }}>
          <TextField
            size="small"
            placeholder="Search patients, foods, or diet plans..."
            variant="outlined"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#64748b' }} />
                </InputAdornment>
              ),
              sx: {
                backgroundColor: '#f8fafc',
                borderRadius: 2,
                '& .MuiOutlinedInput-notchedOutline': {
                  border: '1px solid #e2e8f0',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  border: '1px solid #cbd5e1',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  border: '2px solid #2563eb',
                },
              },
            }}
          />
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* AI Status Indicator */}
          <Chip
            label="AI Active"
            size="small"
            sx={{
              backgroundColor: '#dcfce7',
              color: '#16a34a',
              fontWeight: 600,
              fontSize: '0.75rem',
              '& .MuiChip-label': {
                px: 1.5,
              },
            }}
          />

          {/* Notifications */}
          <IconButton
            onClick={handleNotificationMenuOpen}
            sx={{
              color: '#64748b',
              '&:hover': {
                backgroundColor: '#f1f5f9',
              },
            }}
          >
            <Badge badgeContent={notifications.length} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          {/* Profile Menu */}
          <IconButton
            onClick={handleProfileMenuOpen}
            sx={{
              ml: 1,
              '&:hover': {
                backgroundColor: '#f1f5f9',
              },
            }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                backgroundColor: '#2563eb',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              Dr
            </Avatar>
          </IconButton>
        </Box>
      </Toolbar>

      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            width: 360,
            maxHeight: 400,
            mt: 1,
            borderRadius: 2,
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Notifications
          </Typography>
        </Box>
        {notifications.map((notification) => (
          <MenuItem key={notification.id} sx={{ py: 2, px: 2, borderBottom: '1px solid #f1f5f9' }}>
            <Box sx={{ width: '100%' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                {notification.title}
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b', mb: 1 }}>
                {notification.message}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                {notification.time}
              </Typography>
            </Box>
          </MenuItem>
        ))}
        <MenuItem sx={{ justifyContent: 'center', py: 1.5 }}>
          <Typography variant="body2" sx={{ color: '#2563eb', fontWeight: 600 }}>
            View All Notifications
          </Typography>
        </MenuItem>
      </Menu>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            width: 280,
            mt: 1,
            borderRadius: 2,
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* User Info */}
        <Box sx={{ p: 3, borderBottom: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                backgroundColor: '#2563eb',
                fontSize: '1.25rem',
                fontWeight: 600,
              }}
            >
              Dr
            </Avatar>
            <Box sx={{ ml: 2 }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                Dr. Practitioner
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Ayurvedic Specialist
              </Typography>
            </Box>
          </Box>
          <Chip
            label="Premium Plan"
            size="small"
            sx={{
              backgroundColor: '#fef3c7',
              color: '#d97706',
              fontWeight: 600,
            }}
          />
        </Box>

        {/* Menu Items */}
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <AccountIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Profile Settings</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Clinic Settings</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <ThemeIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Theme</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <LanguageIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Language</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <HelpIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Help & Support</ListItemText>
        </MenuItem>
        
        <Divider />
        
        <MenuItem onClick={handleMenuClose} sx={{ color: '#dc2626' }}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" sx={{ color: '#dc2626' }} />
          </ListItemIcon>
          <ListItemText>Sign Out</ListItemText>
        </MenuItem>
      </Menu>
    </AppBar>
  );
};

export default Navbar;
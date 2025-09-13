import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Avatar,
  IconButton,
  Tabs,
  Tab,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  FormGroup,
  Checkbox
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Person as PersonIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Palette as PaletteIcon,
  Language as LanguageIcon,
  Storage as StorageIcon,
  Backup as BackupIcon,
  Update as UpdateIcon,
  Help as HelpIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon
} from '@mui/icons-material';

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
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface SettingsProps {
  showNotification: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
}

const Settings: React.FC<SettingsProps> = ({ showNotification }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [backupDialog, setBackupDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  // User Profile Settings
  const [profile, setProfile] = useState({
    name: 'Dr. Rajesh Sharma',
    email: 'dr.sharma@nutriveda.com',
    phone: '+91 98765 43210',
    specialization: 'Ayurvedic Medicine',
    experience: '15 years',
    license: 'AYU-2024-001',
    bio: 'Experienced Ayurvedic practitioner specializing in digestive health and constitutional medicine.'
  });

  // System Settings
  const [systemSettings, setSystemSettings] = useState({
    theme: 'light',
    language: 'en',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    currency: 'INR',
    autoSave: true,
    autoBackup: true,
    sessionTimeout: 30
  });

  // Notification Settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    appointmentReminders: true,
    reportAlerts: true,
    systemUpdates: false,
    marketingEmails: false
  });

  // Privacy Settings
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    dataSharing: false,
    analyticsTracking: true,
    cookieConsent: true,
    twoFactorAuth: false
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    showNotification('Saving profile changes...', 'info');
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
    setEditMode(false);
    showNotification('Profile updated successfully!', 'success');
  };

  const handleBackup = async () => {
    setLoading(true);
    showNotification('Initiating data backup...', 'info');
    // Simulate backup process
    await new Promise(resolve => setTimeout(resolve, 3000));
    setLoading(false);
    setBackupDialog(false);
    showNotification('Backup completed successfully!', 'success');
  };

  const handleExportData = () => {
    // Export user data
    console.log('Exporting user data...');
    showNotification('Data export initiated. You will receive an email with the download link shortly.', 'info');
    // In a real app, trigger backend export and notify user.
  };

  const handleClearCache = () => {
    showNotification('Clearing cache...', 'info');
    // Simulate cache clearing
    setTimeout(() => {
      showNotification('Cache cleared successfully!', 'success');
    }, 1000);
  };

  const handleCheckForUpdates = () => {
    showNotification('Checking for updates...', 'info');
    // Simulate update check
    setTimeout(() => {
      showNotification('You are running the latest version. NutriVeda v2.1.0', 'success');
    }, 2000);
  };

  const handlePasswordChange = () => {
    showNotification('Changing password...', 'info');
    // In a real app, send new password to backend for update.
    setTimeout(() => {
      showNotification('Password changed successfully!', 'success');
    }, 1500);
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#f0fdf4', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#166534', mb: 1 }}>
          Settings
        </Typography>
        <Typography variant="body1" sx={{ color: '#6b7280' }}>
          Manage your account, preferences, and system configuration
        </Typography>
      </Box>

      {/* Settings Tabs */}
      <Card sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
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
          <Tab label="Profile" icon={<PersonIcon />} iconPosition="start" />
          <Tab label="System" icon={<SettingsIcon />} iconPosition="start" />
          <Tab label="Notifications" icon={<NotificationsIcon />} iconPosition="start" />
          <Tab label="Privacy & Security" icon={<SecurityIcon />} iconPosition="start" />
          <Tab label="Data & Backup" icon={<BackupIcon />} iconPosition="start" />
          <Tab label="About" icon={<HelpIcon />} iconPosition="start" />
        </Tabs>

        {/* Profile Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ bgcolor: '#f9fafb', border: '1px solid #e5e7eb', textAlign: 'center', boxShadow: 'none', borderRadius: 2 }}>
                <CardContent>
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: '#16a34a',
                      fontSize: '2rem',
                      border: '2px solid #a7f3d0'
                    }}
                  >
                    {profile.name.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  <Typography variant="h6" sx={{ mb: 1, color: '#166534', fontWeight: 'bold' }}>
                    {profile.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 2 }}>
                    {profile.specialization}
                  </Typography>
                  <Chip label={`${profile.experience} Experience`} color="primary" size="small" sx={{ mb: 2, bgcolor: '#a7f3d0', color: '#065f46', fontWeight: 'bold' }} />
                  <Box>
                    <Button
                      variant="outlined"
                      startIcon={<CloudUploadIcon />}
                      size="small"
                      sx={{ borderColor: '#16a34a', color: '#16a34a', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                    >
                      Change Photo
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={8}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h6" sx={{ color: '#166534', fontWeight: 'bold' }}>Profile Information</Typography>
                    <Button
                      variant={editMode ? 'outlined' : 'contained'}
                      startIcon={editMode ? <CancelIcon /> : <EditIcon />}
                      onClick={() => setEditMode(!editMode)}
                      sx={editMode 
                        ? { borderColor: '#dc2626', color: '#dc2626', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.05)' } }
                        : { bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, borderRadius: 2, textTransform: 'none' }
                      }
                    >
                      {editMode ? 'Cancel' : 'Edit Profile'}
                    </Button>
                  </Box>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Full Name"
                        value={profile.name}
                        onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                        disabled={!editMode}
                        variant={editMode ? 'outlined' : 'filled'}
                        sx={!editMode ? { bgcolor: '#f0fdf4', borderRadius: 1 } : {}}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Email"
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                        disabled={!editMode}
                        variant={editMode ? 'outlined' : 'filled'}
                        sx={!editMode ? { bgcolor: '#f0fdf4', borderRadius: 1 } : {}}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Phone"
                        value={profile.phone}
                        onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                        disabled={!editMode}
                        variant={editMode ? 'outlined' : 'filled'}
                        sx={!editMode ? { bgcolor: '#f0fdf4', borderRadius: 1 } : {}}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Specialization"
                        value={profile.specialization}
                        onChange={(e) => setProfile(prev => ({ ...prev, specialization: e.target.value }))}
                        disabled={!editMode}
                        variant={editMode ? 'outlined' : 'filled'}
                        sx={!editMode ? { bgcolor: '#f0fdf4', borderRadius: 1 } : {}}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Experience"
                        value={profile.experience}
                        onChange={(e) => setProfile(prev => ({ ...prev, experience: e.target.value }))}
                        disabled={!editMode}
                        variant={editMode ? 'outlined' : 'filled'}
                        sx={!editMode ? { bgcolor: '#f0fdf4', borderRadius: 1 } : {}}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="License Number"
                        value={profile.license}
                        onChange={(e) => setProfile(prev => ({ ...prev, license: e.target.value }))}
                        disabled={!editMode}
                        variant={editMode ? 'outlined' : 'filled'}
                        sx={!editMode ? { bgcolor: '#f0fdf4', borderRadius: 1 } : {}}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Bio"
                        multiline
                        rows={3}
                        value={profile.bio}
                        onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                        disabled={!editMode}
                        variant={editMode ? 'outlined' : 'filled'}
                        sx={!editMode ? { bgcolor: '#f0fdf4', borderRadius: 1 } : {}}
                      />
                    </Grid>
                  </Grid>
                  
                  {editMode && (
                    <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                      <Button
                        variant="outlined"
                        onClick={() => setEditMode(false)}
                        sx={{ borderColor: '#6b7280', color: '#6b7280', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(107, 114, 128, 0.05)' } }}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={handleSaveProfile}
                        disabled={loading}
                        sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, borderRadius: 2, textTransform: 'none' }}
                      >
                        {loading ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* System Tab */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Appearance</Typography>
                  
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Theme</InputLabel>
                    <Select
                      value={systemSettings.theme}
                      label="Theme"
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, theme: e.target.value }))}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="light">Light</MenuItem>
                      <MenuItem value="dark">Dark</MenuItem>
                      <MenuItem value="auto">Auto</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Language</InputLabel>
                    <Select
                      value={systemSettings.language}
                      label="Language"
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, language: e.target.value }))}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="en">English</MenuItem>
                      <MenuItem value="hi">Hindi</MenuItem>
                      <MenuItem value="sa">Sanskrit</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth>
                    <InputLabel>Date Format</InputLabel>
                    <Select
                      value={systemSettings.dateFormat}
                      label="Date Format"
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, dateFormat: e.target.value }))}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                      <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                      <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                    </Select>
                  </FormControl>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>System Preferences</Typography>
                  
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Timezone</InputLabel>
                    <Select
                      value={systemSettings.timezone}
                      label="Timezone"
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, timezone: e.target.value }))}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="Asia/Kolkata">Asia/Kolkata (IST)</MenuItem>
                      <MenuItem value="UTC">UTC</MenuItem>
                      <MenuItem value="America/New_York">America/New_York (EST)</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Currency</InputLabel>
                    <Select
                      value={systemSettings.currency}
                      label="Currency"
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, currency: e.target.value }))}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="INR">Indian Rupee (₹)</MenuItem>
                      <MenuItem value="USD">US Dollar ($)</MenuItem>
                      <MenuItem value="EUR">Euro (€)</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 2, color: '#374151' }}>Session Timeout (minutes)</Typography>
                    <Slider
                      value={systemSettings.sessionTimeout}
                      onChange={(e, value) => setSystemSettings(prev => ({ ...prev, sessionTimeout: value as number }))}
                      min={15}
                      max={120}
                      step={15}
                      marks
                      valueLabelDisplay="auto"
                      sx={{ color: '#16a34a' }}
                    />
                  </Box>
                  
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={systemSettings.autoSave}
                          onChange={(e) => setSystemSettings(prev => ({ ...prev, autoSave: e.target.checked }))}
                          sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                        />
                      }
                      label={<Typography variant="body2" sx={{ color: '#374151' }}>Auto-save changes</Typography>}
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={systemSettings.autoBackup}
                          onChange={(e) => setSystemSettings(prev => ({ ...prev, autoBackup: e.target.checked }))}
                          sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                        />
                      }
                      label={<Typography variant="body2" sx={{ color: '#374151' }}>Automatic backups</Typography>}
                    />
                  </FormGroup>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Notifications Tab */}
        <TabPanel value={activeTab} index={2}>
          <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Notification Preferences</Typography>
              
              <List>
                <ListItem>
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Email Notifications</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">Receive notifications via email</Typography>}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.emailNotifications}
                      onChange={(e) => setNotifications(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>SMS Notifications</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">Receive notifications via SMS</Typography>}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.smsNotifications}
                      onChange={(e) => setNotifications(prev => ({ ...prev, smsNotifications: e.target.checked }))}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Push Notifications</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">Receive browser push notifications</Typography>}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.pushNotifications}
                      onChange={(e) => setNotifications(prev => ({ ...prev, pushNotifications: e.target.checked }))}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <Divider sx={{ my: 1, borderColor: '#e0f2f1' }} />
                
                <ListItem>
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Appointment Reminders</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">Get reminded about upcoming appointments</Typography>}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.appointmentReminders}
                      onChange={(e) => setNotifications(prev => ({ ...prev, appointmentReminders: e.target.checked }))}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Report Alerts</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">Notifications for new reports and analytics</Typography>}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.reportAlerts}
                      onChange={(e) => setNotifications(prev => ({ ...prev, reportAlerts: e.target.checked }))}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>System Updates</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">Notifications about system updates and maintenance</Typography>}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.systemUpdates}
                      onChange={(e) => setNotifications(prev => ({ ...prev, systemUpdates: e.target.checked }))}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Marketing Emails</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">Promotional content and feature updates</Typography>}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.marketingEmails}
                      onChange={(e) => setNotifications(prev => ({ ...prev, marketingEmails: e.target.checked }))}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Privacy & Security Tab */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Privacy Settings</Typography>
                  
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Profile Visibility</InputLabel>
                    <Select
                      value={privacy.profileVisibility}
                      label="Profile Visibility"
                      onChange={(e) => setPrivacy(prev => ({ ...prev, profileVisibility: e.target.value }))}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="public">Public</MenuItem>
                      <MenuItem value="private">Private</MenuItem>
                      <MenuItem value="colleagues">Colleagues Only</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={privacy.dataSharing}
                          onChange={(e) => setPrivacy(prev => ({ ...prev, dataSharing: e.target.checked }))}
                          sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                        />
                      }
                      label={<Typography variant="body2" sx={{ color: '#374151' }}>Allow data sharing for research</Typography>}
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={privacy.analyticsTracking}
                          onChange={(e) => setPrivacy(prev => ({ ...prev, analyticsTracking: e.target.checked }))}
                          sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                        />
                      }
                      label={<Typography variant="body2" sx={{ color: '#374151' }}>Analytics tracking</Typography>}
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={privacy.cookieConsent}
                          onChange={(e) => setPrivacy(prev => ({ ...prev, cookieConsent: e.target.checked }))}
                          sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                        />
                      }
                      label={<Typography variant="body2" sx={{ color: '#374151' }}>Cookie consent</Typography>}
                    />
                  </FormGroup>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Security Settings</Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <TextField
                      fullWidth
                      label="Current Password"
                      type={showPassword ? 'text' : 'password'}
                      sx={{ mb: 2 }}
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            sx={{ color: '#6b7280' }}
                          >
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        )
                      }}
                    />
                    <TextField
                      fullWidth
                      label="New Password"
                      type="password"
                      sx={{ mb: 2 }}
                    />
                    <TextField
                      fullWidth
                      label="Confirm New Password"
                      type="password"
                      sx={{ mb: 2 }}
                    />
                    <Button
                      variant="outlined"
                      onClick={handlePasswordChange}
                      sx={{ borderColor: '#16a34a', color: '#16a34a', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                    >
                      Change Password
                    </Button>
                  </Box>
                  
                  <Divider sx={{ my: 2, borderColor: '#e0f2f1' }} />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={privacy.twoFactorAuth}
                        onChange={(e) => setPrivacy(prev => ({ ...prev, twoFactorAuth: e.target.checked }))}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                      />
                    }
                    label={<Typography variant="body2" sx={{ color: '#374151' }}>Two-Factor Authentication</Typography>}
                  />
                  
                  {privacy.twoFactorAuth && (
                    <Alert severity="info" sx={{ mt: 2, borderRadius: 2, boxShadow: 'none' }}>
                      Two-factor authentication is enabled. You'll receive a code via SMS for additional security.
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Data & Backup Tab */}
        <TabPanel value={activeTab} index={4}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Data Management</Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 2, color: '#374151' }}>Storage Usage</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" sx={{ flexGrow: 1, color: '#374151' }}>2.3 GB of 10 GB used</Typography>
                      <Typography variant="body2" sx={{ color: '#16a34a', fontWeight: 'bold' }}>23%</Typography>
                    </Box>
                    <Box sx={{ width: '100%', bgcolor: '#e5e7eb', borderRadius: 1, height: 8 }}>
                      <Box sx={{ width: '23%', bgcolor: '#16a34a', borderRadius: 1, height: 8 }} />
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <Button
                      variant="outlined"
                      startIcon={<DownloadIcon />}
                      onClick={handleExportData}
                      sx={{ borderColor: '#16a34a', color: '#16a34a', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                    >
                      Export Data
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<DeleteIcon />}
                      onClick={handleClearCache}
                      sx={{ borderColor: '#dc2626', color: '#dc2626', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.05)' } }}
                    >
                      Clear Cache
                    </Button>
                  </Box>
                  
                  <Alert severity="warning" sx={{ borderRadius: 2, boxShadow: 'none' }}>
                    Data export includes all your patient records, diet plans, and personal information. This process may take several minutes.
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Backup & Restore</Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 2, color: '#374151' }}>Last Backup</Typography>
                    <Typography variant="body1" sx={{ mb: 1, fontWeight: 'medium', color: '#374151' }}>January 30, 2024 at 2:30 PM</Typography>
                    <Chip label="Successful" color="success" size="small" sx={{ bgcolor: '#a7f3d0', color: '#065f46', fontWeight: 'bold' }} />
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <Button
                      variant="contained"
                      startIcon={<BackupIcon />}
                      onClick={() => setBackupDialog(true)}
                      sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, borderRadius: 2, textTransform: 'none' }}
                    >
                      Create Backup
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<UpdateIcon />}
                      sx={{ borderColor: '#16a34a', color: '#16a34a', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                    >
                      Restore
                    </Button>
                  </Box>
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemSettings.autoBackup}
                        onChange={(e) => setSystemSettings(prev => ({ ...prev, autoBackup: e.target.checked }))}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' } }}
                      />
                    }
                    label={<Typography variant="body2" sx={{ color: '#374151' }}>Automatic daily backups</Typography>}
                  />
                  
                  <Alert severity="info" sx={{ mt: 2, borderRadius: 2, boxShadow: 'none' }}>
                    Automatic backups are created daily at 2:00 AM and stored securely in the cloud.
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* About Tab */}
        <TabPanel value={activeTab} index={5}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Application Information</Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Version</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>NutriVeda v2.1.0</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Build</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>2024.01.30.001</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Last Updated</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>January 30, 2024</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" color="text.secondary">License</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Commercial License</Typography>
                  </Box>
                  
                  <Button
                    variant="outlined"
                    startIcon={<UpdateIcon />}
                    onClick={handleCheckForUpdates}
                    sx={{ borderColor: '#16a34a', color: '#16a34a', borderRadius: 2, textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                  >
                    Check for Updates
                  </Button>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ bgcolor: 'white', border: '1px solid #bbf7d0', boxShadow: 'none', borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3, color: '#166534', fontWeight: 'bold' }}>Support & Resources</Typography>
                  
                  <List>
                    <ListItem button sx={{ '&:hover': { bgcolor: '#f0fdf4' }, borderRadius: 2 }}>
                      <ListItemText
                        primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Help Center</Typography>}
                        secondary={<Typography variant="body2" color="text.secondary">Browse our comprehensive help documentation</Typography>}
                      />
                    </ListItem>
                    <ListItem button sx={{ '&:hover': { bgcolor: '#f0fdf4' }, borderRadius: 2 }}>
                      <ListItemText
                        primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Contact Support</Typography>}
                        secondary={<Typography variant="body2" color="text.secondary">Get help from our technical support team</Typography>}
                      />
                    </ListItem>
                    <ListItem button sx={{ '&:hover': { bgcolor: '#f0fdf4' }, borderRadius: 2 }}>
                      <ListItemText
                        primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Feature Requests</Typography>}
                        secondary={<Typography variant="body2" color="text.secondary">Suggest new features and improvements</Typography>}
                      />
                    </ListItem>
                    <ListItem button sx={{ '&:hover': { bgcolor: '#f0fdf4' }, borderRadius: 2 }}>
                      <ListItemText
                        primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Privacy Policy</Typography>}
                        secondary={<Typography variant="body2" color="text.secondary">Review our privacy and data protection policies</Typography>}
                      />
                    </ListItem>
                    <ListItem button sx={{ '&:hover': { bgcolor: '#f0fdf4' }, borderRadius: 2 }}>
                      <ListItemText
                        primary={<Typography variant="body1" sx={{ fontWeight: 'medium', color: '#374151' }}>Terms of Service</Typography>}
                        secondary={<Typography variant="body2" color="text.secondary">Read our terms and conditions</Typography>}
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Card>

      {/* Backup Dialog */}
      <Dialog open={backupDialog} onClose={() => setBackupDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, border: '1px solid #bbf7d0', boxShadow: 'none' } }}>
        <DialogTitle sx={{ fontWeight: 'bold', color: '#166534', pb: 1 }}>Create Backup</DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
          <Typography variant="body1" sx={{ mb: 2, color: '#374151' }}>
            This will create a complete backup of your data including:
          </Typography>
          <List dense>
            <ListItem disablePadding>
              <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>• Patient records and profiles</Typography>} />
            </ListItem>
            <ListItem disablePadding>
              <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>• Diet plans and nutritional data</Typography>} />
            </ListItem>
            <ListItem disablePadding>
              <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>• Reports and analytics</Typography>} />
            </ListItem>
            <ListItem disablePadding>
              <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>• System settings and preferences</Typography>} />
            </ListItem>
          </List>
          <Alert severity="info" sx={{ mt: 2, borderRadius: 2, boxShadow: 'none' }}>
            The backup process may take several minutes depending on the amount of data.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e0f2f1' }}>
          <Button onClick={() => setBackupDialog(false)} sx={{ color: '#6b7280', textTransform: 'none' }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleBackup}
            disabled={loading}
            sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, textTransform: 'none' }}
          >
            {loading ? 'Creating Backup...' : 'Start Backup'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings;
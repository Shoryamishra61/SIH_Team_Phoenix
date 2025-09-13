import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Divider,
  CircularProgress,
  Container,
  Paper,
  Grid,
  Avatar,
  Fade,
  Slide
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
  Login as LoginIcon,
  Security as SecurityIcon,
  HealthAndSafety as HealthIcon,
  Psychology as PsychologyIcon
} from '@mui/icons-material';
import { useAuth, LoginCredentials } from '../../contexts/AuthContext';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';

const Login: React.FC = () => {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isLoading, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    if (error) {
      setLocalError(error);
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();
    setIsSubmitting(true);

    try {
      await login(credentials);
    } catch (err: any) {
      setLocalError(err.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof LoginCredentials) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = field === 'rememberMe' ? e.target.checked : e.target.value;
    setCredentials(prev => ({ ...prev, [field]: value }));
    if (localError) setLocalError(null);
    if (error) clearError();
  };

  const features = [
    {
      icon: <PsychologyIcon sx={{ fontSize: 32, color: '#8b5cf6' }} />,
      title: 'AI-Powered Analysis',
      description: 'Advanced machine learning for personalized Ayurvedic nutrition'
    },
    {
      icon: <HealthIcon sx={{ fontSize: 32, color: '#10b981' }} />,
      title: 'Holistic Health',
      description: 'Integrating traditional wisdom with modern nutritional science'
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 32, color: '#3b82f6' }} />,
      title: 'HIPAA Compliant',
      description: 'Enterprise-grade security for patient data protection'
    }
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        py: 4
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="center">
          {/* Left Side - Branding & Features */}
          <Grid item xs={12} md={6}>
            <Fade in timeout={800}>
              <Box sx={{ color: 'white', pr: { md: 4 } }}>
                {/* Logo & Title */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                  <Avatar
                    sx={{
                      width: 64,
                      height: 64,
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      mr: 3
                    }}
                  >
                    <PsychologyIcon sx={{ fontSize: 32 }} />
                  </Avatar>
                  <Box>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 800,
                        mb: 1,
                        background: 'linear-gradient(45deg, #ffffff 30%, #e0e7ff 90%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}
                    >
                      NutriVeda
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 300 }}>
                      AI-Powered Ayurvedic Nutrition Platform
                    </Typography>
                  </Box>
                </Box>

                {/* Features */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Transform Healthcare with Ancient Wisdom
                  </Typography>
                  <Grid container spacing={3}>
                    {features.map((feature, index) => (
                      <Grid item xs={12} key={index}>
                        <Slide in timeout={1000 + index * 200} direction="right">
                          <Paper
                            sx={{
                              p: 3,
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              backdropFilter: 'blur(10px)',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              borderRadius: 3,
                              color: 'white'
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                              {feature.icon}
                              <Typography
                                variant="h6"
                                sx={{ ml: 2, fontWeight: 600 }}
                              >
                                {feature.title}
                              </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                              {feature.description}
                            </Typography>
                          </Paper>
                        </Slide>
                      </Grid>
                    ))}
                  </Grid>
                </Box>

                {/* Stats */}
                <Box sx={{ display: 'flex', gap: 4, opacity: 0.9 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      500+
                    </Typography>
                    <Typography variant="body2">Practitioners</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      10K+
                    </Typography>
                    <Typography variant="body2">Patients</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      95%
                    </Typography>
                    <Typography variant="body2">Satisfaction</Typography>
                  </Box>
                </Box>
              </Box>
            </Fade>
          </Grid>

          {/* Right Side - Login Form */}
          <Grid item xs={12} md={6}>
            <Slide in timeout={600} direction="left">
              <Card
                sx={{
                  maxWidth: 480,
                  mx: 'auto',
                  borderRadius: 4,
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)'
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Avatar
                      sx={{
                        width: 56,
                        height: 56,
                        mx: 'auto',
                        mb: 2,
                        backgroundColor: '#8b5cf6'
                      }}
                    >
                      <LoginIcon sx={{ fontSize: 28 }} />
                    </Avatar>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        color: '#1e293b',
                        mb: 1
                      }}
                    >
                      Welcome Back
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#64748b' }}>
                      Sign in to your NutriVeda account
                    </Typography>
                  </Box>

                  {(localError || error) && (
                    <Alert
                      severity="error"
                      sx={{ mb: 3, borderRadius: 2 }}
                      onClose={() => {
                        setLocalError(null);
                        clearError();
                      }}
                    >
                      {localError || error}
                    </Alert>
                  )}

                  <form onSubmit={handleSubmit}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      type="email"
                      value={credentials.email}
                      onChange={handleInputChange('email')}
                      required
                      sx={{ mb: 3 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon sx={{ color: '#64748b' }} />
                          </InputAdornment>
                        ),
                        sx: { borderRadius: 2 }
                      }}
                      InputLabelProps={{
                        sx: { color: '#64748b' }
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      value={credentials.password}
                      onChange={handleInputChange('password')}
                      required
                      sx={{ mb: 3 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockIcon sx={{ color: '#64748b' }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              sx={{ color: '#64748b' }}
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                        sx: { borderRadius: 2 }
                      }}
                      InputLabelProps={{
                        sx: { color: '#64748b' }
                      }}
                    />

                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 4
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={credentials.rememberMe}
                            onChange={handleInputChange('rememberMe')}
                            sx={{
                              color: '#8b5cf6',
                              '&.Mui-checked': {
                                color: '#8b5cf6'
                              }
                            }}
                          />
                        }
                        label={
                          <Typography variant="body2" sx={{ color: '#64748b' }}>
                            Remember me
                          </Typography>
                        }
                      />
                      <Link
                        component={RouterLink}
                        to="/forgot-password"
                        sx={{
                          color: '#8b5cf6',
                          textDecoration: 'none',
                          fontSize: '0.875rem',
                          fontWeight: 500,
                          '&:hover': {
                            textDecoration: 'underline'
                          }
                        }}
                      >
                        Forgot password?
                      </Link>
                    </Box>

                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      size="large"
                      disabled={isLoading || isSubmitting}
                      sx={{
                        py: 1.5,
                        borderRadius: 3,
                        textTransform: 'none',
                        fontSize: '1rem',
                        fontWeight: 600,
                        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                        boxShadow: '0 4px 15px 0 rgba(139, 92, 246, 0.3)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                          boxShadow: '0 6px 20px 0 rgba(139, 92, 246, 0.4)'
                        },
                        '&:disabled': {
                          background: '#e2e8f0',
                          color: '#94a3b8'
                        }
                      }}
                    >
                      {(isLoading || isSubmitting) ? (
                        <CircularProgress size={24} sx={{ color: 'white' }} />
                      ) : (
                        'Sign In'
                      )}
                    </Button>
                  </form>

                  <Divider sx={{ my: 4 }}>
                    <Typography variant="body2" sx={{ color: '#64748b', px: 2 }}>
                      New to NutriVeda?
                    </Typography>
                  </Divider>

                  <Button
                    component={RouterLink}
                    to="/register"
                    fullWidth
                    variant="outlined"
                    size="large"
                    sx={{
                      py: 1.5,
                      borderRadius: 3,
                      textTransform: 'none',
                      fontSize: '1rem',
                      fontWeight: 600,
                      borderColor: '#8b5cf6',
                      color: '#8b5cf6',
                      '&:hover': {
                        borderColor: '#7c3aed',
                        backgroundColor: 'rgba(139, 92, 246, 0.04)'
                      }
                    }}
                  >
                    Create Account
                  </Button>

                  {/* Security Notice */}
                  <Box
                    sx={{
                      mt: 4,
                      p: 2,
                      backgroundColor: '#f8fafc',
                      borderRadius: 2,
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <SecurityIcon sx={{ fontSize: 16, color: '#64748b', mr: 1 }} />
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 600, color: '#374151' }}
                      >
                        HIPAA Compliant & Secure
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      Your data is protected with enterprise-grade security and
                      encryption standards.
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Slide>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Login;
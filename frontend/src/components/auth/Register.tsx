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
  Stepper,
  Step,
  StepLabel,
  Container,
  Paper,
  Grid,
  Avatar,
  Fade,
  Slide,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  LinearProgress,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Security as SecurityIcon,
  CheckCircle as CheckIcon,
  Psychology as PsychologyIcon,
  ArrowBack,
  ArrowForward
} from '@mui/icons-material';
import { useAuth, RegisterData, UserRole } from '../../contexts/AuthContext';
import { useNavigate, Link as RouterLink } from 'react-router-dom';

interface RegistrationStep {
  label: string;
  description: string;
}

const steps: RegistrationStep[] = [
  { label: 'Account Type', description: 'Choose your role' },
  { label: 'Personal Info', description: 'Basic information' },
  { label: 'Clinic Details', description: 'Organization info' },
  { label: 'Verification', description: 'Complete setup' }
];

const Register: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<RegisterData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    role: 'Practitioner',
    clinicName: '',
    clinicAddress: '',
    clinicPhone: '',
    specialization: [],
    licenseNumber: '',
    acceptTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const { register, isLoading, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      setLocalError(error);
    }
  }, [error]);

  // Password strength calculation
  useEffect(() => {
    const calculateStrength = (password: string) => {
      let strength = 0;
      if (password.length >= 8) strength += 25;
      if (/[A-Z]/.test(password)) strength += 25;
      if (/[0-9]/.test(password)) strength += 25;
      if (/[^A-Za-z0-9]/.test(password)) strength += 25;
      return strength;
    };
    setPasswordStrength(calculateStrength(formData.password));
  }, [formData.password]);

  const handleInputChange = (field: keyof RegisterData) => (
    e: React.ChangeEvent<HTMLInputElement | { value: unknown }>
  ) => {
    const value = field === 'acceptTerms' 
      ? (e.target as HTMLInputElement).checked 
      : e.target.value;
    
    setFormData(prev => ({ ...prev, [field]: value }));
    if (localError) setLocalError(null);
    if (error) clearError();
  };

  const handleSpecializationChange = (specialization: string[]) => {
    setFormData(prev => ({ ...prev, specialization }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0:
        return !!formData.role;
      case 1:
        return !!(formData.firstName && formData.lastName && formData.email && 
                 formData.password && formData.confirmPassword && 
                 formData.password === formData.confirmPassword &&
                 passwordStrength >= 75);
      case 2:
        if (formData.role === 'ClinicAdmin') {
          return !!(formData.clinicName && formData.clinicAddress && formData.clinicPhone);
        }
        return !!(formData.phone && formData.licenseNumber);
      case 3:
        return formData.acceptTerms;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    } else {
      setLocalError('Please complete all required fields correctly.');
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
    setLocalError(null);
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) {
      setLocalError('Please accept the terms and conditions.');
      return;
    }

    setLocalError(null);
    clearError();
    setIsSubmitting(true);

    try {
      await register(formData);
    } catch (err: any) {
      setLocalError(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 25) return '#ef4444';
    if (passwordStrength < 50) return '#f97316';
    if (passwordStrength < 75) return '#eab308';
    return '#22c55e';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 25) return 'Weak';
    if (passwordStrength < 50) return 'Fair';
    if (passwordStrength < 75) return 'Good';
    return 'Strong';
  };

  const specializations = [
    'Ayurvedic Medicine',
    'Panchakarma',
    'Herbal Medicine',
    'Yoga Therapy',
    'Nutrition & Dietetics',
    'Pulse Diagnosis',
    'Marma Therapy',
    'Rasayana Therapy'
  ];

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, textAlign: 'center' }}>
              Choose Your Account Type
            </Typography>
            <Grid container spacing={3}>
              {[
                {
                  role: 'ClinicAdmin' as UserRole,
                  title: 'Clinic Administrator',
                  description: 'Manage clinic operations, staff, and settings',
                  icon: <BusinessIcon sx={{ fontSize: 32 }} />,
                  color: '#3b82f6'
                },
                {
                  role: 'Practitioner' as UserRole,
                  title: 'Ayurvedic Practitioner',
                  description: 'Provide consultations and manage patients',
                  icon: <PsychologyIcon sx={{ fontSize: 32 }} />,
                  color: '#8b5cf6'
                },
                {
                  role: 'FrontDesk' as UserRole,
                  title: 'Front Desk Staff',
                  description: 'Handle appointments and patient check-ins',
                  icon: <PersonIcon sx={{ fontSize: 32 }} />,
                  color: '#10b981'
                }
              ].map((option) => (
                <Grid item xs={12} key={option.role}>
                  <Paper
                    sx={{
                      p: 3,
                      cursor: 'pointer',
                      border: formData.role === option.role ? `2px solid ${option.color}` : '2px solid transparent',
                      backgroundColor: formData.role === option.role ? `${option.color}10` : 'white',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        backgroundColor: `${option.color}08`,
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
                      }
                    }}
                    onClick={() => setFormData(prev => ({ ...prev, role: option.role }))}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                        sx={{
                          backgroundColor: option.color,
                          width: 56,
                          height: 56,
                          mr: 3
                        }}
                      >
                        {option.icon}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                          {option.title}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#64748b' }}>
                          {option.description}
                        </Typography>
                      </Box>
                      {formData.role === option.role && (
                        <CheckIcon sx={{ color: option.color, fontSize: 28 }} />
                      )}
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, textAlign: 'center' }}>
              Personal Information
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={formData.firstName}
                  onChange={handleInputChange('firstName')}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon sx={{ color: '#64748b' }} />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={formData.lastName}
                  onChange={handleInputChange('lastName')}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon sx={{ color: '#64748b' }} />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon sx={{ color: '#64748b' }} />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleInputChange('password')}
                  required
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
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                {formData.password && (
                  <Box sx={{ mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={passwordStrength}
                        sx={{
                          flex: 1,
                          mr: 2,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: '#e2e8f0',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: getPasswordStrengthColor(),
                            borderRadius: 3
                          }
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          color: getPasswordStrengthColor(),
                          fontWeight: 600,
                          minWidth: 50
                        }}
                      >
                        {getPasswordStrengthText()}
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      Use 8+ characters with uppercase, lowercase, numbers, and symbols
                    </Typography>
                  </Box>
                )}
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleInputChange('confirmPassword')}
                  required
                  error={formData.confirmPassword !== '' && formData.password !== formData.confirmPassword}
                  helperText={
                    formData.confirmPassword !== '' && formData.password !== formData.confirmPassword
                      ? 'Passwords do not match'
                      : ''
                  }
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: '#64748b' }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          edge="end"
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, textAlign: 'center' }}>
              {formData.role === 'ClinicAdmin' ? 'Clinic Information' : 'Professional Details'}
            </Typography>
            <Grid container spacing={3}>
              {formData.role === 'ClinicAdmin' ? (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Clinic Name"
                      value={formData.clinicName}
                      onChange={handleInputChange('clinicName')}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <BusinessIcon sx={{ color: '#64748b' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Clinic Address"
                      value={formData.clinicAddress}
                      onChange={handleInputChange('clinicAddress')}
                      required
                      multiline
                      rows={3}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocationIcon sx={{ color: '#64748b' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Clinic Phone"
                      value={formData.clinicPhone}
                      onChange={handleInputChange('clinicPhone')}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneIcon sx={{ color: '#64748b' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                </>
              ) : (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={formData.phone}
                      onChange={handleInputChange('phone')}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneIcon sx={{ color: '#64748b' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="License Number"
                      value={formData.licenseNumber}
                      onChange={handleInputChange('licenseNumber')}
                      required
                      helperText="Your professional license or certification number"
                    />
                  </Grid>
                  {formData.role === 'Practitioner' && (
                    <Grid item xs={12}>
                      <FormControl fullWidth>
                        <InputLabel>Specializations</InputLabel>
                        <Select
                          multiple
                          value={formData.specialization}
                          onChange={(e) => handleSpecializationChange(e.target.value as string[])}
                          renderValue={(selected) => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {(selected as string[]).map((value) => (
                                <Chip key={value} label={value} size="small" />
                              ))}
                            </Box>
                          )}
                        >
                          {specializations.map((spec) => (
                            <MenuItem key={spec} value={spec}>
                              {spec}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  )}
                </>
              )}
            </Grid>
          </Box>
        );

      case 3:
        return (
          <Box sx={{ textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                mx: 'auto',
                mb: 3,
                backgroundColor: '#22c55e'
              }}
            >
              <CheckIcon sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
              Almost Ready!
            </Typography>
            <Typography variant="body1" sx={{ color: '#64748b', mb: 4 }}>
              Please review and accept our terms to complete your registration.
            </Typography>

            <Paper sx={{ p: 3, mb: 4, textAlign: 'left', backgroundColor: '#f8fafc' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Account Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Name:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {formData.firstName} {formData.lastName}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Role:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {formData.role === 'ClinicAdmin' ? 'Clinic Administrator' :
                     formData.role === 'Practitioner' ? 'Ayurvedic Practitioner' : 'Front Desk Staff'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Email:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {formData.email}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>

            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.acceptTerms}
                  onChange={handleInputChange('acceptTerms')}
                  sx={{
                    color: '#8b5cf6',
                    '&.Mui-checked': {
                      color: '#8b5cf6'
                    }
                  }}
                />
              }
              label={
                <Typography variant="body2">
                  I agree to the{' '}
                  <Link href="/terms" target="_blank" sx={{ color: '#8b5cf6' }}>
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" target="_blank" sx={{ color: '#8b5cf6' }}>
                    Privacy Policy
                  </Link>
                </Typography>
              }
            />
          </Box>
        );

      default:
        return null;
    }
  };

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
      <Container maxWidth="md">
        <Fade in timeout={800}>
          <Card
            sx={{
              borderRadius: 4,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              {/* Header */}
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
                  <PsychologyIcon sx={{ fontSize: 28 }} />
                </Avatar>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    color: '#1e293b',
                    mb: 1
                  }}
                >
                  Join NutriVeda
                </Typography>
                <Typography variant="body1" sx={{ color: '#64748b' }}>
                  Create your account to start transforming healthcare
                </Typography>
              </Box>

              {/* Stepper */}
              <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((step, index) => (
                  <Step key={step.label}>
                    <StepLabel
                      sx={{
                        '& .MuiStepLabel-label': {
                          fontSize: '0.875rem',
                          fontWeight: activeStep === index ? 600 : 400
                        }
                      }}
                    >
                      {step.label}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>

              {/* Error Alert */}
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

              {/* Step Content */}
              <Box sx={{ mb: 4, minHeight: 400 }}>
                {renderStepContent()}
              </Box>

              {/* Navigation Buttons */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  startIcon={<ArrowBack />}
                  sx={{
                    textTransform: 'none',
                    color: '#64748b',
                    '&:disabled': {
                      color: '#cbd5e1'
                    }
                  }}
                >
                  Back
                </Button>

                {activeStep === steps.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={!validateStep(activeStep) || isLoading || isSubmitting}
                    variant="contained"
                    size="large"
                    sx={{
                      px: 4,
                      py: 1.5,
                      borderRadius: 3,
                      textTransform: 'none',
                      fontSize: '1rem',
                      fontWeight: 600,
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)'
                      }
                    }}
                  >
                    {(isLoading || isSubmitting) ? (
                      <CircularProgress size={24} sx={{ color: 'white' }} />
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    disabled={!validateStep(activeStep)}
                    variant="contained"
                    endIcon={<ArrowForward />}
                    sx={{
                      px: 4,
                      py: 1.5,
                      borderRadius: 3,
                      textTransform: 'none',
                      fontSize: '1rem',
                      fontWeight: 600,
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)'
                      }
                    }}
                  >
                    Next
                  </Button>
                )}
              </Box>

              <Divider sx={{ my: 4 }} />

              {/* Login Link */}
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: '#64748b' }}>
                  Already have an account?{' '}
                  <Link
                    component={RouterLink}
                    to="/login"
                    sx={{
                      color: '#8b5cf6',
                      textDecoration: 'none',
                      fontWeight: 500,
                      '&:hover': {
                        textDecoration: 'underline'
                      }
                    }}
                  >
                    Sign in here
                  </Link>
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Fade>
      </Container>
    </Box>
  );
};

export default Register;
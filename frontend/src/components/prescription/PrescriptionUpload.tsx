import React, { useState, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  LinearProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  IconButton,
  Tooltip,
  Card, CardContent,
  TextField,
  Switch
} from '@mui/material';
import {
  UploadFile as UploadIcon,
  Description as FileTextIcon,
  CloudDownload as DownloadIcon,
  CalendarMonth as CalendarIcon,
  AccessTime as ClockIcon,
  CheckCircleOutline as CheckCircleIcon,
  ErrorOutline as AlertCircleIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { parsePrescription, generateDietPlanFromPrescription, exportDietPlanPdf, exportDietPlanExcel, PrescriptionData, GeneratedDietPlan } from '../../services/api';
import { usePatient } from '../../contexts/PatientContext';

const Input = styled('input')({
  display: 'none',
});

interface PrescriptionUploadProps {
  showNotification: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
}

const PrescriptionUpload: React.FC<PrescriptionUploadProps> = ({ showNotification }) => {
  const { patients, isLoading: patientsLoading, error: patientsError } = usePatient();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prescriptionData, setPrescriptionData] = useState<PrescriptionData | null>(null);
  const [dietPlan, setDietPlan] = useState<GeneratedDietPlan | null>(null);
  const [duration, setDuration] = useState<'weekly' | 'monthly' | 'quarterly'>('weekly');
  const [preferences, setPreferences] = useState({
    vegetarian: true,
    allergies: '',
    preferences: ''
  });
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/tiff', 'image/webp'];
      if (validTypes.includes(selectedFile.type)) {
        setFile(selectedFile);
        setError(null);
        setPrescriptionData(null); // Clear previous data
        setDietPlan(null); // Clear previous plan
      } else {
        setError('Please select a valid file (PDF or image)');
        showNotification('Invalid file type. Please select a PDF or image.', 'error');
      }
    }
  }, [showNotification]);

  const uploadAndParse = async () => {
    if (!file) {
      setError('No file selected.');
      showNotification('No file selected for upload.', 'warning');
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const parsedData = await parsePrescription(file);
      setUploadProgress(100);
      setPrescriptionData(parsedData);
      showNotification('Prescription parsed successfully!', 'success');
    } catch (err: any) {
      setError(err.message || 'Failed to upload and parse prescription');
      showNotification(err.message || 'Failed to upload and parse prescription.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const generateDietPlan = async () => {
    if (!prescriptionData || !selectedPatientId) {
      setError('Please upload a prescription and select a patient first.');
      showNotification('Please upload a prescription and select a patient first.', 'warning');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const generatedPlan = await generateDietPlanFromPrescription({
        parsed: prescriptionData,
        duration,
        preferences: {
          vegetarian: preferences.vegetarian,
          allergies: preferences.allergies.split(',').map(a => a.trim()).filter(Boolean),
          preferences: preferences.preferences.split(',').map(p => p.trim()).filter(Boolean),
          patientId: selectedPatientId
        }
      });
      setDietPlan(generatedPlan);
      showNotification('Diet plan generated successfully!', 'success');
    } catch (err: any) {
      setError(err.message || 'Failed to generate diet plan');
      showNotification(err.message || 'Failed to generate diet plan.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const exportPDF = async () => {
    if (!dietPlan) {
      showNotification('No diet plan to export.', 'warning');
      return;
    }

    try {
      const blob = await exportDietPlanPdf(dietPlan);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `diet-plan-${dietPlan.duration}-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showNotification('PDF exported successfully!', 'success');
    } catch (err: any) {
      setError(err.message || 'PDF export failed');
      showNotification(err.message || 'PDF export failed.', 'error');
    }
  };

  const exportExcel = async () => {
    if (!dietPlan) {
      showNotification('No diet plan to export.', 'warning');
      return;
    }

    try {
      const blob = await exportDietPlanExcel(dietPlan);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `diet-plan-${dietPlan.duration}-${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showNotification('Excel exported successfully!', 'success');
    } catch (err: any) {
      setError(err.message || 'Excel export failed');
      showNotification(err.message || 'Excel export failed.', 'error');
    }
  };

  const currentPatient = selectedPatientId ? patients.find(p => p.id === selectedPatientId) : null;

  return (
    <Box sx={{ p: 3, bgcolor: '#f0fdf4', minHeight: '100vh' }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', color: '#166534', mb: 1 }}>
            NutriVeda Diet Plan Generator
          </Typography>
          <Typography variant="body1" sx={{ color: '#34d399', fontSize: '1.125rem' }}>
            Upload your prescription and get personalized Ayurvedic diet plans
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, boxShadow: 1, borderRadius: 2 }}>
            <AlertCircleIcon sx={{ mr: 1 }} />
            {error}
          </Alert>
        )}

        <Grid container spacing={4}>
          {/* Left Column: Upload and Patient/Preferences */}
          <Grid item xs={12} lg={6}>
            <Card sx={{ p: 3, borderRadius: 3, boxShadow: 3, border: '1px solid #bbf7d0' }}>
              <Typography variant="h5" component="h2" sx={{ fontWeight: 'semibold', color: '#166534', mb: 3, display: 'flex', alignItems: 'center' }}>
                <UploadIcon sx={{ mr: 1 }} /> Upload Prescription
              </Typography>
              
              <Paper
                variant="outlined"
                sx={{
                  p: 6,
                  mb: 3,
                  textAlign: 'center',
                  borderStyle: 'dashed',
                  borderColor: '#34d399',
                  backgroundColor: '#f0fdf4',
                  cursor: 'pointer',
                  '&:hover': { borderColor: '#16a34a', bgcolor: '#e0f2f1' },
                  transition: 'all 0.3s ease-in-out',
                  borderRadius: 2
                }}
              >
                <label htmlFor="file-upload">
                  <Input id="file-upload" type="file" accept=".pdf,.jpg,.jpeg,.png,.tiff,.webp" onChange={handleFileSelect} />
                  <FileTextIcon sx={{ fontSize: 60, color: '#16a34a', mx: 'auto', mb: 2 }} />
                  <Typography variant="body1" sx={{ color: '#166534', fontWeight: 'medium', mb: 1 }}>
                    {file ? file.name : 'Click to upload prescription'}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#34d399' }}>
                    Supports PDF, JPEG, PNG, TIFF, WebP
                  </Typography>
                </label>
              </Paper>

              {file && (
                <Box sx={{ mt: 3 }}>
                  {isUploading && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="body2" sx={{ color: '#166534', mb: 1 }}>
                        Uploading and Parsing... {uploadProgress}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={uploadProgress}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: '#dcfce7',
                          '& .MuiLinearProgress-bar': { bgcolor: '#16a34a' }
                        }}
                      />
                    </Box>
                  )}
                  
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={isUploading ? <RefreshIcon className="animate-spin" /> : <CheckCircleIcon />}
                    onClick={uploadAndParse}
                    disabled={isUploading}
                    sx={{
                      bgcolor: '#16a34a',
                      '&:hover': { bgcolor: '#15803d' },
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 'bold',
                      borderRadius: 2
                    }}
                  >
                    {isUploading ? 'Processing...' : 'Parse Prescription'}
                  </Button>
                </Box>
              )}

              <Box sx={{ mt: 4 }}>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 'semibold', color: '#166534', mb: 3 }}>
                  Diet Preferences
                </Typography>
                
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel id="patient-select-label">Select Patient</InputLabel>
                  <Select
                    labelId="patient-select-label"
                    value={selectedPatientId || ''}
                    label="Select Patient"
                    onChange={(e) => setSelectedPatientId(e.target.value as string)}
                    disabled={patientsLoading}
                    sx={{ borderRadius: 2 }}
                  >
                    {patientsLoading && <MenuItem disabled>Loading patients...</MenuItem>}
                    {patientsError && <MenuItem disabled>Error loading patients</MenuItem>}
                    {patients.length === 0 && !patientsLoading && (
                      <MenuItem disabled>No patients available</MenuItem>
                    )}
                    {patients.map(patient => (
                      <MenuItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName} ({patient.ayurvedicProfile.dominantDosha})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel id="duration-select-label">Plan Duration</InputLabel>
                  <Select
                    labelId="duration-select-label"
                    value={duration}
                    label="Plan Duration"
                    onChange={(e) => setDuration(e.target.value as 'weekly' | 'monthly' | 'quarterly')}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="weekly">Weekly (7 days)</MenuItem>
                    <MenuItem value="monthly">Monthly (30 days)</MenuItem>
                    <MenuItem value="quarterly">Quarterly (90 days)</MenuItem>
                  </Select>
                </FormControl>

                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences.vegetarian}
                      onChange={(e) => setPreferences(prev => ({ ...prev, vegetarian: e.target.checked }))}
                      color="success"
                    />
                  }
                  label="Vegetarian Diet"
                  sx={{ mb: 2, color: '#374151' }}
                />

                <TextField
                  fullWidth
                  label="Allergies (comma-separated)"
                  value={preferences.allergies}
                  onChange={(e) => setPreferences(prev => ({ ...prev, allergies: e.target.value }))}
                  placeholder="e.g., nuts, dairy, gluten"
                  variant="outlined"
                  size="small"
                  sx={{ mb: 2, borderRadius: 2 }}
                />

                <TextField
                  fullWidth
                  label="Food Preferences (comma-separated)"
                  value={preferences.preferences}
                  onChange={(e) => setPreferences(prev => ({ ...prev, preferences: e.target.value }))}
                  placeholder="e.g., spicy, mild, sweet"
                  variant="outlined"
                  size="small"
                  sx={{ mb: 3, borderRadius: 2 }}
                />

                {prescriptionData && selectedPatientId && (
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={isGenerating ? <RefreshIcon className="animate-spin" /> : <CalendarIcon />}
                    onClick={generateDietPlan}
                    disabled={isGenerating}
                    sx={{
                      bgcolor: '#34d399',
                      '&:hover': { bgcolor: '#10b981' },
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 'bold',
                      borderRadius: 2
                    }}
                  >
                    {isGenerating ? 'Generating...' : 'Generate Diet Plan'}
                  </Button>
                )}
              </Box>
            </Card>
          </Grid>

          {/* Right Column: Parsed Data and Generated Plan */}
          <Grid item xs={12} lg={6}>
            {prescriptionData && (
              <Card sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: 3, border: '1px solid #bbf7d0' }}>
                <Typography variant="h5" component="h3" sx={{ fontWeight: 'semibold', color: '#166534', mb: 3 }}>
                  Parsed Prescription Data
                </Typography>
                <Grid container spacing={2}>
                  {prescriptionData.patientInfo && (
                    <Grid item xs={12} md={6}>
                      <Typography variant="h6" sx={{ fontWeight: 'medium', color: '#34d399', mb: 1 }}>
                        Patient Information
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #dcfce7' }}>
                        <Typography variant="body2"><strong>Name:</strong> {prescriptionData.patientInfo.name || 'N/A'}</Typography>
                        <Typography variant="body2"><strong>Age:</strong> {prescriptionData.patientInfo.age || 'N/A'}</Typography>
                        <Typography variant="body2"><strong>Gender:</strong> {prescriptionData.patientInfo.gender || 'N/A'}</Typography>
                      </Paper>
                    </Grid>
                  )}
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" sx={{ fontWeight: 'medium', color: '#34d399', mb: 1 }}>
                      Inferred Dosha
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #dcfce7' }}>
                      <Typography variant="body2" sx={{ textTransform: 'capitalize', fontWeight: 'bold', color: '#166534' }}>
                        {prescriptionData.inferredDosha || 'N/A'}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Card>
            )}

            {dietPlan && (
              <Card sx={{ p: 3, borderRadius: 3, boxShadow: 3, border: '1px solid #bbf7d0' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h5" component="h3" sx={{ fontWeight: 'semibold', color: '#166534' }}>
                    Your Personalized Diet Plan
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="Export as PDF">
                      <Button
                        variant="contained"
                        startIcon={<DownloadIcon />}
                        onClick={exportPDF}
                        sx={{ bgcolor: '#ef4444', '&:hover': { bgcolor: '#dc2626' }, borderRadius: 2 }}
                      >
                        PDF
                      </Button>
                    </Tooltip>
                    <Tooltip title="Export as Excel">
                      <Button
                        variant="contained"
                        startIcon={<DownloadIcon />}
                        onClick={exportExcel}
                        sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#047857' }, borderRadius: 2 }}
                      >
                        Excel
                      </Button>
                    </Tooltip>
                  </Box>
                </Box>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={12} md={4}>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #dcfce7' }}>
                      <Typography variant="h6" sx={{ fontWeight: 'semibold', color: '#166534', mb: 1 }}>Plan Details</Typography>
                      <Typography variant="body2"><strong>Duration:</strong> {dietPlan.duration} ({dietPlan.totalDays} days)</Typography>
                      <Typography variant="body2"><strong>Dosha:</strong> {dietPlan.dosha}</Typography>
                      <Typography variant="body2"><strong>Vegetarian:</strong> {dietPlan.vegetarian ? 'Yes' : 'No'}</Typography>
                    </Paper>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: '#ecfdf5', borderRadius: 2, border: '1px solid #d1fae5' }}>
                      <Typography variant="h6" sx={{ fontWeight: 'semibold', color: '#065f46', mb: 1 }}>Ayurvedic Principles</Typography>
                      <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        {dietPlan.principles.slice(0, 3).map((principle, index) => (
                          <li key={index}><Typography variant="body2">• {principle}</Typography></li>
                        ))}
                      </ul>
                    </Paper>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f0f9ff', borderRadius: 2, border: '1px solid #bae6fd' }}>
                      <Typography variant="h6" sx={{ fontWeight: 'semibold', color: '#0369a1', mb: 1 }}>Additional Notes</Typography>
                      <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        {dietPlan.notes.slice(0, 3).map((note, index) => (
                          <li key={index}><Typography variant="body2">• {note}</Typography></li>
                        ))}
                      </ul>
                    </Paper>
                  </Grid>
                </Grid>

                {/* Sample Days Display */}
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'semibold', color: '#166534', mb: 2 }}>Sample Meal Schedule</Typography>
                  {Object.entries(dietPlan.plan).slice(0, 3).map(([dayKey, dayData]: [string, any]) => (
                    <Paper key={dayKey} variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, border: '1px solid #dcfce7' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'medium', color: '#34d399', mb: 2 }}>
                        Day {dayKey.replace('day_', '')} - {dayData.dayName} ({dayData.date})
                      </Typography>
                      <Grid container spacing={2}>
                        {Object.entries(dayData.meals).map(([mealType, meal]: [string, any]) => (
                          <Grid item xs={12} sm={6} md={3} key={mealType}>
                            <Paper elevation={0} sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 1, border: '1px solid #e0f2f1' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 'medium', color: '#374151', textTransform: 'capitalize', mb: 0.5 }}>{mealType}</Typography>
                              <Typography variant="body2" sx={{ color: '#4b5563', mb: 0.5 }}>{meal.name}</Typography>
                              <Typography variant="caption" sx={{ color: '#6b7280', display: 'flex', alignItems: 'center' }}>
                                <ClockIcon sx={{ fontSize: 14, mr: 0.5 }} />
                                {meal.time}
                              </Typography>
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>
                    </Paper>
                  ))}
                  
                  {Object.keys(dietPlan.plan).length > 3 && (
                    <Typography variant="body2" sx={{ textAlign: 'center', color: '#34d399', fontWeight: 'medium', mt: 2 }}>
                      ... and {Object.keys(dietPlan.plan).length - 3} more days in your complete plan
                    </Typography>
                  )}
                </Box>
              </Card>
            )}
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default PrescriptionUpload;
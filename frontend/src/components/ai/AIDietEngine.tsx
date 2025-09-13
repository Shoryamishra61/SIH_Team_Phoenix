import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Switch,
  FormControlLabel,
  Slider,
  Paper,
  Divider,
  LinearProgress,
  Avatar,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Restaurant as RestaurantIcon,
  Science as ScienceIcon,
  Tune as TuneIcon,
  PlayArrow as PlayIcon,
  Refresh as RefreshIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Timeline as TimelineIcon,
  Speed as SpeedIcon
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface PatientProfile {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  constitution: {
    primary: 'vata' | 'pitta' | 'kapha';
    secondary?: 'vata' | 'pitta' | 'kapha';
    imbalance?: string[];
  };
  healthConditions: string[];
  allergies: string[];
  preferences: {
    dietary: string[];
    cuisine: string[];
    spiceLevel: number;
  };
  lifestyle: {
    activity: 'sedentary' | 'moderate' | 'active';
    stress: number;
    sleep: number;
  };
}

interface DietRecommendation {
  id: string;
  name: string;
  description: string;
  foods: FoodItem[];
  score: {
    overall: number;
    ayurvedic: number;
    nutritional: number;
    compatibility: number;
  };
  reasoning: string[];
  warnings?: string[];
  modifications?: string[];
}

interface FoodItem {
  id: string;
  name: string;
  category: string;
  quantity: string;
  timing: string;
  ayurvedicProperties: {
    rasa: string[];
    guna: string[];
    virya: string;
    vipaka: string;
    doshaEffect: {
      vata: 'increases' | 'decreases' | 'neutral';
      pitta: 'increases' | 'decreases' | 'neutral';
      kapha: 'increases' | 'decreases' | 'neutral';
    };
  };
  nutritionalInfo: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
}

const AIDietEngine: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile | null>(null);
  const [engineSettings, setEngineSettings] = useState({
    aiMode: true,
    strictness: 75,
    seasonalAdaptation: true,
    modernNutrition: true,
    ayurvedicPriority: 80,
    customRules: []
  });
  const [generatedRecommendations, setGeneratedRecommendations] = useState<DietRecommendation[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState<DietRecommendation | null>(null);

  // Sample patient data
  const samplePatient: PatientProfile = {
    id: '1',
    name: 'Priya Sharma',
    age: 32,
    gender: 'female',
    constitution: {
      primary: 'vata',
      secondary: 'pitta',
      imbalance: ['excess_vata', 'mild_pitta']
    },
    healthConditions: ['anxiety', 'digestive_issues'],
    allergies: ['dairy', 'nuts'],
    preferences: {
      dietary: ['vegetarian'],
      cuisine: ['indian', 'mediterranean'],
      spiceLevel: 3
    },
    lifestyle: {
      activity: 'moderate',
      stress: 7,
      sleep: 6
    }
  };

  const steps = [
    'Patient Selection',
    'AI Configuration',
    'Generation Process',
    'Review & Customize',
    'Finalize Plan'
  ];

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleGenerateDiet = async () => {
    setIsGenerating(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Generate sample recommendations
    const recommendations: DietRecommendation[] = [
      {
        id: '1',
        name: 'Vata-Balancing Nourishing Plan',
        description: 'A warming, grounding diet plan designed to pacify excess Vata while supporting digestive health',
        foods: [
          {
            id: 'f1',
            name: 'Warm Oatmeal with Ghee',
            category: 'breakfast',
            quantity: '1 cup',
            timing: '7:00 AM',
            ayurvedicProperties: {
              rasa: ['madhura'],
              guna: ['snigdha', 'guru'],
              virya: 'ushna',
              vipaka: 'madhura',
              doshaEffect: {
                vata: 'decreases',
                pitta: 'neutral',
                kapha: 'increases'
              }
            },
            nutritionalInfo: {
              calories: 320,
              protein: 8,
              carbs: 54,
              fat: 12,
              fiber: 8
            }
          },
          {
            id: 'f2',
            name: 'Kitchari with Vegetables',
            category: 'lunch',
            quantity: '1.5 cups',
            timing: '12:30 PM',
            ayurvedicProperties: {
              rasa: ['madhura', 'kashaya'],
              guna: ['laghu', 'snigdha'],
              virya: 'ushna',
              vipaka: 'madhura',
              doshaEffect: {
                vata: 'decreases',
                pitta: 'decreases',
                kapha: 'neutral'
              }
            },
            nutritionalInfo: {
              calories: 280,
              protein: 12,
              carbs: 45,
              fat: 8,
              fiber: 10
            }
          }
        ],
        score: {
          overall: 92,
          ayurvedic: 95,
          nutritional: 88,
          compatibility: 94
        },
        reasoning: [
          'Warm, cooked foods help ground excess Vata energy',
          'Ghee and oils provide necessary lubrication for Vata constitution',
          'Regular meal timing supports digestive fire (Agni)',
          'Avoids dairy and nuts as per patient allergies'
        ],
        warnings: [
          'Monitor portion sizes to prevent Kapha accumulation'
        ],
        modifications: [
          'Add ginger tea between meals for better digestion',
          'Include more warming spices in evening meals'
        ]
      },
      {
        id: '2',
        name: 'Balanced Tri-Dosha Plan',
        description: 'A comprehensive plan balancing all three doshas with modern nutritional considerations',
        foods: [],
        score: {
          overall: 87,
          ayurvedic: 85,
          nutritional: 92,
          compatibility: 84
        },
        reasoning: [
          'Incorporates modern nutritional requirements',
          'Balanced approach to dosha management',
          'Includes seasonal adaptations'
        ]
      }
    ];
    
    setGeneratedRecommendations(recommendations);
    setSelectedRecommendation(recommendations[0]);
    setIsGenerating(false);
    handleNext();
  };

  const engineMetrics = {
    processingSpeed: 2.3,
    accuracy: 94.2,
    patientSatisfaction: 96.8,
    practitionerApproval: 92.5
  };

  const doshaAnalysis = [
    { dosha: 'Vata', current: 75, target: 50, optimal: 33 },
    { dosha: 'Pitta', current: 45, target: 40, optimal: 33 },
    { dosha: 'Kapha', current: 30, target: 35, optimal: 33 }
  ];

  return (
    <Box sx={{ p: 3, backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar sx={{ backgroundColor: '#8b5cf6', width: 48, height: 48 }}>
            <PsychologyIcon />
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
              AI Diet Generation Engine
            </Typography>
            <Typography variant="body1" sx={{ color: '#64748b' }}>
              Intelligent Ayurvedic nutrition planning powered by machine learning
            </Typography>
          </Box>
        </Box>

        {/* Engine Status */}
        <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <SpeedIcon sx={{ fontSize: 32, mb: 1, opacity: 0.9 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {engineMetrics.processingSpeed}s
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Avg Processing Time
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <CheckCircleIcon sx={{ fontSize: 32, mb: 1, opacity: 0.9 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {engineMetrics.accuracy}%
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    AI Accuracy
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <TimelineIcon sx={{ fontSize: 32, mb: 1, opacity: 0.9 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {engineMetrics.patientSatisfaction}%
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Patient Satisfaction
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <PsychologyIcon sx={{ fontSize: 32, mb: 1, opacity: 0.9 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {engineMetrics.practitionerApproval}%
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Practitioner Approval
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>

      <Grid container spacing={3}>
        {/* Main Workflow */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
            <CardContent sx={{ p: 3 }}>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((label, index) => (
                  <Step key={label}>
                    <StepLabel>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {label}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      {index === 0 && (
                        <Box sx={{ py: 2 }}>
                          <Alert severity="info" sx={{ mb: 3 }}>
                            Patient profile loaded: {samplePatient.name}
                          </Alert>
                          <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                              <Paper sx={{ p: 2, borderRadius: 2 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                                  Constitution
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                  <Chip
                                    label={`Primary: ${samplePatient.constitution.primary}`}
                                    sx={{ backgroundColor: '#dbeafe', color: '#1d4ed8' }}
                                  />
                                  {samplePatient.constitution.secondary && (
                                    <Chip
                                      label={`Secondary: ${samplePatient.constitution.secondary}`}
                                      sx={{ backgroundColor: '#fef3c7', color: '#d97706' }}
                                    />
                                  )}
                                </Box>
                                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                                  Current Imbalances
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                  {samplePatient.constitution.imbalance?.map((imbalance) => (
                                    <Chip
                                      key={imbalance}
                                      label={imbalance.replace('_', ' ')}
                                      size="small"
                                      sx={{ backgroundColor: '#fee2e2', color: '#dc2626' }}
                                    />
                                  ))}
                                </Box>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Paper sx={{ p: 2, borderRadius: 2 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                                  Health Conditions
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                                  {samplePatient.healthConditions.map((condition) => (
                                    <Chip
                                      key={condition}
                                      label={condition.replace('_', ' ')}
                                      size="small"
                                      sx={{ backgroundColor: '#fef3c7', color: '#d97706' }}
                                    />
                                  ))}
                                </Box>
                                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                                  Allergies
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                  {samplePatient.allergies.map((allergy) => (
                                    <Chip
                                      key={allergy}
                                      label={allergy}
                                      size="small"
                                      sx={{ backgroundColor: '#fee2e2', color: '#dc2626' }}
                                    />
                                  ))}
                                </Box>
                              </Paper>
                            </Grid>
                          </Grid>
                        </Box>
                      )}

                      {index === 1 && (
                        <Box sx={{ py: 2 }}>
                          <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={engineSettings.aiMode}
                                    onChange={(e) => setEngineSettings(prev => ({ ...prev, aiMode: e.target.checked }))}
                                  />
                                }
                                label="AI-Powered Generation"
                              />
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={engineSettings.seasonalAdaptation}
                                    onChange={(e) => setEngineSettings(prev => ({ ...prev, seasonalAdaptation: e.target.checked }))}
                                  />
                                }
                                label="Seasonal Adaptation"
                              />
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={engineSettings.modernNutrition}
                                    onChange={(e) => setEngineSettings(prev => ({ ...prev, modernNutrition: e.target.checked }))}
                                  />
                                }
                                label="Modern Nutrition Integration"
                              />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
                                Ayurvedic Priority: {engineSettings.ayurvedicPriority}%
                              </Typography>
                              <Slider
                                value={engineSettings.ayurvedicPriority}
                                onChange={(e, value) => setEngineSettings(prev => ({ ...prev, ayurvedicPriority: value as number }))}
                                min={0}
                                max={100}
                                step={5}
                                marks
                                valueLabelDisplay="auto"
                              />
                              <Typography variant="body2" sx={{ fontWeight: 600, mb: 2, mt: 3 }}>
                                Rule Strictness: {engineSettings.strictness}%
                              </Typography>
                              <Slider
                                value={engineSettings.strictness}
                                onChange={(e, value) => setEngineSettings(prev => ({ ...prev, strictness: value as number }))}
                                min={0}
                                max={100}
                                step={5}
                                marks
                                valueLabelDisplay="auto"
                              />
                            </Grid>
                          </Grid>
                        </Box>
                      )}

                      {index === 2 && (
                        <Box sx={{ py: 2 }}>
                          {!isGenerating && generatedRecommendations.length === 0 && (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                              <Button
                                variant="contained"
                                size="large"
                                startIcon={<PlayIcon />}
                                onClick={handleGenerateDiet}
                                sx={{
                                  borderRadius: 3,
                                  textTransform: 'none',
                                  fontWeight: 600,
                                  px: 4,
                                  py: 1.5
                                }}
                              >
                                Generate AI Diet Plan
                              </Button>
                            </Box>
                          )}
                          
                          {isGenerating && (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                              <CircularProgress size={60} sx={{ mb: 2 }} />
                              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                                AI Engine Processing...
                              </Typography>
                              <Typography variant="body2" sx={{ color: '#64748b' }}>
                                Analyzing patient profile and generating personalized recommendations
                              </Typography>
                              <LinearProgress sx={{ mt: 3, borderRadius: 2 }} />
                            </Box>
                          )}
                        </Box>
                      )}

                      {index === 3 && selectedRecommendation && (
                        <Box sx={{ py: 2 }}>
                          <Alert severity="success" sx={{ mb: 3 }}>
                            Generated {generatedRecommendations.length} diet plan options
                          </Alert>
                          
                          <Grid container spacing={2}>
                            {generatedRecommendations.map((rec) => (
                              <Grid item xs={12} key={rec.id}>
                                <Paper
                                  sx={{
                                    p: 2,
                                    borderRadius: 2,
                                    border: selectedRecommendation?.id === rec.id ? '2px solid #3b82f6' : '1px solid #e2e8f0',
                                    cursor: 'pointer'
                                  }}
                                  onClick={() => setSelectedRecommendation(rec)}
                                >
                                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                                    <Box>
                                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {rec.name}
                                      </Typography>
                                      <Typography variant="body2" sx={{ color: '#64748b' }}>
                                        {rec.description}
                                      </Typography>
                                    </Box>
                                    <Chip
                                      label={`${rec.score.overall}% Match`}
                                      sx={{
                                        backgroundColor: rec.score.overall >= 90 ? '#dcfce7' : '#fef3c7',
                                        color: rec.score.overall >= 90 ? '#16a34a' : '#d97706',
                                        fontWeight: 600
                                      }}
                                    />
                                  </Box>
                                  
                                  <Grid container spacing={2}>
                                    <Grid item xs={3}>
                                      <Typography variant="caption" sx={{ color: '#64748b' }}>Ayurvedic</Typography>
                                      <LinearProgress
                                        variant="determinate"
                                        value={rec.score.ayurvedic}
                                        sx={{
                                          height: 6,
                                          borderRadius: 3,
                                          backgroundColor: '#e2e8f0',
                                          '& .MuiLinearProgress-bar': {
                                            backgroundColor: '#10b981',
                                            borderRadius: 3
                                          }
                                        }}
                                      />
                                    </Grid>
                                    <Grid item xs={3}>
                                      <Typography variant="caption" sx={{ color: '#64748b' }}>Nutritional</Typography>
                                      <LinearProgress
                                        variant="determinate"
                                        value={rec.score.nutritional}
                                        sx={{
                                          height: 6,
                                          borderRadius: 3,
                                          backgroundColor: '#e2e8f0',
                                          '& .MuiLinearProgress-bar': {
                                            backgroundColor: '#3b82f6',
                                            borderRadius: 3
                                          }
                                        }}
                                      />
                                    </Grid>
                                    <Grid item xs={3}>
                                      <Typography variant="caption" sx={{ color: '#64748b' }}>Compatibility</Typography>
                                      <LinearProgress
                                        variant="determinate"
                                        value={rec.score.compatibility}
                                        sx={{
                                          height: 6,
                                          borderRadius: 3,
                                          backgroundColor: '#e2e8f0',
                                          '& .MuiLinearProgress-bar': {
                                            backgroundColor: '#8b5cf6',
                                            borderRadius: 3
                                          }
                                        }}
                                      />
                                    </Grid>
                                  </Grid>
                                </Paper>
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      )}

                      <Box sx={{ mt: 2 }}>
                        <Button
                          disabled={index === 0}
                          onClick={handleBack}
                          sx={{ mr: 1 }}
                        >
                          Back
                        </Button>
                        <Button
                          variant="contained"
                          onClick={handleNext}
                          disabled={index === 2 && !generatedRecommendations.length}
                        >
                          {index === steps.length - 1 ? 'Finish' : 'Next'}
                        </Button>
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </CardContent>
          </Card>
        </Grid>

        {/* Side Panel */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            {/* Dosha Analysis */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  Current Dosha Analysis
                </Typography>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={doshaAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="dosha" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="current" fill="#ef4444" radius={[4, 4, 0, 0]} name="Current" />
                    <Bar dataKey="target" fill="#10b981" radius={[4, 4, 0, 0]} name="Target" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* AI Insights */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  AI Insights
                </Typography>
                <Stack spacing={2}>
                  <Alert severity="info" sx={{ borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Vata Imbalance Detected
                    </Typography>
                    <Typography variant="caption">
                      Recommend warm, grounding foods and regular meal timing
                    </Typography>
                  </Alert>
                  <Alert severity="warning" sx={{ borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Dairy Allergy Noted
                    </Typography>
                    <Typography variant="caption">
                      All dairy products excluded from recommendations
                    </Typography>
                  </Alert>
                  <Alert severity="success" sx={{ borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Seasonal Adaptation
                    </Typography>
                    <Typography variant="caption">
                      Winter foods prioritized for current season
                    </Typography>
                  </Alert>
                </Stack>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  Quick Actions
                </Typography>
                <Stack spacing={2}>
                  <Button
                    variant="outlined"
                    startIcon={<TuneIcon />}
                    fullWidth
                    sx={{ textTransform: 'none', borderRadius: 2 }}
                  >
                    Adjust Parameters
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    fullWidth
                    sx={{ textTransform: 'none', borderRadius: 2 }}
                  >
                    Regenerate Plan
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    fullWidth
                    sx={{ textTransform: 'none', borderRadius: 2 }}
                  >
                    Save Draft
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AIDietEngine;
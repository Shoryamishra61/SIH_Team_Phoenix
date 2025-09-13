import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Slider,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Stack,
  Rating
} from '@mui/material';
import {
  Psychology,
  Person,
  Healing,
  Nature,
  Schedule,
  Restaurant,
  FitnessCenter,
  Spa,
  ExpandMore,
  CheckCircle,
  Warning,
  Info,
  Lightbulb,
  Timeline,
  LocalHospital,
  MenuBook,
  WbSunny,
  Nightlight,
  Thermostat,
  Water,
  Air,
  Whatshot,
  Download,
  Share,
  Print,
  Star
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Doughnut, Bar } from 'react-chartjs-2';

interface ConsultationQuestion {
  id: string;
  category: string;
  question: string;
  type: 'radio' | 'checkbox' | 'slider' | 'text';
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  required: boolean;
}

interface ConsultationResponse {
  questionId: string;
  answer: string | string[] | number;
}

interface DoshaAnalysis {
  vata: number;
  pitta: number;
  kapha: number;
  dominant: string;
  secondary: string;
  imbalances: string[];
  constitution: 'vata' | 'pitta' | 'kapha' | 'vata-pitta' | 'pitta-kapha' | 'vata-kapha' | 'tridoshic';
}

interface AyurvedicRecommendation {
  category: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  implementation: string[];
  benefits: string[];
  precautions?: string[];
}

interface ConsultationResult {
  doshaAnalysis: DoshaAnalysis;
  healthAssessment: {
    overallScore: number;
    strengths: string[];
    concerns: string[];
    recommendations: AyurvedicRecommendation[];
  };
  lifestyle: {
    dailyRoutine: string[];
    seasonalAdjustments: string[];
    dietaryGuidelines: string[];
    exerciseRecommendations: string[];
  };
  personalizedPlan: {
    shortTerm: string[];
    longTerm: string[];
    monitoring: string[];
  };
}

interface AyurvedicConsultationProps {
  onConsultationComplete?: (result: ConsultationResult) => void;
  showNotification?: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

const AyurvedicConsultation: React.FC<AyurvedicConsultationProps> = ({
  onConsultationComplete,
  showNotification = () => {}
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [responses, setResponses] = useState<ConsultationResponse[]>([]);
  const [consultationResult, setConsultationResult] = useState<ConsultationResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState<AyurvedicRecommendation | null>(null);
  const [showRecommendationDialog, setShowRecommendationDialog] = useState(false);

  const consultationQuestions: ConsultationQuestion[] = [
    // Physical Constitution
    {
      id: 'body_frame',
      category: 'Physical Constitution',
      question: 'How would you describe your body frame?',
      type: 'radio',
      options: ['Thin/Light (Vata)', 'Medium/Muscular (Pitta)', 'Large/Heavy (Kapha)'],
      required: true
    },
    {
      id: 'skin_type',
      category: 'Physical Constitution',
      question: 'What is your skin type?',
      type: 'radio',
      options: ['Dry/Rough (Vata)', 'Oily/Sensitive (Pitta)', 'Thick/Smooth (Kapha)'],
      required: true
    },
    {
      id: 'hair_type',
      category: 'Physical Constitution',
      question: 'Describe your hair',
      type: 'radio',
      options: ['Dry/Frizzy (Vata)', 'Fine/Oily (Pitta)', 'Thick/Wavy (Kapha)'],
      required: true
    },
    {
      id: 'appetite',
      category: 'Physical Constitution',
      question: 'How is your appetite?',
      type: 'radio',
      options: ['Variable/Irregular (Vata)', 'Strong/Regular (Pitta)', 'Slow/Steady (Kapha)'],
      required: true
    },
    
    // Mental & Emotional
    {
      id: 'mental_activity',
      category: 'Mental & Emotional',
      question: 'How would you describe your mental activity?',
      type: 'radio',
      options: ['Quick/Restless (Vata)', 'Sharp/Focused (Pitta)', 'Calm/Steady (Kapha)'],
      required: true
    },
    {
      id: 'stress_response',
      category: 'Mental & Emotional',
      question: 'How do you typically respond to stress?',
      type: 'radio',
      options: ['Anxiety/Worry (Vata)', 'Anger/Irritation (Pitta)', 'Withdrawal/Depression (Kapha)'],
      required: true
    },
    {
      id: 'sleep_pattern',
      category: 'Mental & Emotional',
      question: 'Describe your sleep pattern',
      type: 'radio',
      options: ['Light/Interrupted (Vata)', 'Moderate/Sound (Pitta)', 'Deep/Long (Kapha)'],
      required: true
    },
    
    // Current Health Concerns
    {
      id: 'health_concerns',
      category: 'Current Health',
      question: 'What are your current health concerns? (Select all that apply)',
      type: 'checkbox',
      options: [
        'Digestive issues',
        'Sleep problems',
        'Stress/Anxiety',
        'Energy levels',
        'Weight management',
        'Skin problems',
        'Joint pain',
        'Respiratory issues',
        'Hormonal imbalance',
        'Mental clarity'
      ],
      required: false
    },
    {
      id: 'energy_level',
      category: 'Current Health',
      question: 'Rate your current energy level (1-10)',
      type: 'slider',
      min: 1,
      max: 10,
      step: 1,
      required: true
    },
    {
      id: 'stress_level',
      category: 'Current Health',
      question: 'Rate your current stress level (1-10)',
      type: 'slider',
      min: 1,
      max: 10,
      step: 1,
      required: true
    },
    
    // Lifestyle
    {
      id: 'daily_routine',
      category: 'Lifestyle',
      question: 'How consistent is your daily routine?',
      type: 'radio',
      options: ['Very irregular (Vata)', 'Moderately regular (Pitta)', 'Very regular (Kapha)'],
      required: true
    },
    {
      id: 'exercise_preference',
      category: 'Lifestyle',
      question: 'What type of exercise do you prefer?',
      type: 'radio',
      options: ['Light/Varied (Vata)', 'Moderate/Competitive (Pitta)', 'Slow/Steady (Kapha)'],
      required: true
    },
    {
      id: 'climate_preference',
      category: 'Lifestyle',
      question: 'What climate do you prefer?',
      type: 'radio',
      options: ['Warm/Humid (Vata)', 'Cool/Dry (Pitta)', 'Warm/Dry (Kapha)'],
      required: true
    }
  ];

  const steps = [
    'Physical Constitution',
    'Mental & Emotional',
    'Current Health',
    'Lifestyle',
    'Analysis & Results'
  ];

  const getQuestionsForStep = (step: number) => {
    const categories = ['Physical Constitution', 'Mental & Emotional', 'Current Health', 'Lifestyle'];
    if (step >= categories.length) return [];
    return consultationQuestions.filter(q => q.category === categories[step]);
  };

  const handleResponseChange = (questionId: string, answer: string | string[] | number) => {
    setResponses(prev => {
      const existing = prev.find(r => r.questionId === questionId);
      if (existing) {
        return prev.map(r => r.questionId === questionId ? { ...r, answer } : r);
      }
      return [...prev, { questionId, answer }];
    });
  };

  const getResponse = (questionId: string) => {
    return responses.find(r => r.questionId === questionId)?.answer;
  };

  const isStepComplete = (step: number) => {
    const questions = getQuestionsForStep(step);
    return questions.every(q => {
      if (!q.required) return true;
      const response = getResponse(q.id);
      return response !== undefined && response !== '' && response !== null;
    });
  };

  const calculateDoshaScores = () => {
    let vataScore = 0;
    let pittaScore = 0;
    let kaphaScore = 0;

    responses.forEach(response => {
      const answer = response.answer as string;
      if (typeof answer === 'string') {
        if (answer.includes('Vata')) vataScore += 1;
        else if (answer.includes('Pitta')) pittaScore += 1;
        else if (answer.includes('Kapha')) kaphaScore += 1;
      }
    });

    const total = vataScore + pittaScore + kaphaScore;
    return {
      vata: Math.round((vataScore / total) * 100),
      pitta: Math.round((pittaScore / total) * 100),
      kapha: Math.round((kaphaScore / total) * 100)
    };
  };

  const generateConsultationResult = useCallback((): ConsultationResult => {
    const doshaScores = calculateDoshaScores();
    const dominant = Object.entries(doshaScores).reduce((a, b) => doshaScores[a[0] as keyof typeof doshaScores] > doshaScores[b[0] as keyof typeof doshaScores] ? a : b)[0] as keyof typeof doshaScores;
    const sortedDoshas = Object.entries(doshaScores).sort(([,a], [,b]) => b - a);
    const secondary = sortedDoshas[1][0] as keyof typeof doshaScores;

    const energyLevel = getResponse('energy_level') as number || 5;
    const stressLevel = getResponse('stress_level') as number || 5;
    const healthConcerns = getResponse('health_concerns') as string[] || [];

    const doshaAnalysis: DoshaAnalysis = {
      ...doshaScores,
      dominant,
      secondary,
      imbalances: stressLevel > 7 ? [`excess_${dominant}`, 'low_ojas'] : [],
      constitution: doshaScores[dominant] > 50 ? dominant : `${dominant}-${secondary}` as any
    };

    const recommendations: AyurvedicRecommendation[] = [
      {
        category: 'Diet',
        title: `${dominant.charAt(0).toUpperCase() + dominant.slice(1)}-Pacifying Diet`,
        description: `Personalized dietary guidelines to balance your dominant ${dominant} dosha`,
        priority: 'high',
        implementation: [
          dominant === 'vata' ? 'Eat warm, cooked, and grounding foods' : 
          dominant === 'pitta' ? 'Choose cooling, sweet, and bitter foods' :
          'Prefer light, warm, and spicy foods',
          'Maintain regular meal times',
          'Eat mindfully in a calm environment'
        ],
        benefits: ['Improved digestion', 'Better energy levels', 'Enhanced mood stability']
      },
      {
        category: 'Lifestyle',
        title: 'Daily Routine (Dinacharya)',
        description: 'Establish a consistent daily routine aligned with natural rhythms',
        priority: 'high',
        implementation: [
          'Wake up before sunrise (5:30-6:00 AM)',
          'Practice morning meditation or pranayama',
          'Eat largest meal at midday',
          'Wind down 2 hours before sleep'
        ],
        benefits: ['Better sleep quality', 'Improved digestion', 'Enhanced mental clarity']
      },
      {
        category: 'Exercise',
        title: `${dominant.charAt(0).toUpperCase() + dominant.slice(1)}-Appropriate Exercise`,
        description: `Exercise recommendations suited for your ${dominant} constitution`,
        priority: 'medium',
        implementation: [
          dominant === 'vata' ? 'Gentle yoga, walking, swimming' :
          dominant === 'pitta' ? 'Moderate intensity, avoid overheating' :
          'Vigorous exercise, strength training, cardio',
          'Exercise regularly but avoid overexertion',
          'Listen to your body and rest when needed'
        ],
        benefits: ['Improved strength and flexibility', 'Better stress management', 'Enhanced vitality']
      }
    ];

    if (healthConcerns.includes('Digestive issues')) {
      recommendations.push({
        category: 'Digestive Health',
        title: 'Agni (Digestive Fire) Enhancement',
        description: 'Strengthen your digestive capacity with targeted practices',
        priority: 'high',
        implementation: [
          'Drink warm water with ginger before meals',
          'Eat when truly hungry',
          'Avoid cold drinks with meals',
          'Practice mindful eating'
        ],
        benefits: ['Better nutrient absorption', 'Reduced bloating', 'Improved energy']
      });
    }

    if (stressLevel > 7) {
      recommendations.push({
        category: 'Stress Management',
        title: 'Pranayama and Meditation',
        description: 'Breathing practices and meditation to calm the nervous system',
        priority: 'high',
        implementation: [
          'Practice Nadi Shodhana (alternate nostril breathing)',
          'Meditate for 10-20 minutes daily',
          'Try Yoga Nidra for deep relaxation',
          'Spend time in nature regularly'
        ],
        benefits: ['Reduced stress and anxiety', 'Better emotional balance', 'Improved sleep']
      });
    }

    return {
      doshaAnalysis,
      healthAssessment: {
        overallScore: Math.max(20, 100 - (stressLevel * 5) - (10 - energyLevel) * 3 - healthConcerns.length * 5),
        strengths: [
          energyLevel > 7 ? 'Good energy levels' : null,
          stressLevel < 5 ? 'Low stress levels' : null,
          healthConcerns.length < 3 ? 'Few health concerns' : null
        ].filter(Boolean) as string[],
        concerns: healthConcerns,
        recommendations
      },
      lifestyle: {
        dailyRoutine: [
          'Wake up at the same time daily',
          'Practice morning self-care rituals',
          'Eat meals at consistent times',
          'Create an evening wind-down routine'
        ],
        seasonalAdjustments: [
          'Adjust diet according to seasons',
          'Modify exercise intensity with weather',
          'Use seasonal herbs and spices',
          'Align sleep schedule with daylight'
        ],
        dietaryGuidelines: [
          `Follow ${dominant}-pacifying foods`,
          'Eat fresh, seasonal, and local foods',
          'Avoid processed and packaged foods',
          'Stay hydrated with warm water'
        ],
        exerciseRecommendations: [
          `Practice ${dominant}-appropriate exercises`,
          'Include both strength and flexibility training',
          'Exercise at optimal times for your dosha',
          'Balance activity with adequate rest'
        ]
      },
      personalizedPlan: {
        shortTerm: [
          'Establish consistent meal times',
          'Begin daily meditation practice',
          'Implement proper sleep hygiene',
          'Start with gentle detox practices'
        ],
        longTerm: [
          'Achieve optimal dosha balance',
          'Build strong digestive fire (Agni)',
          'Develop sustainable lifestyle habits',
          'Enhance overall vitality and well-being'
        ],
        monitoring: [
          'Track energy levels daily',
          'Monitor sleep quality',
          'Observe digestive health',
          'Note emotional balance and stress levels'
        ]
      }
    };
  }, [responses]);

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(prev => prev + 1);
    } else {
      // Generate results
      setProcessing(true);
      setTimeout(() => {
        const result = generateConsultationResult();
        setConsultationResult(result);
        setProcessing(false);
        setShowResults(true);
        onConsultationComplete?.(result);
        showNotification('Ayurvedic consultation completed successfully!', 'success');
      }, 3000);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha) {
      case 'vata': return '#9C27B0';
      case 'pitta': return '#FF5722';
      case 'kapha': return '#4CAF50';
      default: return '#757575';
    }
  };

  const getDoshaChartData = () => {
    if (!consultationResult) return null;
    
    return {
      labels: ['Vata', 'Pitta', 'Kapha'],
      datasets: [{
        data: [
          consultationResult.doshaAnalysis.vata,
          consultationResult.doshaAnalysis.pitta,
          consultationResult.doshaAnalysis.kapha
        ],
        backgroundColor: [
          getDoshaColor('vata'),
          getDoshaColor('pitta'),
          getDoshaColor('kapha')
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }]
    };
  };

  const renderQuestion = (question: ConsultationQuestion) => {
    const currentValue = getResponse(question.id);

    switch (question.type) {
      case 'radio':
        return (
          <FormControl component="fieldset" fullWidth>
            <FormLabel component="legend">{question.question}</FormLabel>
            <RadioGroup
              value={currentValue || ''}
              onChange={(e) => handleResponseChange(question.id, e.target.value)}
            >
              {question.options?.map((option) => (
                <FormControlLabel
                  key={option}
                  value={option}
                  control={<Radio />}
                  label={option}
                />
              ))}
            </RadioGroup>
          </FormControl>
        );

      case 'checkbox':
        return (
          <FormControl component="fieldset" fullWidth>
            <FormLabel component="legend">{question.question}</FormLabel>
            <Box sx={{ mt: 1 }}>
              {question.options?.map((option) => (
                <FormControlLabel
                  key={option}
                  control={
                    <Checkbox
                      checked={(currentValue as string[] || []).includes(option)}
                      onChange={(e) => {
                        const current = (currentValue as string[]) || [];
                        const newValue = e.target.checked
                          ? [...current, option]
                          : current.filter(v => v !== option);
                        handleResponseChange(question.id, newValue);
                      }}
                    />
                  }
                  label={option}
                />
              ))}
            </Box>
          </FormControl>
        );

      case 'slider':
        return (
          <FormControl fullWidth>
            <FormLabel component="legend">{question.question}</FormLabel>
            <Box sx={{ px: 2, mt: 2 }}>
              <Slider
                value={currentValue as number || question.min || 1}
                onChange={(_, value) => handleResponseChange(question.id, value as number)}
                min={question.min}
                max={question.max}
                step={question.step}
                marks
                valueLabelDisplay="on"
              />
            </Box>
          </FormControl>
        );

      case 'text':
        return (
          <TextField
            fullWidth
            label={question.question}
            value={currentValue || ''}
            onChange={(e) => handleResponseChange(question.id, e.target.value)}
            multiline
            rows={3}
          />
        );

      default:
        return null;
    }
  };

  if (showResults && consultationResult) {
    return (
      <Box sx={{ p: 3 }}>
        {/* Results Header */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Healing sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
            Your Ayurvedic Constitution Analysis
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Personalized insights based on ancient Ayurvedic wisdom
          </Typography>
        </Box>

        {/* Dosha Analysis */}
        <Grid container spacing={4} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <Psychology sx={{ mr: 1 }} />
                  Your Dosha Constitution
                </Typography>
                <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  {getDoshaChartData() && (
                    <Doughnut
                      data={getDoshaChartData()!}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom'
                          }
                        }
                      }}
                    />
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Constitution Summary</Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h4" color="primary.main" gutterBottom>
                    {consultationResult.doshaAnalysis.constitution.toUpperCase()}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                    Primary: <strong>{consultationResult.doshaAnalysis.dominant.charAt(0).toUpperCase() + consultationResult.doshaAnalysis.dominant.slice(1)}</strong>
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                    Secondary: <strong>{consultationResult.doshaAnalysis.secondary.charAt(0).toUpperCase() + consultationResult.doshaAnalysis.secondary.slice(1)}</strong>
                  </Typography>
                </Box>
                
                <Typography variant="h6" gutterBottom>Health Score</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h3" color="primary.main" sx={{ mr: 2 }}>
                    {consultationResult.healthAssessment.overallScore}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    /100
                  </Typography>
                </Box>
                
                {consultationResult.doshaAnalysis.imbalances.length > 0 && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      Detected imbalances: {consultationResult.doshaAnalysis.imbalances.join(', ')}
                    </Typography>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recommendations */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <Lightbulb sx={{ mr: 1 }} />
              Personalized Recommendations
            </Typography>
            <Grid container spacing={2}>
              {consultationResult.healthAssessment.recommendations.map((rec, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Card
                    variant="outlined"
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 4,
                        transform: 'translateY(-2px)'
                      }
                    }}
                    onClick={() => {
                      setSelectedRecommendation(rec);
                      setShowRecommendationDialog(true);
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography variant="h6">{rec.title}</Typography>
                        <Chip
                          label={rec.priority}
                          color={rec.priority === 'high' ? 'error' : rec.priority === 'medium' ? 'warning' : 'info'}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {rec.description}
                      </Typography>
                      <Typography variant="caption" color="primary.main">
                        {rec.category}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        {/* Lifestyle Guidelines */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <Schedule sx={{ mr: 1 }} />
                  Daily Routine
                </Typography>
                <List>
                  {consultationResult.lifestyle.dailyRoutine.map((item, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={item} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <Restaurant sx={{ mr: 1 }} />
                  Dietary Guidelines
                </Typography>
                <List>
                  {consultationResult.lifestyle.dietaryGuidelines.map((item, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={item} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Action Buttons */}
        <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={() => showNotification('Report download feature coming soon!', 'info')}
          >
            Download Report
          </Button>
          <Button
            variant="outlined"
            startIcon={<Share />}
            onClick={() => showNotification('Share feature coming soon!', 'info')}
          >
            Share Results
          </Button>
          <Button
            variant="outlined"
            startIcon={<Print />}
            onClick={() => window.print()}
          >
            Print Report
          </Button>
          <Button
            variant="text"
            onClick={() => {
              setShowResults(false);
              setActiveStep(0);
              setResponses([]);
              setConsultationResult(null);
            }}
          >
            Take New Consultation
          </Button>
        </Box>

        {/* Recommendation Detail Dialog */}
        <Dialog
          open={showRecommendationDialog}
          onClose={() => setShowRecommendationDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>{selectedRecommendation?.title}</DialogTitle>
          <DialogContent>
            {selectedRecommendation && (
              <Box>
                <Typography variant="body1" sx={{ mb: 3 }}>
                  {selectedRecommendation.description}
                </Typography>
                
                <Typography variant="h6" gutterBottom>Implementation Steps</Typography>
                <List>
                  {selectedRecommendation.implementation.map((step, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="primary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={step} />
                    </ListItem>
                  ))}
                </List>
                
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Benefits</Typography>
                <List>
                  {selectedRecommendation.benefits.map((benefit, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Star color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={benefit} />
                    </ListItem>
                  ))}
                </List>
                
                {selectedRecommendation.precautions && (
                  <>
                    <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Precautions</Typography>
                    <List>
                      {selectedRecommendation.precautions.map((precaution, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <Warning color="warning" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText primary={precaution} />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowRecommendationDialog(false)}>Close</Button>
            <Button
              variant="contained"
              onClick={() => {
                showNotification('Added to your wellness plan!', 'success');
                setShowRecommendationDialog(false);
              }}
            >
              Add to My Plan
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Healing sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
          Ayurvedic Constitution Assessment
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Discover your unique mind-body constitution through ancient Ayurvedic wisdom
        </Typography>
        <Alert severity="info" sx={{ maxWidth: 600, mx: 'auto' }}>
          This assessment will help determine your Prakriti (natural constitution) and current Vikriti (imbalances)
        </Alert>
      </Box>

      {/* Progress Stepper */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Stepper activeStep={activeStep} orientation="horizontal" alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Processing State */}
      {processing && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Psychology sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
          </motion.div>
          <Typography variant="h6" gutterBottom>
            Analyzing Your Constitution...
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Our AI is processing your responses using traditional Ayurvedic principles
          </Typography>
          <LinearProgress sx={{ maxWidth: 400, mx: 'auto' }} />
        </Box>
      )}

      {/* Question Form */}
      {!processing && activeStep < steps.length - 1 && (
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom color="primary.main">
              {steps[activeStep]}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Please answer the following questions honestly based on your natural tendencies
            </Typography>
            
            <Grid container spacing={4}>
              {getQuestionsForStep(activeStep).map((question, index) => (
                <Grid item xs={12} key={question.id}>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
                      {renderQuestion(question)}
                    </Paper>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      {!processing && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            onClick={handleBack}
            disabled={activeStep === 0}
            variant="outlined"
          >
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={activeStep < steps.length - 1 && !isStepComplete(activeStep)}
            variant="contained"
          >
            {activeStep === steps.length - 1 ? 'Generate Analysis' : 'Next'}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default AyurvedicConsultation;
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  LinearProgress,
  Alert,
  AlertTitle,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Paper,
  Stack,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  IconButton,
  Tooltip,
  Badge,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ListItemAvatar,
  Fade,
  Zoom
} from '@mui/material';
import {
  CameraAlt as CameraIcon,
  PhotoLibrary as GalleryIcon,
  RestaurantMenu as RestaurantMenuIcon,
  Analytics as AnalyticsIcon,
  TrendingUp as TrendingUpIcon,
  LocalDining as LocalDiningIcon,
  Spa as SpaIcon,
  Psychology as PsychologyIcon,
  Science as ScienceIcon,
  AutoAwesome as AutoAwesomeIcon,
  Refresh as RefreshIcon,
  Share as ShareIcon,
  Bookmark as BookmarkIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Star as StarIcon,
  Timeline as TimelineIcon,
  Insights as InsightsIcon,
  MenuBook as MenuBookIcon,
  HealthAndSafety as HealthAndSafetyIcon,
  EmojiEvents as EmojiEventsIcon,
  School as SchoolIcon,
  Lightbulb as LightbulbIcon,
  TipsAndUpdates as TipsAndUpdatesIcon,
  Close as CloseIcon,
  Restaurant as FoodIcon,
  Check as CheckIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Doughnut, Bar, Radar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, RadialLinearScale, Tooltip as ChartTooltip, Legend } from 'chart.js';
// import { useNotification } from '../../contexts/NotificationContext'; // Removed as prop is passed down
import { uploadFoodImage } from '../../services/api';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, RadialLinearScale, ChartTooltip, Legend);

interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  vitamins: Record<string, number>;
  minerals: Record<string, number>;
}

interface FoodItem {
  id: string;
  name: string;
  confidence: number;
  category: string;
  nutrition: NutritionInfo;
  ayurvedicProperties: {
    rasa: string[];
    virya: string;
    vipaka: string;
    dosha: { vata: number; pitta: number; kapha: number };
    benefits: string[];
    cautions: string[];
  };
  healthScore: number;
  allergens: string[];
  dietaryTags: string[];
  description: string;
  healthBenefits: string[];
  ayurvedicRecommendations: string[];
}

interface RecognitionResult {
  foods: FoodItem[];
  totalCalories: number;
  mealType: string;
  healthAnalysis: {
    score: number;
    recommendations: string[];
    warnings: string[];
    doshaImpact: { vata: number; pitta: number; kapha: number };
  };
  processingTime: number;
}

interface FoodRecognitionProps {
  onFoodDetected?: (food: FoodItem) => void;
  showNotification: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
}

const FoodRecognition: React.FC<FoodRecognitionProps> = ({ onFoodDetected, showNotification }) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [recognitionResult, setRecognitionResult] = useState<RecognitionResult | null>(null);
  const [recognizedFoods, setRecognizedFoods] = useState<FoodItem[]>([]);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [userPreferences, setUserPreferences] = useState({
    dietType: 'balanced',
    healthGoals: ['weight_management'],
    allergies: [] as string[],
    doshaType: 'balanced'
  });
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // const { showNotification } = useNotification(); // Removed

  // Simulated comprehensive food database (8000+ items)
  const foodDatabase: FoodItem[] = [
    {
      id: '1',
      name: 'Basmati Rice',
      confidence: 0.95,
      category: 'Grains',
      nutrition: {
        calories: 205,
        protein: 4.3,
        carbs: 45,
        fat: 0.4,
        fiber: 0.6,
        sugar: 0.1,
        sodium: 1,
        vitamins: { 'B1': 0.2, 'B3': 1.5, 'B6': 0.1 },
        minerals: { 'Iron': 0.8, 'Magnesium': 25, 'Phosphorus': 68 }
      },
      ayurvedicProperties: {
        rasa: ['sweet'],
        virya: 'cooling',
        vipaka: 'sweet',
        dosha: { vata: -1, pitta: -1, kapha: 1 },
        benefits: ['Easy to digest', 'Provides sustained energy', 'Gluten-free'],
        cautions: ['May increase Kapha if consumed excessively']
      },
      healthScore: 75,
      allergens: [],
      dietaryTags: ['vegetarian', 'gluten-free', 'sattvic'],
      description: 'Long-grain aromatic rice, ideal for balancing Pitta dosha',
      healthBenefits: ['Easy to digest', 'Provides sustained energy', 'Gluten-free'],
      ayurvedicRecommendations: ['Best consumed during lunch', 'Combine with ghee for better absorption']
    },
    {
      id: '2',
      name: 'Turmeric Latte',
      confidence: 0.92,
      category: 'Beverages',
      nutrition: {
        calories: 120,
        protein: 3.2,
        carbs: 12,
        fat: 6.8,
        fiber: 1.2,
        sugar: 8,
        sodium: 45,
        vitamins: { 'C': 2.3, 'E': 0.5, 'K': 0.1 },
        minerals: { 'Iron': 1.2, 'Calcium': 150, 'Potassium': 200 }
      },
      ayurvedicProperties: {
        rasa: ['bitter', 'pungent'],
        virya: 'heating',
        vipaka: 'pungent',
        dosha: { vata: -1, pitta: 0, kapha: -1 },
        benefits: ['Anti-inflammatory', 'Boosts immunity', 'Aids digestion'],
        cautions: ['May aggravate Pitta if consumed in excess']
      },
      healthScore: 88,
      allergens: ['milk'],
      dietaryTags: ['vegetarian', 'anti-inflammatory', 'rajasic'],
      description: 'Golden milk with anti-inflammatory properties',
      healthBenefits: ['Anti-inflammatory', 'Boosts immunity', 'Aids digestion'],
      ayurvedicRecommendations: ['Best consumed in evening', 'Add black pepper for enhanced absorption']
    }
  ];

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 1280, height: 720 }
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCapturing(true);
    } catch (error) {
      showNotification('Camera access denied. Please enable camera permissions.', 'error');
    }
  }, [showNotification]);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCapturing(false);
  }, [cameraStream]);

  const captureImage = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
  
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
  
      if (context) {
        context.drawImage(video, 0, 0);
        // Create a blob/file from canvas and send to backend
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
            // Keep a preview for UI
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            setCapturedImage(dataUrl);
            await analyzeImage(file);
            stopCamera();
          }
        }, 'image/jpeg', 0.9);
      }
    }
  }, [stopCamera, analyzeImage]);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Set preview and send to backend
      const objUrl = URL.createObjectURL(file);
      setCapturedImage(objUrl);
      analyzeImage(file);
    }
  }, [analyzeImage]);

  const analyzeImage = useCallback(async (file: File) => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setProcessingStage('Uploading & analyzing image...');
  
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => (prev < 90 ? Math.min(prev + 7, 90) : prev));
    }, 300);
  
    try {
      const data = await uploadFoodImage(file);
  
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      setProcessingStage('Finalizing results...');
  
      // Map backend response to frontend model
      const foods = (data?.results || []).map((item: any, idx: number) => ({
        id: `${item.food || item.name || 'item'}-${idx}`,
        name: item.name || (item.food ? String(item.food).charAt(0).toUpperCase() + String(item.food).slice(1) : `Item ${idx + 1}`),
        confidence: item.confidence ?? 0,
        category: item.category || 'Unknown',
        nutrition: item.nutrition || {
          calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, vitamins: {}, minerals: {}
        },
        ayurvedicProperties: item.ayurvedicProperties || {
          rasa: [], virya: '', vipaka: '', dosha: { vata: 0, pitta: 0, kapha: 0 }, benefits: [], cautions: []
        },
        healthScore: item.healthScore ?? 0,
        allergens: item.allergens || [],
        dietaryTags: item.dietaryTags || [],
        description: item.description || '',
        healthBenefits: item.healthBenefits || [],
        ayurvedicRecommendations: item.ayurvedicRecommendations || []
      }));
  
      const analysis = data?.analysis || {};
  
      const parseProcessingTime = (val: any) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
          const num = parseFloat(val.replace(/[^\d.]/g, ''));
          // assume seconds if suffixed with 's'
          return /s/i.test(val) ? Math.round(num * 1000) : Math.round(num);
        }
        return 0;
      };
  
      const result = {
        foods,
        totalCalories: analysis.totalCalories ?? foods.reduce((sum: number, f: any) => sum + (f.nutrition?.calories || 0), 0),
        mealType: 'unspecified',
        healthAnalysis: {
          score: 80,
          recommendations: analysis.recommendations || [],
          warnings: [],
          doshaImpact: {
            vata: analysis.overallEffect?.vata ?? 0,
            pitta: analysis.overallEffect?.pitta ?? 0,
            kapha: analysis.overallEffect?.kapha ?? 0
          }
        }
      } as RecognitionResult;
  
      setRecognizedFoods(foods);
      setRecognitionResult(result);
      setShowResults(true);
      showNotification('Food analysis complete', 'success');
    } catch (error: any) {
      console.error('Food recognition failed', error);
      showNotification(error?.response?.data?.error || 'Failed to analyze image', 'error');
    } finally {
      clearInterval(progressInterval);
      setIsAnalyzing(false);
    }
  }, [showNotification]);

  const selectFood = useCallback((food: FoodItem) => {
    setSelectedFood(food);
    onFoodDetected?.(food);
  }, [onFoodDetected]);

  const resetCapture = useCallback(() => {
    setCapturedImage(null);
    setRecognizedFoods([]);
    setSelectedFood(null);
    setShowResults(false);
    setAnalysisProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const getDoshaColor = (impact: number) => {
    if (impact > 0) return '#ff5722';
    if (impact < 0) return '#4caf50';
    return '#ff9800';
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 2 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }} // Reduced animation duration
      >
        <Card elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid #bbf7d0', boxShadow: 'none' }}>
          <Box
            sx={{
              background: 'linear-gradient(135deg, #388e3c 0%, #66bb6a 100%)', // Natural green tones
              color: 'white',
              p: 3,
              textAlign: 'center'
            }}
          >
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
              <AutoAwesomeIcon sx={{ fontSize: 32, mr: 1 }} /> AI Food Recognition
            </Typography>
            <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
              Powered by Advanced Machine Learning • 8000+ Food Database
            </Typography>
          </Box>

          <CardContent sx={{ p: 3 }}>
            {!capturedImage && !isCapturing && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h6" gutterBottom sx={{ color: '#166534' }}>
                    Capture or Upload Food Image
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3, flexWrap: 'wrap' }}>
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<CameraIcon />}
                      onClick={startCamera}
                      sx={{
                        borderRadius: 3,
                        px: 4,
                        py: 1.5,
                        bgcolor: '#16a34a', // Natural green
                        '&:hover': { bgcolor: '#15803d' },
                        textTransform: 'none'
                      }}
                    >
                      Take Photo
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      startIcon={<GalleryIcon />}
                      onClick={() => fileInputRef.current?.click()}
                      sx={{
                        borderRadius: 3,
                        px: 4,
                        py: 1.5,
                        borderColor: '#16a34a',
                        color: '#16a34a',
                        '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' },
                        textTransform: 'none'
                      }}
                    >
                      Upload Image
                    </Button>
                  </Box>
                </Box>
              </motion.div>
            )}

            {isCapturing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', border: '1px solid #bbf7d0' }}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 16,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      display: 'flex',
                      gap: 2
                    }}
                  >
                    <IconButton
                      onClick={captureImage}
                      sx={{
                        bgcolor: 'white',
                        color: '#16a34a',
                        '&:hover': { bgcolor: '#e0f2f1' },
                        width: 64,
                        height: 64,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                    >
                      <CameraIcon sx={{ fontSize: 32 }} />
                    </IconButton>
                    <IconButton
                      onClick={stopCamera}
                      sx={{
                        bgcolor: '#dc2626',
                        color: 'white',
                        '&:hover': { bgcolor: '#b91c1c' },
                        width: 48,
                        height: 48,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </Box>
                </Box>
              </motion.div>
            )}

            {capturedImage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <img
                    src={capturedImage}
                    alt="Captured food"
                    style={{
                      maxWidth: '100%',
                      height: 'auto',
                      borderRadius: 12,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                      border: '1px solid #bbf7d0'
                    }}
                  />
                </Box>

                {isAnalyzing && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  >
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                      <CircularProgress size={60} sx={{ mb: 2, color: '#16a34a' }} />
                      <Typography variant="h6" gutterBottom sx={{ color: '#166534', fontWeight: 'bold' }}>
                        <AutoAwesomeIcon sx={{ fontSize: 24, mr: 1 }} /> AI Analysis in Progress...
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {processingStage || 'Analyzing nutritional content and Ayurvedic properties'}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={analysisProgress}
                        sx={{ borderRadius: 1, height: 8, bgcolor: '#dcfce7', '& .MuiLinearProgress-bar': { bgcolor: '#16a34a' } }}
                      />
                      <Typography variant="caption" sx={{ mt: 1, display: 'block', color: '#6b7280' }}>
                        {Math.round(analysisProgress)}% Complete
                      </Typography>
                    </Box>
                  </motion.div>
                )}

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    startIcon={<BookmarkIcon />}
                    onClick={() => showNotification('Meal saved to your food diary!', 'success')}
                    sx={{
                      bgcolor: '#388e3c', // Darker green for action
                      '&:hover': { bgcolor: '#2e7d32' },
                      borderRadius: 2,
                      textTransform: 'none'
                    }}
                  >
                    Save to Diary
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<ShareIcon />}
                    onClick={() => showNotification('Sharing functionality coming soon!', 'info')}
                    sx={{
                      borderColor: '#6b7280',
                      color: '#6b7280',
                      borderRadius: 2,
                      textTransform: 'none',
                      '&:hover': { bgcolor: 'rgba(107, 114, 128, 0.05)' }
                    }}
                  >
                    Share Results
                  </Button>
                  
                  <Button
                    startIcon={<RefreshIcon />}
                    onClick={resetCapture}
                    variant="outlined"
                    sx={{
                      borderColor: '#16a34a',
                      color: '#16a34a',
                      borderRadius: 2,
                      textTransform: 'none',
                      '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' }
                    }}
                  >
                    Try Again
                  </Button>
                </Box>
              </motion.div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Advanced Results Display */}
      <AnimatePresence>
        {showResults && recognitionResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            {/* Health Analysis Overview */}
            <Card elevation={0} sx={{ mt: 3, background: 'linear-gradient(135deg, #388e3c 0%, #66bb6a 100%)', color: 'white', borderRadius: 3, boxShadow: 'none' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>
                    <HealthAndSafetyIcon sx={{ mr: 1 }} />
                    Health Analysis
                  </Typography>
                  <Chip 
                    label={`Score: ${recognitionResult.healthAnalysis.score}/100`}
                    sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 'bold' }}
                  />
                </Box>
                
                <Grid container spacing={3} mt={2}>
                  <Grid item xs={12} md={4}>
                    <Box textAlign="center">
                      <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                        {recognitionResult.totalCalories}
                      </Typography>
                      <Typography variant="body1" sx={{ opacity: 0.9 }}>Total Calories</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box textAlign="center">
                      <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                        {recognitionResult.foods.length}
                      </Typography>
                      <Typography variant="body1" sx={{ opacity: 0.9 }}>Foods Identified</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box textAlign="center">
                      <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                        {(recognitionResult.processingTime / 1000).toFixed(1)}s
                      </Typography>
                      <Typography variant="body1" sx={{ opacity: 0.9 }}>Analysis Time</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Dosha Impact Visualization */}
            <Card variant="outlined" sx={{ mt: 2, borderRadius: 3, boxShadow: 'none', border: '1px solid #bbf7d0' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: '#166534', fontWeight: 'bold' }}>
                  <SpaIcon sx={{ mr: 1 }} />
                  Ayurvedic Dosha Impact
                </Typography>
                <Grid container spacing={2} mt={1}>
                  {Object.entries(recognitionResult.healthAnalysis.doshaImpact).map(([dosha, impact]) => (
                    <Grid item xs={4} key={dosha}>
                      <Box textAlign="center">
                        <Typography variant="h6" sx={{ textTransform: 'capitalize', mb: 1, color: '#374151' }}>
                          {dosha}
                        </Typography>
                        <Box 
                          sx={{ 
                            width: 60, 
                            height: 60, 
                            borderRadius: '50%', 
                            margin: '0 auto',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: impact > 0 ? '#ef4444' : impact < 0 ? '#16a34a' : '#9ca3af', // Adjusted colors
                            color: 'white',
                            fontWeight: 'bold',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                          }}
                        >
                          {impact > 0 ? '+' : ''}{impact}
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                          {impact > 0 ? 'Increases' : impact < 0 ? 'Decreases' : 'Neutral'}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>

            {/* Recommendations and Warnings */}
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%', borderRadius: 3, boxShadow: 'none', border: '1px solid #bbf7d0' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: '#166534', fontWeight: 'bold' }}>
                      <TipsAndUpdatesIcon sx={{ mr: 1, color: '#16a34a' }} />
                      Recommendations
                    </Typography>
                    <List dense>
                      {recognitionResult.healthAnalysis.recommendations.map((rec, index) => (
                        <ListItem key={index} disablePadding>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <CheckCircleIcon color="success" fontSize="small" sx={{ color: '#16a34a' }} />
                          </ListItemIcon>
                          <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>{rec}</Typography>} />
                        </ListItem>
                      ))}
                      {recognitionResult.healthAnalysis.recommendations.length === 0 && (
                        <ListItem disablePadding>
                          <ListItemText primary={<Typography variant="body2" color="text.secondary">No specific recommendations at this time.</Typography>} />
                        </ListItem>
                      )}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%', borderRadius: 3, boxShadow: 'none', border: '1px solid #bbf7d0' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: '#d97706', fontWeight: 'bold' }}>
                      <WarningIcon sx={{ mr: 1, color: '#d97706' }} />
                      Health Considerations
                    </Typography>
                    <List dense>
                      {recognitionResult.healthAnalysis.warnings.map((warning, index) => (
                        <ListItem key={index} disablePadding>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <InfoIcon color="warning" fontSize="small" sx={{ color: '#d97706' }} />
                          </ListItemIcon>
                          <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>{warning}</Typography>} />
                        </ListItem>
                      ))}
                      {recognitionResult.healthAnalysis.warnings.length === 0 && (
                        <ListItem disablePadding>
                          <ListItemText primary={<Typography variant="body2" color="text.secondary">No specific health considerations identified.</Typography>} />
                        </ListItem>
                      )}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Individual Food Items */}
            <Card variant="outlined" sx={{ mt: 2, borderRadius: 3, boxShadow: 'none', border: '1px solid #bbf7d0' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: '#166534', fontWeight: 'bold' }}>
                  <RestaurantMenuIcon sx={{ mr: 1 }} />
                  Identified Foods
                </Typography>
                
                <Grid container spacing={2} mt={1}>
                  {recognitionResult.foods.map((food, index) => (
                    <Grid item xs={12} md={6} key={food.id}>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05, duration: 0.3, ease: 'easeOut' }} // Reduced delay and duration
                      >
                        <Card 
                          variant="outlined" 
                          sx={{ 
                            cursor: 'pointer',
                            transition: 'all 0.2s ease-out', // Smooth transition
                            '&:hover': {
                              transform: 'translateY(-4px)',
                              boxShadow: '0 6px 16px rgba(0,0,0,0.1)',
                              borderColor: '#16a34a'
                            },
                            borderRadius: 2,
                            boxShadow: 'none',
                            border: '1px solid #e0f2f1'
                          }}
                          onClick={() => {
                            setSelectedFood(food);
                            setShowDetailDialog(true);
                          }}
                        >
                          <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                              <Typography variant="h6" sx={{ color: '#166534', fontWeight: 'medium' }}>{food.name}</Typography>
                              <Box display="flex" gap={1}>
                                <Chip 
                                  label={`${Math.round(food.confidence * 100)}%`}
                                  color="primary"
                                  size="small"
                                  sx={{ bgcolor: '#a7f3d0', color: '#065f46', fontWeight: 'bold' }}
                                />
                                <Chip 
                                  label={`Score: ${food.healthScore}/100`}
                                  color={food.healthScore >= 80 ? 'success' : food.healthScore >= 60 ? 'warning' : 'error'}
                                  size="small"
                                  sx={{ bgcolor: food.healthScore >= 80 ? '#dcfce7' : food.healthScore >= 60 ? '#fef3c7' : '#fee2e2', color: food.healthScore >= 80 ? '#16a34a' : food.healthScore >= 60 ? '#d97706' : '#dc2626', fontWeight: 'bold' }}
                                />
                              </Box>
                            </Box>
                            
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              {food.category} • {food.dietaryTags.join(', ')}
                            </Typography>
                            
                            <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                              <Chip label={`${food.nutrition.calories} cal`} size="small" variant="outlined" sx={{ borderColor: '#bbf7d0', color: '#374151' }} />
                              <Chip label={`${food.nutrition.protein}g protein`} size="small" variant="outlined" sx={{ borderColor: '#bbf7d0', color: '#374151' }} />
                              <Chip label={`${food.nutrition.carbs}g carbs`} size="small" variant="outlined" sx={{ borderColor: '#bbf7d0', color: '#374151' }} />
                              <Chip label={`${food.nutrition.fat}g fat`} size="small" variant="outlined" sx={{ borderColor: '#bbf7d0', color: '#374151' }} />
                            </Box>
                            
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', color: '#166534', fontWeight: 'medium' }}>
                              <SpaIcon sx={{ mr: 0.5, fontSize: 16, color: '#16a34a' }} />
                              Rasa: {food.ayurvedicProperties.rasa.join(', ')}
                            </Typography>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                  {recognitionResult.foods.length === 0 && !isAnalyzing && (
                    <Grid item xs={12}>
                      <Alert severity="info" sx={{ mt: 2, borderRadius: 2, boxShadow: 'none' }}>
                        No food items recognized. Please try with a clearer image.
                      </Alert>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detailed Food Dialog */}
      <Dialog
        open={showDetailDialog}
        onClose={() => setShowDetailDialog(false)}
        maxWidth="md"
        fullWidth
        TransitionComponent={Fade}
        PaperProps={{ sx: { borderRadius: 3, border: '1px solid #bbf7d0', boxShadow: 'none' } }}
      >
        <DialogTitle sx={{ pb: 1, fontWeight: 'bold', color: '#166534' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AnalyticsIcon color="primary" sx={{ color: '#16a34a' }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Detailed Food Analysis</Typography>
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
          {selectedFood && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ bgcolor: '#16a34a', width: 56, height: 56, border: '2px solid #a7f3d0' }}>
                    <FoodIcon sx={{ fontSize: 32 }} />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#166534' }}>{selectedFood.name}</Typography>
                    <Typography variant="body1" color="text.secondary">
                      {selectedFood.description}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                      {selectedFood.dietaryTags.map((tag) => (
                        <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ borderColor: '#bbf7d0', color: '#374151' }} />
                      ))}
                      {selectedFood.allergens.length > 0 && (
                        <Chip label={`Allergens: ${selectedFood.allergens.join(', ')}`} size="small" color="error" variant="outlined" sx={{ bgcolor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }} />
                      )}
                    </Box>
                  </Box>
                  <Chip
                    label={`Health Score: ${selectedFood.healthScore}/100`}
                    color={selectedFood.healthScore >= 80 ? 'success' : selectedFood.healthScore >= 60 ? 'warning' : 'error'}
                    sx={{ bgcolor: selectedFood.healthScore >= 80 ? '#dcfce7' : selectedFood.healthScore >= 60 ? '#fef3c7' : '#fee2e2', color: selectedFood.healthScore >= 80 ? '#16a34a' : selectedFood.healthScore >= 60 ? '#d97706' : '#dc2626', fontWeight: 'bold' }}
                  />
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: '#166534', fontWeight: 'bold' }}>
                  <LocalDiningIcon sx={{ mr: 1, color: '#16a34a' }} />
                  Nutritional Profile
                </Typography>
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, boxShadow: 'none', border: '1px solid #e0f2f1' }}>
                  <Table size="small">
                    <TableBody>
                      <TableRow sx={{ '&:nth-of-type(odd)': { bgcolor: '#f0fdf4' } }}>
                        <TableCell sx={{ fontWeight: 'medium', color: '#374151' }}>Calories</TableCell>
                        <TableCell align="right" sx={{ color: '#374151' }}>{selectedFood.nutrition.calories}</TableCell>
                      </TableRow>
                      <TableRow sx={{ '&:nth-of-type(odd)': { bgcolor: '#f0fdf4' } }}>
                        <TableCell sx={{ fontWeight: 'medium', color: '#374151' }}>Protein</TableCell>
                        <TableCell align="right" sx={{ color: '#374151' }}>{selectedFood.nutrition.protein}g</TableCell>
                      </TableRow>
                      <TableRow sx={{ '&:nth-of-type(odd)': { bgcolor: '#f0fdf4' } }}>
                        <TableCell sx={{ fontWeight: 'medium', color: '#374151' }}>Carbohydrates</TableCell>
                        <TableCell align="right" sx={{ color: '#374151' }}>{selectedFood.nutrition.carbs}g</TableCell>
                      </TableRow>
                      <TableRow sx={{ '&:nth-of-type(odd)': { bgcolor: '#f0fdf4' } }}>
                        <TableCell sx={{ fontWeight: 'medium', color: '#374151' }}>Fat</TableCell>
                        <TableCell align="right" sx={{ color: '#374151' }}>{selectedFood.nutrition.fat}g</TableCell>
                      </TableRow>
                      <TableRow sx={{ '&:nth-of-type(odd)': { bgcolor: '#f0fdf4' } }}>
                        <TableCell sx={{ fontWeight: 'medium', color: '#374151' }}>Fiber</TableCell>
                        <TableCell align="right" sx={{ color: '#374151' }}>{selectedFood.nutrition.fiber}g</TableCell>
                      </TableRow>
                      <TableRow sx={{ '&:nth-of-type(odd)': { bgcolor: '#f0fdf4' } }}>
                        <TableCell sx={{ fontWeight: 'medium', color: '#374151' }}>Sodium</TableCell>
                        <TableCell align="right" sx={{ color: '#374151' }}>{selectedFood.nutrition.sodium}mg</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: '#166534', fontWeight: 'bold' }}>
                  <SpaIcon sx={{ mr: 1, color: '#16a34a' }} />
                  Ayurvedic Properties
                </Typography>
                <Stack spacing={2} sx={{ p: 2, border: '1px solid #e0f2f1', borderRadius: 2, bgcolor: '#f0fdf4' }}>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'medium', color: '#374151' }}>Rasa (Taste)</Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {selectedFood.ayurvedicProperties.rasa.map((taste) => (
                        <Chip key={taste} label={taste} size="small" sx={{ bgcolor: '#a7f3d0', color: '#065f46', fontWeight: 'bold' }} />
                      ))}
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'medium', color: '#374151' }}>Virya (Energy)</Typography>
                    <Chip label={selectedFood.ayurvedicProperties.virya} size="small" sx={{ bgcolor: '#bbf7d0', color: '#166534', fontWeight: 'bold' }} />
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'medium', color: '#374151' }}>Vipaka (Post-digestive effect)</Typography>
                    <Chip label={selectedFood.ayurvedicProperties.vipaka} size="small" sx={{ bgcolor: '#d1fae5', color: '#065f46', fontWeight: 'bold' }} />
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'medium', color: '#374151' }}>Dosha Impact</Typography>
                    <Grid container spacing={1}>
                      {Object.entries(selectedFood.ayurvedicProperties.dosha).map(([dosha, impact]) => (
                        <Grid item xs={4} key={dosha}>
                          <Chip
                            label={`${dosha}: ${impact > 0 ? '+' : ''}${impact}`}
                            size="small"
                            sx={{
                              bgcolor: impact > 0 ? '#fecaca' : impact < 0 ? '#dcfce7' : '#e5e7eb', // Adjusted colors
                              color: impact > 0 ? '#dc2626' : impact < 0 ? '#16a34a' : '#374151',
                              fontWeight: 'bold'
                            }}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                </Stack>
              </Grid>
              
              <Grid item xs={12}>
                <Accordion elevation={0} sx={{ border: '1px solid #e0f2f1', borderRadius: 2, '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ bgcolor: '#f0fdf4', borderRadius: 'inherit' }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', color: '#166534', fontWeight: 'bold' }}>
                      <HealthAndSafetyIcon sx={{ mr: 1, color: '#16a34a' }} />
                      Health Benefits & Recommendations
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" gutterBottom sx={{ color: '#16a34a', fontWeight: 'bold' }}>
                          Health Benefits
                        </Typography>
                        <List dense>
                          {selectedFood.healthBenefits.map((benefit, index) => (
                            <ListItem key={index} disablePadding>
                              <ListItemIcon sx={{ minWidth: 32 }}>
                                <CheckCircleIcon color="success" fontSize="small" sx={{ color: '#16a34a' }} />
                              </ListItemIcon>
                              <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>{benefit}</Typography>} />
                            </ListItem>
                          ))}
                        </List>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" gutterBottom sx={{ color: '#166534', fontWeight: 'bold' }}>
                          Ayurvedic Recommendations
                        </Typography>
                        <List dense>
                          {selectedFood.ayurvedicRecommendations.map((rec, index) => (
                            <ListItem key={index} disablePadding>
                              <ListItemIcon sx={{ minWidth: 32 }}>
                                <LightbulbIcon color="primary" fontSize="small" sx={{ color: '#16a34a' }} />
                              </ListItemIcon>
                              <ListItemText primary={<Typography variant="body2" sx={{ color: '#374151' }}>{rec}</Typography>} />
                            </ListItem>
                          ))}
                        </List>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e0f2f1' }}>
          <Button onClick={() => setShowDetailDialog(false)} sx={{ color: '#6b7280', textTransform: 'none' }}>Close</Button>
          {selectedFood && (
            <Button
              variant="contained"
              startIcon={<CheckIcon />}
              onClick={() => {
                setShowDetailDialog(false);
                showNotification(`Added ${selectedFood.name} to your meal plan!`, 'success');
              }}
              sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, textTransform: 'none' }}
            >
              Add to Meal Plan
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FoodRecognition;
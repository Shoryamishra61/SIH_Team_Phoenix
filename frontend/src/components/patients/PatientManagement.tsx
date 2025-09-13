import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  LinearProgress,
  Alert,
  Divider,
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  Tooltip,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  LocalHospital as MedicalIcon,
  Psychology as PsychologyIcon,
  Spa as SpaIcon,
  Restaurant as NutritionIcon,
  Timeline as TimelineIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  ExpandMore as ExpandMoreIcon,
  Assignment as AssignmentIcon,
  History as HistoryIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { usePatient } from '../../contexts/PatientContext';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  medicalHistory: string[];
  allergies: string[];
  currentMedications: string[];
  ayurvedicProfile: {
    prakriti: {
      vata: number;
      pitta: number;
      kapha: number;
    };
    vikriti: {
      vata: number;
      pitta: number;
      kapha: number;
    };
    dominantDosha: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha';
    constitution: string;
    imbalances: string[];
  };
  consultations: {
    id: string;
    date: string;
    practitioner: string;
    type: 'Initial' | 'Follow-up' | 'Emergency';
    status: 'Scheduled' | 'Completed' | 'Cancelled';
    notes: string;
  }[];
  dietPlans: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    status: 'Active' | 'Completed' | 'Paused';
    adherence: number;
  }[];
  lastVisit: string;
  nextAppointment?: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  createdAt: string;
  updatedAt: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const PatientManagement: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isPatientDialogOpen, setIsPatientDialogOpen] = useState(false);
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockPatients: Patient[] = [
      {
        id: '1',
        firstName: 'Priya',
        lastName: 'Sharma',
        email: 'priya.sharma@email.com',
        phone: '+91 98765 43210',
        dateOfBirth: '1985-03-15',
        gender: 'Female',
        address: '123 MG Road, Bangalore, Karnataka 560001',
        emergencyContact: {
          name: 'Raj Sharma',
          phone: '+91 98765 43211',
          relationship: 'Spouse'
        },
        medicalHistory: ['Hypertension', 'Diabetes Type 2'],
        allergies: ['Peanuts', 'Shellfish'],
        currentMedications: ['Metformin', 'Lisinopril'],
        ayurvedicProfile: {
          prakriti: { vata: 30, pitta: 45, kapha: 25 },
          vikriti: { vata: 40, pitta: 35, kapha: 25 },
          dominantDosha: 'Pitta',
          constitution: 'Pitta-Vata',
          imbalances: ['Excess Pitta', 'Aggravated Vata']
        },
        consultations: [
          {
            id: 'c1',
            date: '2024-01-15',
            practitioner: 'Dr. Ayush Patel',
            type: 'Initial',
            status: 'Completed',
            notes: 'Initial assessment completed. Pitta imbalance identified.'
          }
        ],
        dietPlans: [
          {
            id: 'd1',
            name: 'Pitta Balancing Diet',
            startDate: '2024-01-16',
            endDate: '2024-02-16',
            status: 'Active',
            adherence: 85
          }
        ],
        lastVisit: '2024-01-15',
        nextAppointment: '2024-02-15',
        riskLevel: 'Medium',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-15'
      },
      {
        id: '2',
        firstName: 'Arjun',
        lastName: 'Reddy',
        email: 'arjun.reddy@email.com',
        phone: '+91 87654 32109',
        dateOfBirth: '1978-07-22',
        gender: 'Male',
        address: '456 Park Street, Mumbai, Maharashtra 400001',
        emergencyContact: {
          name: 'Sunita Reddy',
          phone: '+91 87654 32108',
          relationship: 'Wife'
        },
        medicalHistory: ['Arthritis', 'High Cholesterol'],
        allergies: ['Dairy'],
        currentMedications: ['Atorvastatin'],
        ayurvedicProfile: {
          prakriti: { vata: 50, pitta: 20, kapha: 30 },
          vikriti: { vata: 60, pitta: 15, kapha: 25 },
          dominantDosha: 'Vata',
          constitution: 'Vata-Kapha',
          imbalances: ['Excess Vata', 'Depleted Ojas']
        },
        consultations: [
          {
            id: 'c2',
            date: '2024-01-10',
            practitioner: 'Dr. Meera Singh',
            type: 'Follow-up',
            status: 'Completed',
            notes: 'Vata imbalance improving with treatment.'
          }
        ],
        dietPlans: [
          {
            id: 'd2',
            name: 'Vata Pacifying Diet',
            startDate: '2024-01-11',
            endDate: '2024-02-11',
            status: 'Active',
            adherence: 92
          }
        ],
        lastVisit: '2024-01-10',
        nextAppointment: '2024-02-10',
        riskLevel: 'Low',
        createdAt: '2023-12-15',
        updatedAt: '2024-01-10'
      }
    ];

    setTimeout(() => {
      setPatients(mockPatients);
      setFilteredPatients(mockPatients);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = patients;

    if (searchTerm) {
      filtered = filtered.filter(
        (patient) =>
          patient.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.phone.includes(searchTerm)
      );
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter((patient) => {
        switch (filterStatus) {
          case 'High Risk':
            return patient.riskLevel === 'High';
          case 'Active Diet Plans':
            return patient.dietPlans.some(plan => plan.status === 'Active');
          case 'Recent Visits':
            const lastVisit = new Date(patient.lastVisit);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return lastVisit >= weekAgo;
          default:
            return true;
        }
      });
    }

    setFilteredPatients(filtered);
  }, [patients, searchTerm, filterStatus]);

  const handlePatientClick = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsPatientDialogOpen(true);
    setActiveTab(0);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, patient: Patient) => {
    event.stopPropagation();
    setSelectedPatient(patient);
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'High': return '#ef4444';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha.toLowerCase()) {
      case 'vata': return '#8b5cf6';
      case 'pitta': return '#ef4444';
      case 'kapha': return '#10b981';
      default: return '#6b7280';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
          Patient Management
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b' }}>
          Patient Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setIsAddPatientOpen(true)}
          sx={{
            borderRadius: 3,
            textTransform: 'none',
            px: 3,
            py: 1.5,
            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
          }}
        >
          Add New Patient
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          {
            title: 'Total Patients',
            value: patients.length,
            icon: <PersonIcon />,
            color: '#3b82f6',
            change: '+12%'
          },
          {
            title: 'Active Diet Plans',
            value: patients.reduce((acc, p) => acc + p.dietPlans.filter(d => d.status === 'Active').length, 0),
            icon: <NutritionIcon />,
            color: '#10b981',
            change: '+8%'
          },
          {
            title: 'High Risk Patients',
            value: patients.filter(p => p.riskLevel === 'High').length,
            icon: <WarningIcon />,
            color: '#ef4444',
            change: '-5%'
          },
          {
            title: 'Consultations Today',
            value: 12,
            icon: <MedicalIcon />,
            color: '#8b5cf6',
            change: '+15%'
          }
        ].map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                p: 3,
                borderRadius: 3,
                border: '1px solid #e2e8f0',
                '&:hover': {
                  boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                  transform: 'translateY(-2px)'
                },
                transition: 'all 0.3s ease'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#64748b', mb: 1 }}>
                    {stat.title}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                    {stat.value}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: stat.change.startsWith('+') ? '#10b981' : '#ef4444',
                      fontWeight: 600
                    }}
                  >
                    {stat.change} from last month
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    backgroundColor: `${stat.color}20`,
                    color: stat.color,
                    width: 56,
                    height: 56
                  }}
                >
                  {stat.icon}
                </Avatar>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Search and Filter */}
      <Card sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search patients by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#64748b' }} />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 }
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Filter by</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Filter by"
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="All">All Patients</MenuItem>
                  <MenuItem value="High Risk">High Risk</MenuItem>
                  <MenuItem value="Active Diet Plans">Active Diet Plans</MenuItem>
                  <MenuItem value="Recent Visits">Recent Visits</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  py: 1.5
                }}
              >
                Advanced Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card sx={{ borderRadius: 3 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600 }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Dosha Profile</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Last Visit</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Risk Level</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow
                  key={patient.id}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: '#f8fafc'
                    }
                  }}
                  onClick={() => handlePatientClick(patient)}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                        sx={{
                          mr: 2,
                          backgroundColor: getDoshaColor(patient.ayurvedicProfile.dominantDosha)
                        }}
                      >
                        {patient.firstName[0]}{patient.lastName[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {patient.firstName} {patient.lastName}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#64748b' }}>
                          Age {calculateAge(patient.dateOfBirth)} • {patient.gender}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                        <EmailIcon sx={{ fontSize: 16, mr: 1, color: '#64748b' }} />
                        {patient.email}
                      </Typography>
                      <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                        <PhoneIcon sx={{ fontSize: 16, mr: 1, color: '#64748b' }} />
                        {patient.phone}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Chip
                        label={patient.ayurvedicProfile.dominantDosha}
                        size="small"
                        sx={{
                          backgroundColor: `${getDoshaColor(patient.ayurvedicProfile.dominantDosha)}20`,
                          color: getDoshaColor(patient.ayurvedicProfile.dominantDosha),
                          fontWeight: 600,
                          mb: 1
                        }}
                      />
                      <Typography variant="caption" sx={{ display: 'block', color: '#64748b' }}>
                        {patient.ayurvedicProfile.constitution}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDate(patient.lastVisit)}
                    </Typography>
                    {patient.nextAppointment && (
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        Next: {formatDate(patient.nextAppointment)}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={patient.riskLevel}
                      size="small"
                      sx={{
                        backgroundColor: `${getRiskLevelColor(patient.riskLevel)}20`,
                        color: getRiskLevelColor(patient.riskLevel),
                        fontWeight: 600
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {patient.dietPlans.some(plan => plan.status === 'Active') && (
                        <Tooltip title="Active Diet Plan">
                          <Badge color="success" variant="dot">
                            <NutritionIcon sx={{ fontSize: 20, color: '#10b981', mr: 1 }} />
                          </Badge>
                        </Tooltip>
                      )}
                      {patient.nextAppointment && (
                        <Tooltip title="Upcoming Appointment">
                          <CalendarIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={(e) => handleMenuClick(e, patient)}
                      size="small"
                    >
                      <MoreIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Patient Details Dialog */}
      <Dialog
        open={isPatientDialogOpen}
        onClose={() => setIsPatientDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        {selectedPatient && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar
                    sx={{
                      mr: 2,
                      width: 56,
                      height: 56,
                      backgroundColor: getDoshaColor(selectedPatient.ayurvedicProfile.dominantDosha)
                    }}
                  >
                    {selectedPatient.firstName[0]}{selectedPatient.lastName[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                      {selectedPatient.firstName} {selectedPatient.lastName}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>
                      Patient ID: {selectedPatient.id} • Age {calculateAge(selectedPatient.dateOfBirth)}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label={selectedPatient.riskLevel + ' Risk'}
                  sx={{
                    backgroundColor: `${getRiskLevelColor(selectedPatient.riskLevel)}20`,
                    color: getRiskLevelColor(selectedPatient.riskLevel),
                    fontWeight: 600
                  }}
                />
              </Box>
            </DialogTitle>
            <DialogContent>
              <Tabs
                value={activeTab}
                onChange={(_, newValue) => setActiveTab(newValue)}
                sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
              >
                <Tab label="Overview" />
                <Tab label="Ayurvedic Profile" />
                <Tab label="Medical History" />
                <Tab label="Consultations" />
                <Tab label="Diet Plans" />
              </Tabs>

              <TabPanel value={activeTab} index={0}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Personal Information
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <EmailIcon sx={{ mr: 2, color: '#64748b' }} />
                        <Typography>{selectedPatient.email}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <PhoneIcon sx={{ mr: 2, color: '#64748b' }} />
                        <Typography>{selectedPatient.phone}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <CalendarIcon sx={{ mr: 2, color: '#64748b' }} />
                        <Typography>{formatDate(selectedPatient.dateOfBirth)}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                        <LocationIcon sx={{ mr: 2, color: '#64748b', mt: 0.5 }} />
                        <Typography>{selectedPatient.address}</Typography>
                      </Box>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Emergency Contact
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                        {selectedPatient.emergencyContact.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#64748b', mb: 1 }}>
                        {selectedPatient.emergencyContact.relationship}
                      </Typography>
                      <Typography variant="body2">
                        {selectedPatient.emergencyContact.phone}
                      </Typography>
                    </Card>
                  </Grid>
                </Grid>
              </TabPanel>

              <TabPanel value={activeTab} index={1}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                        Prakriti (Natural Constitution)
                      </Typography>
                      {Object.entries(selectedPatient.ayurvedicProfile.prakriti).map(([dosha, value]) => (
                        <Box key={dosha} sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography sx={{ textTransform: 'capitalize', fontWeight: 600 }}>
                              {dosha}
                            </Typography>
                            <Typography sx={{ fontWeight: 600 }}>{value}%</Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={value}
                            sx={{
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: '#e2e8f0',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: getDoshaColor(dosha),
                                borderRadius: 4
                              }
                            }}
                          />
                        </Box>
                      ))}
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                        Vikriti (Current State)
                      </Typography>
                      {Object.entries(selectedPatient.ayurvedicProfile.vikriti).map(([dosha, value]) => (
                        <Box key={dosha} sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography sx={{ textTransform: 'capitalize', fontWeight: 600 }}>
                              {dosha}
                            </Typography>
                            <Typography sx={{ fontWeight: 600 }}>{value}%</Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={value}
                            sx={{
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: '#e2e8f0',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: getDoshaColor(dosha),
                                borderRadius: 4
                              }
                            }}
                          />
                        </Box>
                      ))}
                    </Card>
                  </Grid>
                  <Grid item xs={12}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Current Imbalances
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selectedPatient.ayurvedicProfile.imbalances.map((imbalance, index) => (
                          <Chip
                            key={index}
                            label={imbalance}
                            color="warning"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Card>
                  </Grid>
                </Grid>
              </TabPanel>

              <TabPanel value={activeTab} index={2}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Medical History
                      </Typography>
                      {selectedPatient.medicalHistory.map((condition, index) => (
                        <Chip
                          key={index}
                          label={condition}
                          sx={{ mr: 1, mb: 1 }}
                          color="info"
                          variant="outlined"
                        />
                      ))}
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Allergies
                      </Typography>
                      {selectedPatient.allergies.map((allergy, index) => (
                        <Chip
                          key={index}
                          label={allergy}
                          sx={{ mr: 1, mb: 1 }}
                          color="error"
                          variant="outlined"
                        />
                      ))}
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Current Medications
                      </Typography>
                      {selectedPatient.currentMedications.map((medication, index) => (
                        <Chip
                          key={index}
                          label={medication}
                          sx={{ mr: 1, mb: 1 }}
                          color="success"
                          variant="outlined"
                        />
                      ))}
                    </Card>
                  </Grid>
                </Grid>
              </TabPanel>

              <TabPanel value={activeTab} index={3}>
                <Box>
                  {selectedPatient.consultations.map((consultation) => (
                    <Card key={consultation.id} sx={{ mb: 2, borderRadius: 3 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {consultation.type} Consultation
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#64748b' }}>
                              with {consultation.practitioner}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {formatDate(consultation.date)}
                            </Typography>
                            <Chip
                              label={consultation.status}
                              size="small"
                              color={consultation.status === 'Completed' ? 'success' : 'default'}
                            />
                          </Box>
                        </Box>
                        <Typography variant="body2">
                          {consultation.notes}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </TabPanel>

              <TabPanel value={activeTab} index={4}>
                <Box>
                  {selectedPatient.dietPlans.map((plan) => (
                    <Card key={plan.id} sx={{ mb: 2, borderRadius: 3 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {plan.name}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#64748b' }}>
                              {formatDate(plan.startDate)} - {formatDate(plan.endDate)}
                            </Typography>
                          </Box>
                          <Chip
                            label={plan.status}
                            color={plan.status === 'Active' ? 'success' : 'default'}
                          />
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2">Adherence</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {plan.adherence}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={plan.adherence}
                            sx={{
                              height: 6,
                              borderRadius: 3,
                              backgroundColor: '#e2e8f0',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: plan.adherence >= 80 ? '#10b981' : plan.adherence >= 60 ? '#f59e0b' : '#ef4444',
                                borderRadius: 3
                              }
                            }}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </TabPanel>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
              <Button onClick={() => setIsPatientDialogOpen(false)}>
                Close
              </Button>
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
                }}
              >
                Edit Patient
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          <ViewIcon sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <EditIcon sx={{ mr: 1 }} /> Edit Patient
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <AssignmentIcon sx={{ mr: 1 }} /> Create Diet Plan
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <CalendarIcon sx={{ mr: 1 }} /> Schedule Appointment
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleMenuClose} sx={{ color: '#ef4444' }}>
          <DeleteIcon sx={{ mr: 1 }} /> Delete Patient
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default PatientManagement;
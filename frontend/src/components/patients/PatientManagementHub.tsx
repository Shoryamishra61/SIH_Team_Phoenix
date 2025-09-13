import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, User, Calendar, Activity, Heart, Brain, TrendingUp, AlertCircle, CheckCircle, Clock, FileText, Stethoscope, Pill, Edit, Trash2, Eye, Save, X } from 'lucide-react';

interface Patient {
  _id: string; // Changed from id to _id to match MongoDB
  name: string;
  email: string;
  phone: string;
  address?: string;
  emergencyContact?: string;
  dateOfBirth?: Date;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  medicalHistory: {
    currentConditions?: string[];
    pastIllnesses?: string[];
    allergies?: string[];
    medications?: string[];
    familyHistory?: string[];
    surgeries?: string[];
    immunizations?: string[];
  };
  ayurvedicProfile: {
    prakriti: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Sama';
    vikriti?: string; // Current imbalance
    agni?: 'Mandagni' | 'Vishamagni' | 'Tikshnagni' | 'Samagni';
    ama?: boolean;
    ojas?: 'Diminished' | 'Normal' | 'Enhanced';
    doshaAnalysis?: {
      vata: number;
      pitta: number;
      kapha: number;
    };
  };
  lifestyle: {
    dietaryHabits?: string;
    exerciseRoutine?: string;
    sleepPattern?: string;
    stressLevels?: string;
    occupation?: string;
    habits?: string[];
  };
  vitalSigns: {
    height?: number;
    weight?: number;
    bmi?: number;
    bloodPressure?: string;
    pulse?: number;
    temperature?: number;
    respirationRate?: number;
  };
  consultations?: {
    date: Date;
    doctor: string;
    notes: string;
    prescription?: string[];
  }[];
  dietPlans?: {
    startDate: Date;
    endDate: Date;
    planDetails: string;
    recommendations?: string[];
  }[];
  progressTracking?: {
    date: Date;
    weight?: number;
    symptoms?: string[];
    notes?: string;
  }[];
  status: 'Active' | 'Inactive' | 'Follow-up Due';
  createdAt: Date;
  updatedAt: Date;
  lastVisit?: Date;
}

interface NewPatientForm {
  name: string;
  email: string;
  phone: string;
  address?: string;
  emergencyContact?: string;
  dateOfBirth?: string; // Using string for date input
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  // Medical History
  currentConditions?: string;
  pastIllnesses?: string;
  allergies?: string;
  medications?: string;
  familyHistory?: string;
  surgeries?: string;
  immunizations?: string;
  // Ayurvedic Profile
  prakriti: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Sama';
  vikriti?: string;
  agni?: 'Mandagni' | 'Vishamagni' | 'Tikshnagni' | 'Samagni';
  ama?: boolean;
  ojas?: 'Diminished' | 'Normal' | 'Enhanced';
  // Lifestyle
  dietaryHabits?: string;
  exerciseRoutine?: string;
  sleepPattern?: string;
  stressLevels?: string;
  occupation?: string;
  habits?: string;
  // Vital Signs
  height?: number;
  weight?: number;
  bloodPressure?: string;
  pulse?: number;
  temperature?: number;
  respirationRate?: number;
}

const PatientManagementHub: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [genderFilter, setGenderFilter] = useState<string>('');
  const [prakritiFilter, setPrakritiFilter] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [patientsPerPage] = useState(10);

  const [newPatient, setNewPatient] = useState<NewPatientForm>({
    name: '',
    email: '',
    phone: '',
    address: '',
    emergencyContact: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: '',
    currentConditions: '',
    pastIllnesses: '',
    allergies: '',
    medications: '',
    familyHistory: '',
    surgeries: '',
    immunizations: '',
    prakriti: 'Vata',
    vikriti: '',
    agni: 'Samagni',
    ama: false,
    ojas: 'Normal',
    dietaryHabits: '',
    exerciseRoutine: '',
    sleepPattern: '',
    stressLevels: '',
    occupation: '',
    habits: '',
    height: 0,
    weight: 0,
    bloodPressure: '',
    pulse: 0,
    temperature: 0,
    respirationRate: 0
  });

  // Load patients on component mount
  useEffect(() => {
    loadPatients();
  }, []);

  // Filter patients based on search and filters
  useEffect(() => {
    let filtered = patients;

    if (searchQuery) {
      filtered = filtered.filter(patient => 
        patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        patient.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        patient.phone.includes(searchQuery)
      );
    }

    if (statusFilter) {
      filtered = filtered.filter(patient => patient.status === statusFilter);
    }

    if (genderFilter) {
      filtered = filtered.filter(patient => patient.gender === genderFilter);
    }

    if (prakritiFilter) {
      filtered = filtered.filter(patient => patient.ayurvedicProfile.prakriti === prakritiFilter);
    }

    setFilteredPatients(filtered);
  }, [patients, searchQuery, statusFilter, genderFilter, prakritiFilter]);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/patients');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const patientsWithDates = data.data.patients.map((patient: any) => ({
            ...patient,
            dateOfBirth: patient.dateOfBirth ? new Date(patient.dateOfBirth) : undefined,
            createdAt: new Date(patient.createdAt),
            updatedAt: new Date(patient.updatedAt),
            lastVisit: patient.lastVisit ? new Date(patient.lastVisit) : undefined,
            consultations: patient.consultations?.map((c: any) => ({ ...c, date: new Date(c.date) })),
            dietPlans: patient.dietPlans?.map((dp: any) => ({ ...dp, startDate: new Date(dp.startDate), endDate: new Date(dp.endDate) })),
            progressTracking: patient.progressTracking?.map((pt: any) => ({ ...pt, date: new Date(pt.date) })),
          }));
          setPatients(patientsWithDates || []);
        } else {
          // If no patients exist, start with empty array
          setPatients([]);
        }
      } else {
        // If API not available, use mock data for demonstration
        setPatients(getMockPatients());
      }
    } catch (error) {
      console.error('Error loading patients:', error);
      // Use mock data if API is not available
      setPatients(getMockPatients());
    } finally {
      setLoading(false);
    }
  };

  const getMockPatients = (): Patient[] => {
    return [
      {
        _id: '1',
        name: 'Priya Sharma',
        email: 'priya.sharma@email.com',
        phone: '+91 98765 43210',
        address: '123 Green Park, New Delhi',
        emergencyContact: '+91 98765 43211',
        dateOfBirth: new Date('1989-05-10'),
        age: 34,
        gender: 'Female',
        bloodGroup: 'O+',
        medicalHistory: {
          currentConditions: ['Diabetes Type 2', 'Hypertension'],
          pastIllnesses: ['Thyroid'],
          allergies: ['Peanuts', 'Shellfish'],
          medications: ['Metformin', 'Lisinopril'],
          familyHistory: ['Diabetes', 'Heart Disease']
        },
        ayurvedicProfile: {
          prakriti: 'Pitta',
          vikriti: 'Pitta-Vata',
          agni: 'Samagni',
          ama: false,
          ojas: 'Normal',
          doshaAnalysis: {
            vata: 20,
            pitta: 80,
            kapha: 0
          }
        },
        lifestyle: {
          dietaryHabits: 'Vegetarian',
          exerciseRoutine: 'Moderate - 3x/week',
          sleepPattern: '6-7 hours',
          stressLevels: 'High',
          occupation: 'Software Engineer',
          habits: ['Coffee', 'Late night work']
        },
        vitalSigns: {
          height: 165,
          weight: 68,
          bmi: 25.0,
          bloodPressure: '140/90',
          pulse: 78,
          temperature: 98.6,
          respirationRate: 16
        },
        consultations: [],
        dietPlans: [],
        progressTracking: [],
        status: 'Active',
        createdAt: new Date('2024-01-15T10:00:00.000Z'),
        updatedAt: new Date('2024-01-15T10:00:00.000Z'),
        lastVisit: new Date('2024-01-20T10:00:00.000Z')
      },
      {
        _id: '2',
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@email.com',
        phone: '+91 87654 32109',
        address: '456 Lotus Colony, Mumbai',
        emergencyContact: '+91 87654 32108',
        dateOfBirth: new Date('1978-02-15'),
        age: 45,
        gender: 'Male',
        bloodGroup: 'A+',
        medicalHistory: {
          currentConditions: ['Obesity', 'Sleep Apnea'],
          pastIllnesses: ['Appendicitis'],
          allergies: ['Dust'],
          medications: ['CPAP therapy'],
          familyHistory: ['Obesity', 'Diabetes']
        },
        ayurvedicProfile: {
          prakriti: 'Kapha',
          vikriti: 'Kapha',
          agni: 'Samagni',
          ama: false,
          ojas: 'Normal',
          doshaAnalysis: {
            vata: 10,
            pitta: 10,
            kapha: 80
          }
        },
        lifestyle: {
          dietaryHabits: 'Non-vegetarian',
          exerciseRoutine: 'Minimal',
          sleepPattern: '8-9 hours',
          stressLevels: 'Moderate',
          occupation: 'Business Owner',
          habits: ['Smoking', 'Alcohol']
        },
        vitalSigns: {
          height: 175,
          weight: 95,
          bmi: 31.0,
          bloodPressure: '130/85',
          pulse: 72,
          temperature: 98.4,
          respirationRate: 14
        },
        consultations: [],
        dietPlans: [],
        progressTracking: [],
        status: 'Follow-up Due',
        createdAt: new Date('2024-01-10T10:00:00.000Z'),
        updatedAt: new Date('2024-01-10T10:00:00.000Z'),
        lastVisit: new Date('2024-01-18T10:00:00.000Z')
      },
      {
        _id: '3',
        name: 'Anita Desai',
        email: 'anita.desai@email.com',
        phone: '+91 76543 21098',
        address: '789 Wellness Street, Bangalore',
        emergencyContact: '+91 76543 21097',
        dateOfBirth: new Date('1995-07-20'),
        age: 28,
        gender: 'Female',
        bloodGroup: 'B-',
        medicalHistory: {
          currentConditions: ['Anxiety', 'IBS'],
          pastIllnesses: ['Anemia'],
          allergies: ['Gluten'],
          medications: ['Probiotics'],
          familyHistory: ['Anxiety disorders']
        },
        ayurvedicProfile: {
          prakriti: 'Vata',
          vikriti: 'Vata',
          agni: 'Samagni',
          ama: false,
          ojas: 'High',
          doshaAnalysis: {
            vata: 90,
            pitta: 0,
            kapha: 10
          }
        },
        lifestyle: {
          dietaryHabits: 'Gluten-free vegetarian',
          exerciseRoutine: 'Yoga daily',
          sleepPattern: '7-8 hours',
          stressLevels: 'High',
          occupation: 'Graphic Designer',
          habits: ['Meditation', 'Herbal tea']
        },
        vitalSigns: {
          height: 160,
          weight: 52,
          bmi: 20.3,
          bloodPressure: '110/70',
          pulse: 68,
          temperature: 98.2,
          respirationRate: 18
        },
        consultations: [],
        dietPlans: [],
        progressTracking: [],
        status: 'Active',
        createdAt: new Date('2024-01-12T10:00:00.000Z'),
        updatedAt: new Date('2024-01-12T10:00:00.000Z'),
        lastVisit: new Date('2024-01-22T10:00:00.000Z')
      }
    ];
  };

  const handleAddPatient = async () => {
    setLoading(true);
    setError('');
    try {
      const patientData = {
        name: newPatient.name,
        email: newPatient.email,
        phone: newPatient.phone,
        address: newPatient.address,
        emergencyContact: newPatient.emergencyContact,
        dateOfBirth: newPatient.dateOfBirth ? new Date(newPatient.dateOfBirth) : undefined,
        age: newPatient.age, // Age will be calculated on backend or derived from DOB
        gender: newPatient.gender,
        bloodGroup: newPatient.bloodGroup,
        medicalHistory: {
          currentConditions: newPatient.currentConditions?.split(',').map(s => s.trim()).filter(s => s),
          pastIllnesses: newPatient.pastIllnesses?.split(',').map(s => s.trim()).filter(s => s),
          allergies: newPatient.allergies?.split(',').map(s => s.trim()).filter(s => s),
          medications: newPatient.medications?.split(',').map(s => s.trim()).filter(s => s),
          familyHistory: newPatient.familyHistory?.split(',').map(s => s.trim()).filter(s => s),
          surgeries: newPatient.surgeries?.split(',').map(s => s.trim()).filter(s => s),
          immunizations: newPatient.immunizations?.split(',').map(s => s.trim()).filter(s => s),
        },
        ayurvedicProfile: {
          prakriti: newPatient.prakriti,
          vikriti: newPatient.vikriti,
          agni: newPatient.agni,
          ama: newPatient.ama,
          ojas: newPatient.ojas,
          // doshaAnalysis will be calculated on backend
        },
        lifestyle: {
          dietaryHabits: newPatient.dietaryHabits,
          exerciseRoutine: newPatient.exerciseRoutine,
          sleepPattern: newPatient.sleepPattern,
          stressLevels: newPatient.stressLevels,
          occupation: newPatient.occupation,
          habits: newPatient.habits?.split(',').map(s => s.trim()).filter(s => s),
        },
        vitalSigns: {
          height: newPatient.height,
          weight: newPatient.weight,
          bmi: (newPatient.height && newPatient.weight) ? (newPatient.weight / ((newPatient.height / 100) ** 2)) : undefined,
          bloodPressure: newPatient.bloodPressure,
          pulse: newPatient.pulse,
          temperature: newPatient.temperature,
          respirationRate: newPatient.respirationRate,
        },
        status: 'Active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const response = await fetch('/api/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(patientData)
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setPatients(prev => [...prev, data.data.patient]);
          setSuccess('Patient added successfully!');
          setShowAddModal(false);
          resetForm();
        } else {
          setError(data.message || 'Failed to add patient');
        }
      } else {
        // If API not available, add to local state for demonstration
        const newId = (patients.length + 1).toString();
        const newPatientRecord: Patient = {
          ...patientData,
          _id: newId,
          age: newPatient.age, // Keep age for mock data for now
          // Default values for nested objects if not provided in form (for mock)
          medicalHistory: patientData.medicalHistory || {},
          ayurvedicProfile: patientData.ayurvedicProfile || { prakriti: 'Sama' },
          lifestyle: patientData.lifestyle || {},
          vitalSigns: patientData.vitalSigns || {},
          consultations: [],
          dietPlans: [],
          progressTracking: [],
        };
        setPatients(prev => [...prev, newPatientRecord]);
        setSuccess('Patient added successfully!');
        setShowAddModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error adding patient:', error);
      setError('Failed to add patient. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePatient = async (patientId: string) => {
    if (!confirm('Are you sure you want to delete this patient? This action cannot be undone.')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/patients/${patientId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setPatients(prev => prev.filter(p => p._id !== patientId));
        setSuccess('Patient deleted successfully!');
      } else {
        // If API not available, remove from local state
        setPatients(prev => prev.filter(p => p._id !== patientId));
        setSuccess('Patient deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting patient:', error);
      setError('Failed to delete patient. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setNewPatient({
      name: '',
      email: '',
      phone: '',
      address: '',
      emergencyContact: '',
      dateOfBirth: '',
      gender: 'Male',
      bloodGroup: '',
      currentConditions: '',
      pastIllnesses: '',
      allergies: '',
      medications: '',
      familyHistory: '',
      surgeries: '',
      immunizations: '',
      prakriti: 'Vata',
      vikriti: '',
      agni: 'Samagni',
      ama: false,
      ojas: 'Normal',
      dietaryHabits: '',
      exerciseRoutine: '',
      sleepPattern: '',
      stressLevels: '',
      occupation: '',
      habits: '',
      height: 0,
      weight: 0,
      bloodPressure: '',
      pulse: 0,
      temperature: 0,
      respirationRate: 0,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 border-green-200';
      case 'Follow-up Due': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Inactive': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPrakritiColor = (prakriti: string) => {
    switch (prakriti) {
      case 'Vata': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pitta': return 'bg-red-100 text-red-800 border-red-200';
      case 'Kapha': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  // Pagination
  const indexOfLastPatient = currentPage * patientsPerPage;
  const indexOfFirstPatient = indexOfLastPatient - patientsPerPage;
  const currentPatients = filteredPatients.slice(indexOfFirstPatient, indexOfLastPatient);
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-green-100 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-4 lg:mb-0">
              <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
                <Stethoscope className="mr-3 h-8 w-8 text-green-600" />
                Patient Management System
              </h1>
              <p className="text-gray-600">
                Comprehensive patient records and health tracking for Ayurvedic practice
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center px-6 py-3 bg-green-600 text-gray-900 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Patient
            </button>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
            <button onClick={() => setError('')} className="ml-auto">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" />
            {success}
            <button onClick={() => setSuccess('')} className="ml-auto">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-green-100 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search patients by name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Follow-up Due">Follow-up Due</option>
              <option value="Inactive">Inactive</option>
            </select>
            
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            
            <select
              value={prakritiFilter}
              onChange={(e) => setPrakritiFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">All Prakriti</option>
              <option value="Vata">Vata</option>
              <option value="Pitta">Pitta</option>
              <option value="Kapha">Kapha</option>
              <option value="Vata-Pitta">Vata-Pitta</option>
              <option value="Pitta-Kapha">Pitta-Kapha</option>
              <option value="Vata-Kapha">Vata-Kapha</option>
            </select>
          </div>
        </div>

        {/* Patients Table */}
        <div className="bg-white rounded-xl shadow-sm border border-green-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Patients ({filteredPatients.length})
            </h2>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="flex space-x-4">
                <div className="rounded-full bg-green-200 h-12 w-12"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-green-200 rounded w-24"></div>
                  <div className="h-4 bg-green-200 rounded w-32"></div>
                </div>
              </div>
            </div>
          ) : currentPatients.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No patients found</h3>
              <p className="text-gray-600 mb-4">Get started by adding your first patient.</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center px-4 py-2 bg-green-600 text-gray-900 rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Patient
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Patient
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Prakriti
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Visit
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentPatients.map((patient) => (
                      <tr key={patient._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                                <User className="h-5 w-5 text-green-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{patient.name}</div>
                              <div className="text-sm text-gray-500">{patient.age} years, {patient.gender}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{patient.email}</div>
                          <div className="text-sm text-gray-500">{patient.phone}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getPrakritiColor(patient.ayurvedicProfile.prakriti)}`}>
                            {patient.ayurvedicProfile.prakriti}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(patient.status)}`}>
                            {patient.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString() : 'Never'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setSelectedPatient(patient)}
                              className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedPatient(patient);
                                setShowEditModal(true);
                              }}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                              title="Edit Patient"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeletePatient(patient._id)}
                              className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                              title="Delete Patient"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {indexOfFirstPatient + 1} to {Math.min(indexOfLastPatient, filteredPatients.length)} of {filteredPatients.length} patients
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1 text-sm text-gray-700">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Add Patient Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Add New Patient</h2>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      resetForm();
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <form onSubmit={(e) => { e.preventDefault(); handleAddPatient(); }} className="space-y-6">
                  {/* Personal Information */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={newPatient.name}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
                        <input
                          type="number"
                          required
                          min="1"
                          max="120"
                          value={newPatient.age || ''}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                        <select
                          required
                          value={newPatient.gender}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, gender: e.target.value as 'Male' | 'Female' | 'Other' }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                        <input
                          type="email"
                          required
                          value={newPatient.email}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                        <input
                          type="tel"
                          required
                          value={newPatient.phone}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                        <input
                          type="tel"
                          value={newPatient.emergencyContact}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, emergencyContact: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                        <input
                          type="date"
                          value={newPatient.dateOfBirth}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                        <input
                          type="text"
                          value={newPatient.bloodGroup}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, bloodGroup: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                      <textarea
                        value={newPatient.address}
                        onChange={(e) => setNewPatient(prev => ({ ...prev, address: e.target.value }))}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Ayurvedic Constitution */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Ayurvedic Constitution</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Prakriti (Natural Constitution) *</label>
                        <select
                          required
                          value={newPatient.prakriti}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, prakriti: e.target.value as any }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          <option value="Vata">Vata</option>
                          <option value="Pitta">Pitta</option>
                          <option value="Kapha">Kapha</option>
                          <option value="Vata-Pitta">Vata-Pitta</option>
                          <option value="Pitta-Kapha">Pitta-Kapha</option>
                          <option value="Vata-Kapha">Vata-Kapha</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Vikriti (Current State)</label>
                        <input
                          type="text"
                          value={newPatient.vikriti}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, vikriti: e.target.value }))}
                          placeholder="Current imbalance or state"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Agni (Digestive Fire)</label>
                        <select
                          value={newPatient.agni}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, agni: e.target.value as any }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          <option value="Mandagni">Mandagni</option>
                          <option value="Vishamagni">Vishamagni</option>
                          <option value="Tikshnagni">Tikshnagni</option>
                          <option value="Samagni">Samagni</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ama (Toxins)</label>
                        <select
                          value={newPatient.ama ? 'Yes' : 'No'}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, ama: e.target.value === 'Yes' }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ojas (Vitality)</label>
                        <select
                          value={newPatient.ojas}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, ojas: e.target.value as any }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          <option value="Diminished">Diminished</option>
                          <option value="Normal">Normal</option>
                          <option value="Enhanced">Enhanced</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dosha Analysis</label>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="flex items-center">
                            <input type="radio" id="vata" name="doshaAnalysis" value="Vata" checked={newPatient.doshaAnalysis?.vata === 100} onChange={() => setNewPatient(prev => ({ ...prev, doshaAnalysis: { ...prev.doshaAnalysis, vata: 100 } }))} />
                            <label htmlFor="vata" className="ml-2 text-sm text-gray-700">Vata</label>
                          </div>
                          <div className="flex items-center">
                            <input type="radio" id="pitta" name="doshaAnalysis" value="Pitta" checked={newPatient.doshaAnalysis?.pitta === 100} onChange={() => setNewPatient(prev => ({ ...prev, doshaAnalysis: { ...prev.doshaAnalysis, pitta: 100 } }))} />
                            <label htmlFor="pitta" className="ml-2 text-sm text-gray-700">Pitta</label>
                          </div>
                          <div className="flex items-center">
                            <input type="radio" id="kapha" name="doshaAnalysis" value="Kapha" checked={newPatient.doshaAnalysis?.kapha === 100} onChange={() => setNewPatient(prev => ({ ...prev, doshaAnalysis: { ...prev.doshaAnalysis, kapha: 100 } }))} />
                            <label htmlFor="kapha" className="ml-2 text-sm text-gray-700">Kapha</label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Medical Information */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Medical Information</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Conditions</label>
                        <input
                          type="text"
                          value={newPatient.currentConditions}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, currentConditions: e.target.value }))}
                          placeholder="Separate multiple conditions with commas"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
                        <input
                          type="text"
                          value={newPatient.allergies}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, allergies: e.target.value }))}
                          placeholder="Separate multiple allergies with commas"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
                        <input
                          type="text"
                          value={newPatient.medications}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, medications: e.target.value }))}
                          placeholder="Separate multiple medications with commas"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Past Illnesses</label>
                        <input
                          type="text"
                          value={newPatient.pastIllnesses}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, pastIllnesses: e.target.value }))}
                          placeholder="Separate multiple past illnesses with commas"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Surgeries</label>
                        <input
                          type="text"
                          value={newPatient.surgeries}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, surgeries: e.target.value }))}
                          placeholder="Separate multiple surgeries with commas"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Immunizations</label>
                        <input
                          type="text"
                          value={newPatient.immunizations}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, immunizations: e.target.value }))}
                          placeholder="Separate multiple immunizations with commas"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Family History</label>
                        <input
                          type="text"
                          value={newPatient.familyHistory}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, familyHistory: e.target.value }))}
                          placeholder="Separate multiple family history items with commas"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Vital Signs */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Vital Signs</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm) *</label>
                        <input
                          type="number"
                          required
                          min="50"
                          max="250"
                          value={newPatient.height || ''}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, height: parseFloat(e.target.value) || 0 }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg) *</label>
                        <input
                          type="number"
                          required
                          min="10"
                          max="300"
                          step="0.1"
                          value={newPatient.weight || ''}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">BMI</label>
                        <input
                          type="text"
                          value={newPatient.height && newPatient.weight ? 
                            (newPatient.weight / ((newPatient.height / 100) ** 2)).toFixed(1) : ''}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Blood Pressure</label>
                        <input
                          type="text"
                          value={newPatient.bloodPressure}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, bloodPressure: e.target.value }))}
                          placeholder="120/80"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Pulse (bpm)</label>
                        <input
                          type="number"
                          min="40"
                          max="200"
                          value={newPatient.pulse || ''}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, pulse: parseInt(e.target.value) || 0 }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Temperature (°F)</label>
                        <input
                          type="number"
                          min="95"
                          max="110"
                          step="0.1"
                          value={newPatient.temperature || ''}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, temperature: parseFloat(e.target.value) || 0 }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Respiration Rate (bpm)</label>
                        <input
                          type="number"
                          min="8"
                          max="30"
                          value={newPatient.respirationRate || ''}
                          onChange={(e) => setNewPatient(prev => ({ ...prev, respirationRate: parseInt(e.target.value) || 0 }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddModal(false);
                        resetForm();
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center px-6 py-2 bg-green-600 text-gray-900 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <div className="rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Adding Patient...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Add Patient
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Patient Details Modal */}
        {selectedPatient && !showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Patient Details</h2>
                  <button
                    onClick={() => setSelectedPatient(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Patient Header */}
                <div className="flex items-center space-x-4">
                  <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                    <User className="h-8 w-8 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{selectedPatient.name}</h3>
                    <p className="text-gray-600">{selectedPatient.age} years old, {selectedPatient.gender}</p>
                    <div className="flex space-x-2 mt-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getPrakritiColor(selectedPatient.ayurvedicProfile.prakriti)}`}>
                        {selectedPatient.ayurvedicProfile.prakriti}
                      </span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(selectedPatient.status)}`}>
                        {selectedPatient.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Contact Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <p className="text-gray-900">{selectedPatient.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <p className="text-gray-900">{selectedPatient.phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Emergency Contact</label>
                      <p className="text-gray-900">{selectedPatient.emergencyContact || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Address</label>
                      <p className="text-gray-900">{selectedPatient.address || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                      <p className="text-gray-900">{selectedPatient.dateOfBirth ? new Date(selectedPatient.dateOfBirth).toLocaleDateString() : 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Blood Group</label>
                      <p className="text-gray-900">{selectedPatient.bloodGroup || 'Not provided'}</p>
                    </div>
                  </div>
                </div>

                {/* Medical History */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Medical History</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Current Conditions</label>
                      <div className="space-y-1">
                        {selectedPatient.medicalHistory.currentConditions?.length > 0 ? (
                          selectedPatient.medicalHistory.currentConditions?.map((condition, index) => (
                            <span key={index} className="inline-block bg-red-100 text-red-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {condition}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
                      <div className="space-y-1">
                        {selectedPatient.medicalHistory.allergies?.length > 0 ? (
                          selectedPatient.medicalHistory.allergies?.map((allergy, index) => (
                            <span key={index} className="inline-block bg-yellow-100 text-yellow-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {allergy}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
                      <div className="space-y-1">
                        {selectedPatient.medicalHistory.medications?.length > 0 ? (
                          selectedPatient.medicalHistory.medications?.map((medication, index) => (
                            <span key={index} className="inline-block bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {medication}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Family History</label>
                      <div className="space-y-1">
                        {selectedPatient.medicalHistory.familyHistory?.length > 0 ? (
                          selectedPatient.medicalHistory.familyHistory?.map((history, index) => (
                            <span key={index} className="inline-block bg-purple-100 text-purple-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {history}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Past Illnesses</label>
                      <div className="space-y-1">
                        {selectedPatient.medicalHistory.pastIllnesses?.length > 0 ? (
                          selectedPatient.medicalHistory.pastIllnesses?.map((illness, index) => (
                            <span key={index} className="inline-block bg-orange-100 text-orange-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {illness}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Surgeries</label>
                      <div className="space-y-1">
                        {selectedPatient.medicalHistory.surgeries?.length > 0 ? (
                          selectedPatient.medicalHistory.surgeries?.map((surgery, index) => (
                            <span key={index} className="inline-block bg-teal-100 text-teal-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {surgery}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Immunizations</label>
                      <div className="space-y-1">
                        {selectedPatient.medicalHistory.immunizations?.length > 0 ? (
                          selectedPatient.medicalHistory.immunizations?.map((immunization, index) => (
                            <span key={index} className="inline-block bg-indigo-100 text-indigo-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {immunization}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ayurvedic Constitution */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Ayurvedic Constitution</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Prakriti (Natural Constitution)</label>
                      <p className="text-gray-900">{selectedPatient.ayurvedicProfile.prakriti}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Vikriti (Current State)</label>
                      <p className="text-gray-900">{selectedPatient.ayurvedicProfile.vikriti || 'Same as Prakriti'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Agni (Digestive Fire)</label>
                      <p className="text-gray-900">{selectedPatient.ayurvedicProfile.agni || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ama (Toxins)</label>
                      <p className="text-gray-900">{selectedPatient.ayurvedicProfile.ama ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ojas (Vitality)</label>
                      <p className="text-gray-900">{selectedPatient.ayurvedicProfile.ojas || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Dosha Analysis</label>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="flex items-center">
                          <input type="radio" id="vata-detail" name="doshaAnalysis" value="Vata" checked={selectedPatient.ayurvedicProfile.doshaAnalysis?.vata === 100} disabled />
                          <label htmlFor="vata-detail" className="ml-2 text-sm text-gray-700">Vata</label>
                        </div>
                        <div className="flex items-center">
                          <input type="radio" id="pitta-detail" name="doshaAnalysis" value="Pitta" checked={selectedPatient.ayurvedicProfile.doshaAnalysis?.pitta === 100} disabled />
                          <label htmlFor="pitta-detail" className="ml-2 text-sm text-gray-700">Pitta</label>
                        </div>
                        <div className="flex items-center">
                          <input type="radio" id="kapha-detail" name="doshaAnalysis" value="Kapha" checked={selectedPatient.ayurvedicProfile.doshaAnalysis?.kapha === 100} disabled />
                          <label htmlFor="kapha-detail" className="ml-2 text-sm text-gray-700">Kapha</label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Consultations */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Consultations</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prescription</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedPatient.consultations?.map((consultation, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(consultation.date).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{consultation.doctor}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{consultation.notes}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {consultation.prescription && consultation.prescription.length > 0 ? (
                                <ul className="list-disc list-inside text-sm text-gray-700">
                                  {consultation.prescription.map((item, subIndex) => (
                                    <li key={subIndex}>{item}</li>
                                  ))}
                                </ul>
                              ) : (
                                'N/A'
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Diet Plans */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Diet Plans</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">End Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan Details</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recommendations</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedPatient.dietPlans?.map((plan, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(plan.startDate).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(plan.endDate).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{plan.planDetails}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {plan.recommendations && plan.recommendations.length > 0 ? (
                                <ul className="list-disc list-inside text-sm text-gray-700">
                                  {plan.recommendations.map((item, subIndex) => (
                                    <li key={subIndex}>{item}</li>
                                  ))}
                                </ul>
                              ) : (
                                'N/A'
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Progress Tracking */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Progress Tracking</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Symptoms</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedPatient.progressTracking?.map((progress, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(progress.date).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{progress.weight ? `${progress.weight} kg` : 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {progress.symptoms && progress.symptoms.length > 0 ? (
                                <ul className="list-disc list-inside text-sm text-gray-700">
                                  {progress.symptoms.map((item, subIndex) => (
                                    <li key={subIndex}>{item}</li>
                                  ))}
                                </ul>
                              ) : (
                                'N/A'
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{progress.notes || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Vital Signs */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Current Vital Signs</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-blue-800">{selectedPatient.vitalSigns.height || 'N/A'} cm</div>
                      <div className="text-sm text-blue-600">Height</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-green-800">{selectedPatient.vitalSigns.weight || 'N/A'} kg</div>
                      <div className="text-sm text-green-600">Weight</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-purple-800">{selectedPatient.vitalSigns.bmi ? selectedPatient.vitalSigns.bmi.toFixed(1) : 'N/A'}</div>
                      <div className="text-sm text-purple-600">BMI</div>
                    </div>
                    <div className="bg-red-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-red-800">{selectedPatient.vitalSigns.bloodPressure || 'N/A'}</div>
                      <div className="text-sm text-red-600">BP</div>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-orange-800">{selectedPatient.vitalSigns.pulse || 'N/A'}</div>
                      <div className="text-sm text-orange-600">Pulse</div>
                    </div>
                    <div className="bg-indigo-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-indigo-800">{selectedPatient.vitalSigns.temperature || 'N/A'}°F</div>
                      <div className="text-sm text-indigo-600">Temp</div>
                    </div>
                    <div className="bg-teal-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-teal-800">{selectedPatient.vitalSigns.respirationRate || 'N/A'}</div>
                      <div className="text-sm text-teal-600">Resp Rate</div>
                    </div>
                  </div>
                </div>

                {/* Lifestyle Information */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Lifestyle Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Dietary Habits</label>
                      <p className="text-gray-900">{selectedPatient.lifestyle.dietaryHabits || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Exercise Routine</label>
                      <p className="text-gray-900">{selectedPatient.lifestyle.exerciseRoutine || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Sleep Pattern</label>
                      <p className="text-gray-900">{selectedPatient.lifestyle.sleepPattern || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Stress Levels</label>
                      <p className="text-gray-900">{selectedPatient.lifestyle.stressLevels || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Occupation</label>
                      <p className="text-gray-900">{selectedPatient.lifestyle.occupation || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Habits</label>
                      <div className="space-y-1">
                        {selectedPatient.lifestyle.habits?.length > 0 ? (
                          selectedPatient.lifestyle.habits?.map((habit, index) => (
                            <span key={index} className="inline-block bg-gray-100 text-gray-800 text-sm px-2 py-1 rounded mr-1 mb-1">
                              {habit}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">None reported</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientManagementHub;
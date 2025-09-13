import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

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

interface PatientStats {
  totalPatients: number;
  activeDietPlans: number;
  highRiskPatients: number;
  consultationsToday: number;
  newPatientsThisMonth: number;
  averageAdherence: number;
}

interface PatientContextType {
  patients: Patient[];
  selectedPatient: Patient | null;
  patientStats: PatientStats;
  isLoading: boolean;
  error: string | null;
  
  // Patient management
  fetchPatients: () => Promise<void>;
  getPatientById: (id: string) => Patient | undefined;
  createPatient: (patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Patient>;
  updatePatient: (id: string, updates: Partial<Patient>) => Promise<Patient>;
  deletePatient: (id: string) => Promise<void>;
  setSelectedPatient: (patient: Patient | null) => void;
  
  // Search and filtering
  searchPatients: (query: string) => Patient[];
  filterPatientsByRisk: (riskLevel: 'Low' | 'Medium' | 'High') => Patient[];
  filterPatientsByDosha: (dosha: string) => Patient[];
  getRecentPatients: (days: number) => Patient[];
  
  // Ayurvedic profile management
  updateAyurvedicProfile: (patientId: string, profile: Patient['ayurvedicProfile']) => Promise<void>;
  calculateDoshaBalance: (prakriti: Patient['ayurvedicProfile']['prakriti']) => string;
  
  // Consultation management
  addConsultation: (patientId: string, consultation: Omit<Patient['consultations'][0], 'id'>) => Promise<void>;
  updateConsultation: (patientId: string, consultationId: string, updates: Partial<Patient['consultations'][0]>) => Promise<void>;
  
  // Diet plan management
  addDietPlan: (patientId: string, dietPlan: Omit<Patient['dietPlans'][0], 'id'>) => Promise<void>;
  updateDietPlan: (patientId: string, dietPlanId: string, updates: Partial<Patient['dietPlans'][0]>) => Promise<void>;
  
  // Analytics
  getPatientStats: () => PatientStats;
  getDoshaDistribution: () => { [key: string]: number };
  getAdherenceMetrics: () => { average: number; byRisk: { [key: string]: number } };
}

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export const usePatient = (): PatientContextType => {
  const context = useContext(PatientContext);
  if (!context) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
};

interface PatientProviderProps {
  children: ReactNode;
}

export const PatientProvider: React.FC<PatientProviderProps> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock API functions - replace with actual API calls
  const fetchPatients = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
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
        },
        {
          id: '3',
          firstName: 'Kavya',
          lastName: 'Nair',
          email: 'kavya.nair@email.com',
          phone: '+91 76543 21098',
          dateOfBirth: '1992-11-08',
          gender: 'Female',
          address: '789 Beach Road, Chennai, Tamil Nadu 600001',
          emergencyContact: {
            name: 'Ravi Nair',
            phone: '+91 76543 21097',
            relationship: 'Father'
          },
          medicalHistory: ['Anxiety', 'Digestive Issues'],
          allergies: ['Gluten'],
          currentMedications: ['Probiotics'],
          ayurvedicProfile: {
            prakriti: { vata: 25, pitta: 30, kapha: 45 },
            vikriti: { vata: 35, pitta: 25, kapha: 40 },
            dominantDosha: 'Kapha',
            constitution: 'Kapha-Pitta',
            imbalances: ['Sluggish Kapha', 'Weak Agni']
          },
          consultations: [
            {
              id: 'c3',
              date: '2024-01-20',
              practitioner: 'Dr. Pradeep Kumar',
              type: 'Initial',
              status: 'Completed',
              notes: 'Kapha imbalance with digestive weakness identified.'
            }
          ],
          dietPlans: [
            {
              id: 'd3',
              name: 'Kapha Reducing Diet',
              startDate: '2024-01-21',
              endDate: '2024-02-21',
              status: 'Active',
              adherence: 78
            }
          ],
          lastVisit: '2024-01-20',
          nextAppointment: '2024-02-20',
          riskLevel: 'High',
          createdAt: '2024-01-05',
          updatedAt: '2024-01-20'
        }
      ];
      
      setPatients(mockPatients);
    } catch (err) {
      setError('Failed to fetch patients');
      console.error('Error fetching patients:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const getPatientById = (id: string): Patient | undefined => {
    return patients.find(patient => patient.id === id);
  };

  const createPatient = async (patientData: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Patient> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newPatient: Patient = {
        ...patientData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setPatients(prev => [...prev, newPatient]);
      return newPatient;
    } catch (err) {
      setError('Failed to create patient');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updatePatient = async (id: string, updates: Partial<Patient>): Promise<Patient> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const updatedPatient = {
        ...patients.find(p => p.id === id)!,
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      setPatients(prev => prev.map(p => p.id === id ? updatedPatient : p));
      
      if (selectedPatient?.id === id) {
        setSelectedPatient(updatedPatient);
      }
      
      return updatedPatient;
    } catch (err) {
      setError('Failed to update patient');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deletePatient = async (id: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setPatients(prev => prev.filter(p => p.id !== id));
      
      if (selectedPatient?.id === id) {
        setSelectedPatient(null);
      }
    } catch (err) {
      setError('Failed to delete patient');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const searchPatients = (query: string): Patient[] => {
    if (!query.trim()) return patients;
    
    const lowercaseQuery = query.toLowerCase();
    return patients.filter(patient => 
      patient.firstName.toLowerCase().includes(lowercaseQuery) ||
      patient.lastName.toLowerCase().includes(lowercaseQuery) ||
      patient.email.toLowerCase().includes(lowercaseQuery) ||
      patient.phone.includes(query)
    );
  };

  const filterPatientsByRisk = (riskLevel: 'Low' | 'Medium' | 'High'): Patient[] => {
    return patients.filter(patient => patient.riskLevel === riskLevel);
  };

  const filterPatientsByDosha = (dosha: string): Patient[] => {
    return patients.filter(patient => 
      patient.ayurvedicProfile.dominantDosha.toLowerCase().includes(dosha.toLowerCase())
    );
  };

  const getRecentPatients = (days: number): Patient[] => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return patients.filter(patient => {
      const lastVisit = new Date(patient.lastVisit);
      return lastVisit >= cutoffDate;
    });
  };

  const updateAyurvedicProfile = async (patientId: string, profile: Patient['ayurvedicProfile']): Promise<void> => {
    await updatePatient(patientId, { ayurvedicProfile: profile });
  };

  const calculateDoshaBalance = (prakriti: Patient['ayurvedicProfile']['prakriti']): string => {
    const { vata, pitta, kapha } = prakriti;
    const max = Math.max(vata, pitta, kapha);
    
    if (vata === max && pitta === max) return 'Vata-Pitta';
    if (pitta === max && kapha === max) return 'Pitta-Kapha';
    if (vata === max && kapha === max) return 'Vata-Kapha';
    
    if (vata === max) return 'Vata';
    if (pitta === max) return 'Pitta';
    if (kapha === max) return 'Kapha';
    
    return 'Balanced';
  };

  const addConsultation = async (patientId: string, consultation: Omit<Patient['consultations'][0], 'id'>): Promise<void> => {
    const patient = getPatientById(patientId);
    if (!patient) throw new Error('Patient not found');
    
    const newConsultation = {
      ...consultation,
      id: Date.now().toString()
    };
    
    const updatedConsultations = [...patient.consultations, newConsultation];
    await updatePatient(patientId, { consultations: updatedConsultations });
  };

  const updateConsultation = async (patientId: string, consultationId: string, updates: Partial<Patient['consultations'][0]>): Promise<void> => {
    const patient = getPatientById(patientId);
    if (!patient) throw new Error('Patient not found');
    
    const updatedConsultations = patient.consultations.map(c => 
      c.id === consultationId ? { ...c, ...updates } : c
    );
    
    await updatePatient(patientId, { consultations: updatedConsultations });
  };

  const addDietPlan = async (patientId: string, dietPlan: Omit<Patient['dietPlans'][0], 'id'>): Promise<void> => {
    const patient = getPatientById(patientId);
    if (!patient) throw new Error('Patient not found');
    
    const newDietPlan = {
      ...dietPlan,
      id: Date.now().toString()
    };
    
    const updatedDietPlans = [...patient.dietPlans, newDietPlan];
    await updatePatient(patientId, { dietPlans: updatedDietPlans });
  };

  const updateDietPlan = async (patientId: string, dietPlanId: string, updates: Partial<Patient['dietPlans'][0]>): Promise<void> => {
    const patient = getPatientById(patientId);
    if (!patient) throw new Error('Patient not found');
    
    const updatedDietPlans = patient.dietPlans.map(d => 
      d.id === dietPlanId ? { ...d, ...updates } : d
    );
    
    await updatePatient(patientId, { dietPlans: updatedDietPlans });
  };

  const getPatientStats = (): PatientStats => {
    const totalPatients = patients.length;
    const activeDietPlans = patients.reduce((acc, p) => 
      acc + p.dietPlans.filter(d => d.status === 'Active').length, 0
    );
    const highRiskPatients = patients.filter(p => p.riskLevel === 'High').length;
    
    // Mock consultations today
    const consultationsToday = 12;
    
    // Calculate new patients this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const newPatientsThisMonth = patients.filter(p => 
      new Date(p.createdAt) >= thisMonth
    ).length;
    
    // Calculate average adherence
    const allDietPlans = patients.flatMap(p => p.dietPlans);
    const averageAdherence = allDietPlans.length > 0 
      ? allDietPlans.reduce((acc, d) => acc + d.adherence, 0) / allDietPlans.length
      : 0;
    
    return {
      totalPatients,
      activeDietPlans,
      highRiskPatients,
      consultationsToday,
      newPatientsThisMonth,
      averageAdherence
    };
  };

  const getDoshaDistribution = (): { [key: string]: number } => {
    const distribution: { [key: string]: number } = {
      'Vata': 0,
      'Pitta': 0,
      'Kapha': 0,
      'Vata-Pitta': 0,
      'Pitta-Kapha': 0,
      'Vata-Kapha': 0
    };
    
    patients.forEach(patient => {
      const dosha = patient.ayurvedicProfile.dominantDosha;
      distribution[dosha] = (distribution[dosha] || 0) + 1;
    });
    
    return distribution;
  };

  const getAdherenceMetrics = (): { average: number; byRisk: { [key: string]: number } } => {
    const allDietPlans = patients.flatMap(p => p.dietPlans);
    const average = allDietPlans.length > 0 
      ? allDietPlans.reduce((acc, d) => acc + d.adherence, 0) / allDietPlans.length
      : 0;
    
    const byRisk: { [key: string]: number } = {
      'Low': 0,
      'Medium': 0,
      'High': 0
    };
    
    ['Low', 'Medium', 'High'].forEach(risk => {
      const riskPatients = patients.filter(p => p.riskLevel === risk);
      const riskDietPlans = riskPatients.flatMap(p => p.dietPlans);
      byRisk[risk] = riskDietPlans.length > 0 
        ? riskDietPlans.reduce((acc, d) => acc + d.adherence, 0) / riskDietPlans.length
        : 0;
    });
    
    return { average, byRisk };
  };

  const patientStats = getPatientStats();

  // Load patients on mount
  useEffect(() => {
    fetchPatients();
  }, []);

  const contextValue: PatientContextType = {
    patients,
    selectedPatient,
    patientStats,
    isLoading,
    error,
    fetchPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    setSelectedPatient,
    searchPatients,
    filterPatientsByRisk,
    filterPatientsByDosha,
    getRecentPatients,
    updateAyurvedicProfile,
    calculateDoshaBalance,
    addConsultation,
    updateConsultation,
    addDietPlan,
    updateDietPlan,
    getPatientStats,
    getDoshaDistribution,
    getAdherenceMetrics
  };

  return (
    <PatientContext.Provider value={contextValue}>
      {children}
    </PatientContext.Provider>
  );
};

export default PatientContext;
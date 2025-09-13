import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Users,
  TrendingUp,
  Heart,
  Brain,
  Leaf,
  Zap,
  Calendar,
  Clock,
  Star,
  ArrowUp,
  ArrowDown,
  Plus,
  Bell,
  Search,
  Filter,
  MoreVertical,
  ChevronRight,
  Sparkles,
  Target,
  Award
} from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  color: string;
  delay: number;
}

interface PatientCardProps {
  id: string;
  name: string;
  age: number;
  condition: string;
  lastVisit: string;
  status: 'improving' | 'stable' | 'needs-attention';
  avatar: string;
  progress: number;
}

interface ActivityItemProps {
  type: 'consultation' | 'diet-plan' | 'analysis' | 'alert';
  title: string;
  description: string;
  time: string;
  priority: 'high' | 'medium' | 'low';
}

const EnhancedDashboard: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const metrics = [
    {
      title: 'Total Patients',
      value: '2,847',
      change: 12.5,
      icon: <Users className="h-6 w-6" />,
      color: 'from-blue-500 to-blue-600',
      delay: 0
    },
    {
      title: 'Active Diet Plans',
      value: '1,234',
      change: 8.2,
      icon: <Leaf className="h-6 w-6" />,
      color: 'from-green-500 to-green-600',
      delay: 0.1
    },
    {
      title: 'AI Recommendations',
      value: '5,678',
      change: 15.7,
      icon: <Brain className="h-6 w-6" />,
      color: 'from-purple-500 to-purple-600',
      delay: 0.2
    },
    {
      title: 'Success Rate',
      value: '94.2%',
      change: 3.1,
      icon: <Target className="h-6 w-6" />,
      color: 'from-emerald-500 to-emerald-600',
      delay: 0.3
    }
  ];

  const recentPatients: PatientCardProps[] = [
    {
      id: '1',
      name: 'Priya Sharma',
      age: 34,
      condition: 'Diabetes Management',
      lastVisit: '2 hours ago',
      status: 'improving',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
      progress: 85
    },
    {
      id: '2',
      name: 'Rajesh Kumar',
      age: 45,
      condition: 'Hypertension',
      lastVisit: '1 day ago',
      status: 'stable',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      progress: 72
    },
    {
      id: '3',
      name: 'Anita Desai',
      age: 28,
      condition: 'Weight Management',
      lastVisit: '3 hours ago',
      status: 'improving',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
      progress: 91
    },
    {
      id: '4',
      name: 'Vikram Singh',
      age: 52,
      condition: 'Digestive Issues',
      lastVisit: '5 hours ago',
      status: 'needs-attention',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      progress: 45
    }
  ];

  const recentActivities: ActivityItemProps[] = [
    {
      type: 'consultation',
      title: 'New Consultation',
      description: 'Dr. Sharma completed consultation with Priya Patel',
      time: '5 min ago',
      priority: 'high'
    },
    {
      type: 'diet-plan',
      title: 'Diet Plan Generated',
      description: 'AI-powered meal plan created for Rajesh Kumar',
      time: '12 min ago',
      priority: 'medium'
    },
    {
      type: 'analysis',
      title: 'Health Analysis Complete',
      description: 'Comprehensive report generated for Anita Desai',
      time: '25 min ago',
      priority: 'medium'
    },
    {
      type: 'alert',
      title: 'Attention Required',
      description: 'Patient Vikram Singh needs follow-up consultation',
      time: '1 hour ago',
      priority: 'high'
    }
  ];

  const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, icon, color, delay }) => {
    const [isHovered, setIsHovered] = useState(false);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay }}
        whileHover={{ y: -5, scale: 1.02 }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className="relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group cursor-pointer"
      >
        <motion.div
          className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
          animate={isHovered ? { scale: 1.1 } : { scale: 1 }}
        />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <motion.div
              className={`p-3 rounded-xl bg-gradient-to-br ${color} text-white`}
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              {icon}
            </motion.div>
            
            <motion.div
              className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                change > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              {change > 0 ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
              {Math.abs(change)}%
            </motion.div>
          </div>
          
          <motion.div
            className="text-2xl font-bold text-gray-900 mb-1"
            animate={isHovered ? { scale: 1.05 } : { scale: 1 }}
          >
            {value}
          </motion.div>
          
          <div className="text-sm text-gray-600">{title}</div>
        </div>
        
        <motion.div
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
          initial={{ scale: 0 }}
          animate={isHovered ? { scale: 1 } : { scale: 0 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <Sparkles className="h-4 w-4 text-gray-400" />
        </motion.div>
      </motion.div>
    );
  };

  const PatientCard: React.FC<PatientCardProps> = ({ name, age, condition, lastVisit, status, avatar, progress }) => {
    const statusColors = {
      improving: 'bg-green-100 text-green-800',
      stable: 'bg-blue-100 text-blue-800',
      'needs-attention': 'bg-red-100 text-red-800'
    };
    
    return (
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <motion.img
              src={avatar}
              alt={name}
              className="w-12 h-12 rounded-full mr-3 border-2 border-gray-200"
              whileHover={{ scale: 1.1 }}
            />
            <div>
              <h3 className="font-semibold text-gray-900">{name}</h3>
              <p className="text-sm text-gray-600">{age} years old</p>
            </div>
          </div>
          
          <motion.div
            className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
          >
            {status.replace('-', ' ')}
          </motion.div>
        </div>
        
        <div className="mb-3">
          <p className="text-sm text-gray-700 mb-1">{condition}</p>
          <p className="text-xs text-gray-500">Last visit: {lastVisit}</p>
        </div>
        
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className={`h-2 rounded-full ${
                progress >= 80 ? 'bg-green-500' : progress >= 60 ? 'bg-blue-500' : 'bg-red-500'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
        </div>
        
        <motion.div
          className="flex items-center text-green-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity"
          whileHover={{ x: 5 }}
        >
          View Details
          <ChevronRight className="h-4 w-4 ml-1" />
        </motion.div>
      </motion.div>
    );
  };

  const ActivityItem: React.FC<ActivityItemProps> = ({ type, title, description, time, priority }) => {
    const typeIcons = {
      consultation: <Users className="h-4 w-4" />,
      'diet-plan': <Leaf className="h-4 w-4" />,
      analysis: <Brain className="h-4 w-4" />,
      alert: <Bell className="h-4 w-4" />
    };
    
    const typeColors = {
      consultation: 'bg-blue-100 text-blue-600',
      'diet-plan': 'bg-green-100 text-green-600',
      analysis: 'bg-purple-100 text-purple-600',
      alert: 'bg-red-100 text-red-600'
    };
    
    const priorityColors = {
      high: 'border-l-red-500',
      medium: 'border-l-yellow-500',
      low: 'border-l-green-500'
    };
    
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ x: 5 }}
        className={`flex items-start p-4 border-l-4 ${priorityColors[priority]} bg-white rounded-r-lg hover:shadow-md transition-all duration-300 cursor-pointer group`}
      >
        <motion.div
          className={`p-2 rounded-lg ${typeColors[type]} mr-3 mt-1`}
          whileHover={{ scale: 1.1, rotate: 360 }}
          transition={{ duration: 0.3 }}
        >
          {typeIcons[type]}
        </motion.div>
        
        <div className="flex-1">
          <h4 className="font-medium text-gray-900 group-hover:text-green-600 transition-colors">{title}</h4>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
          <p className="text-xs text-gray-500 mt-2">{time}</p>
        </div>
        
        <motion.div
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          whileHover={{ scale: 1.2 }}
        >
          <MoreVertical className="h-4 w-4 text-gray-400" />
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8"
        >
          <div>
            <motion.h1
              className="text-3xl font-bold text-gray-900 mb-2"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Welcome back, Dr. Sharma! 👋
            </motion.h1>
            <p className="text-gray-600">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 lg:mt-0">
            <motion.div
              className="relative"
              whileHover={{ scale: 1.05 }}
            >
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search patients, plans..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
              />
            </motion.div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="h-5 w-5 text-gray-600" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Bell className="h-5 w-5 text-gray-600" />
              <motion.div
                className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.button>
          </div>
        </motion.div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <MetricCard key={index} {...metric} />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Patients */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <Users className="h-6 w-6 mr-2 text-green-600" />
                  Recent Patients
                </h2>
                
                <div className="flex items-center space-x-2">
                  <select
                    value={selectedTimeRange}
                    onChange={(e) => setSelectedTimeRange(e.target.value)}
                    className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-green-500"
                  >
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                  </select>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentPatients.map((patient, index) => (
                  <motion.div
                    key={patient.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <PatientCard {...patient} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Activity Feed */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Activity className="h-6 w-6 mr-2 text-green-600" />
                Recent Activity
              </h2>
              
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                  >
                    <ActivityItem {...activity} />
                  </motion.div>
                ))}
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-6 py-2 text-green-600 font-medium hover:bg-green-50 rounded-lg transition-colors"
              >
                View All Activities
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-8 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white"
        >
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Zap className="h-6 w-6 mr-2" />
            Quick Actions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center p-4 bg-white bg-opacity-20 rounded-xl hover:bg-opacity-30 transition-all"
            >
              <Plus className="h-6 w-6 mr-3" />
              <div className="text-left">
                <div className="font-semibold">New Patient</div>
                <div className="text-sm opacity-90">Add a new patient profile</div>
              </div>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center p-4 bg-white bg-opacity-20 rounded-xl hover:bg-opacity-30 transition-all"
            >
              <Brain className="h-6 w-6 mr-3" />
              <div className="text-left">
                <div className="font-semibold">AI Analysis</div>
                <div className="text-sm opacity-90">Generate insights</div>
              </div>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center p-4 bg-white bg-opacity-20 rounded-xl hover:bg-opacity-30 transition-all"
            >
              <Calendar className="h-6 w-6 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Schedule</div>
                <div className="text-sm opacity-90">Manage appointments</div>
              </div>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Notifications Panel */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
              <button
                onClick={() => setShowNotifications(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <div className="font-medium text-sm text-gray-900">{activity.title}</div>
                  <div className="text-xs text-gray-600 mt-1">{activity.description}</div>
                  <div className="text-xs text-gray-500 mt-2">{activity.time}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EnhancedDashboard;
import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import {
  Snackbar,
  Alert,
  AlertTitle,
  IconButton,
  Box,
  Typography,
  Chip
} from '@mui/material';
import Slide from '@mui/material/Slide';
import type { ComponentProps } from 'react';
import {
  Close as CloseIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Notifications as NotificationIcon
} from '@mui/icons-material';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title?: string;
  message: string;
  duration?: number;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  metadata?: {
    patientId?: string;
    dietPlanId?: string;
    consultationId?: string;
    timestamp?: string;
  };
}

export interface SystemNotification {
  id: string;
  type: 'patient_update' | 'diet_plan_created' | 'consultation_scheduled' | 'ai_analysis_complete' | 'system_alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
  metadata?: {
    patientId?: string;
    patientName?: string;
    dietPlanId?: string;
    consultationId?: string;
    analysisId?: string;
  };
}

interface NotificationContextType {
  // Toast notifications
  showNotification: (notification: Omit<Notification, 'id'>) => void;
  showSuccess: (message: string, title?: string) => void;
  showError: (message: string, title?: string) => void;
  showWarning: (message: string, title?: string) => void;
  showInfo: (message: string, title?: string) => void;
  hideNotification: (id: string) => void;
  
  // System notifications (bell icon)
  systemNotifications: SystemNotification[];
  unreadCount: number;
  addSystemNotification: (notification: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
  
  // Real-time updates
  isConnected: boolean;
  connectionStatus: 'connected' | 'disconnected' | 'reconnecting';
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

function SlideTransition(props: ComponentProps<typeof Slide>) {
  return <Slide {...props} direction="up" />;
}

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [systemNotifications, setSystemNotifications] = useState<SystemNotification[]>([]);
  const [isConnected, setIsConnected] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected');

  // Initialize with some mock system notifications
  React.useEffect(() => {
    const mockNotifications: SystemNotification[] = [
      {
        id: '1',
        type: 'patient_update',
        title: 'Patient Profile Updated',
        message: 'Priya Sharma\'s Ayurvedic profile has been updated with new assessment results.',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
        read: false,
        priority: 'medium',
        metadata: {
          patientId: '1',
          patientName: 'Priya Sharma'
        }
      },
      {
        id: '2',
        type: 'ai_analysis_complete',
        title: 'AI Diet Analysis Complete',
        message: 'Personalized diet plan generated for Arjun Reddy based on Vata constitution.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        read: false,
        priority: 'high',
        metadata: {
          patientId: '2',
          patientName: 'Arjun Reddy',
          dietPlanId: 'd2'
        }
      },
      {
        id: '3',
        type: 'consultation_scheduled',
        title: 'New Consultation Scheduled',
        message: 'Follow-up consultation scheduled for Kavya Nair on February 20, 2024.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
        read: true,
        priority: 'medium',
        metadata: {
          patientId: '3',
          patientName: 'Kavya Nair',
          consultationId: 'c4'
        }
      },
      {
        id: '4',
        type: 'system_alert',
        title: 'System Maintenance',
        message: 'Scheduled maintenance will occur tonight from 2:00 AM to 4:00 AM IST.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6 hours ago
        read: true,
        priority: 'low'
      },
      {
        id: '5',
        type: 'diet_plan_created',
        title: 'Diet Plan Created',
        message: 'New Kapha-reducing diet plan created and assigned to patient.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
        read: true,
        priority: 'medium',
        metadata: {
          patientId: '3',
          patientName: 'Kavya Nair',
          dietPlanId: 'd3'
        }
      }
    ];
    
    setSystemNotifications(mockNotifications);
  }, []);

  const generateId = (): string => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  };

  const showNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const id = generateId();
    const newNotification: Notification = {
      id,
      duration: 6000,
      ...notification
    };

    setNotifications(prev => [...prev, newNotification]);

    // Auto-hide notification after duration (unless persistent)
    if (!newNotification.persistent && newNotification.duration) {
      setTimeout(() => {
        hideNotification(id);
      }, newNotification.duration);
    }
  }, []);

  const showSuccess = useCallback((message: string, title?: string) => {
    showNotification({
      type: 'success',
      title,
      message
    });
  }, [showNotification]);

  const showError = useCallback((message: string, title?: string) => {
    showNotification({
      type: 'error',
      title,
      message,
      persistent: true // Errors should be persistent
    });
  }, [showNotification]);

  const showWarning = useCallback((message: string, title?: string) => {
    showNotification({
      type: 'warning',
      title,
      message,
      duration: 8000 // Warnings stay longer
    });
  }, [showNotification]);

  const showInfo = useCallback((message: string, title?: string) => {
    showNotification({
      type: 'info',
      title,
      message
    });
  }, [showNotification]);

  const hideNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const addSystemNotification = useCallback((notification: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: SystemNotification = {
      ...notification,
      id: generateId(),
      timestamp: new Date().toISOString(),
      read: false
    };

    setSystemNotifications(prev => [newNotification, ...prev]);

    // Show toast for high priority notifications
    if (notification.priority === 'high') {
      showNotification({
        type: 'info',
        title: notification.title,
        message: notification.message,
        duration: 8000
      });
    }
  }, [showNotification]);

  const markAsRead = useCallback((id: string) => {
    setSystemNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true }
          : notification
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setSystemNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setSystemNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setSystemNotifications([]);
  }, []);

  const unreadCount = systemNotifications.filter(n => !n.read).length;

  // Simulate connection status changes
  React.useEffect(() => {
    const interval = setInterval(() => {
      // Randomly simulate connection issues (very rarely)
      if (Math.random() < 0.001) {
        setConnectionStatus('reconnecting');
        setIsConnected(false);
        
        setTimeout(() => {
          setConnectionStatus('connected');
          setIsConnected(true);
          showSuccess('Connection restored', 'System Status');
        }, 3000);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [showSuccess]);

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return <SuccessIcon />;
      case 'error':
        return <ErrorIcon />;
      case 'warning':
        return <WarningIcon />;
      case 'info':
        return <InfoIcon />;
      default:
        return <InfoIcon />;
    }
  };

  const contextValue: NotificationContextType = {
    showNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hideNotification,
    systemNotifications,
    unreadCount,
    addSystemNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    isConnected,
    connectionStatus
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      
      {/* Toast Notifications */}
      {notifications.map((notification) => (
        <Snackbar
          key={notification.id}
          open={true}
          TransitionComponent={SlideTransition}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          sx={{
            '& .MuiSnackbar-root': {
              position: 'fixed',
              zIndex: 9999
            }
          }}
        >
          <Alert
            severity={notification.type}
            icon={getNotificationIcon(notification.type)}
            action={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {notification.action && (
                  <Chip
                    label={notification.action.label}
                    size="small"
                    onClick={notification.action.onClick}
                    sx={{
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      color: 'inherit',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.3)'
                      }
                    }}
                  />
                )}
                <IconButton
                  size="small"
                  onClick={() => hideNotification(notification.id)}
                  sx={{ color: 'inherit' }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            }
            sx={{
              minWidth: 400,
              maxWidth: 600,
              borderRadius: 3,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
              '& .MuiAlert-message': {
                width: '100%'
              }
            }}
          >
            {notification.title && (
              <AlertTitle sx={{ fontWeight: 600, mb: 0.5 }}>
                {notification.title}
              </AlertTitle>
            )}
            <Typography variant="body2">
              {notification.message}
            </Typography>
            {notification.metadata && (
              <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {notification.metadata.patientId && (
                  <Chip
                    label={`Patient: ${notification.metadata.patientId}`}
                    size="small"
                    variant="outlined"
                    sx={{
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                      color: 'inherit',
                      fontSize: '0.75rem'
                    }}
                  />
                )}
                {notification.metadata.timestamp && (
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {new Date(notification.metadata.timestamp).toLocaleTimeString()}
                  </Typography>
                )}
              </Box>
            )}
          </Alert>
        </Snackbar>
      ))}
      
      {/* Connection Status Indicator */}
      {connectionStatus !== 'connected' && (
        <Snackbar
          open={true}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert
            severity={connectionStatus === 'reconnecting' ? 'warning' : 'error'}
            sx={{
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
            }}
          >
            {connectionStatus === 'reconnecting' 
              ? 'Reconnecting to server...' 
              : 'Connection lost. Please check your internet connection.'
            }
          </Alert>
        </Snackbar>
      )}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;
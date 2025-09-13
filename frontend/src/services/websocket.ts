import { io, Socket } from 'socket.io-client';

// WebSocket event interfaces
export interface HealthData {
  heartRate?: number;
  bloodPressure?: {
    systolic: number;
    diastolic: number;
  };
  bloodSugar?: number;
  weight?: number;
  temperature?: number;
  timestamp: Date;
}

export interface NotificationData {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: Date;
  read?: boolean;
}

export interface MealData {
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foods: Array<{
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>;
  totalCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  timestamp: Date;
}

export interface EmergencyAlert {
  userId: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  vitals?: HealthData;
  timestamp: Date;
}

export interface ChatMessage {
  senderId: string;
  recipientId: string;
  message: string;
  type: 'text' | 'image' | 'file';
  timestamp: Date;
}

export interface WebSocketEvents {
  // Health monitoring events
  'health_data_update': (data: HealthData) => void;
  'health_data_updated': (data: { data: HealthData; timestamp: Date }) => void;
  'health_monitoring_started': (data: { metrics: string[]; latestData: any; timestamp: Date }) => void;
  'health_monitoring_stopped': (data: { timestamp: Date }) => void;
  'health_alert': (data: { userId: string; alerts: any[]; timestamp: Date }) => void;
  
  // Nutrition events
  'meal_logged': (data: MealData) => void;
  'nutrition_updated': (data: any) => void;
  'nutrition_progress_updated': (data: { dailyProgress: any; timestamp: Date }) => void;
  
  // Notification events
  'notification': (data: NotificationData) => void;
  'emergency_alert': (data: EmergencyAlert) => void;
  'emergency_alert_sent': (data: EmergencyAlert) => void;
  
  // Communication events
  'message_received': (data: ChatMessage) => void;
  'message_sent': (data: ChatMessage) => void;
  'user_typing': (data: { userId: string; isTyping: boolean }) => void;
  
  // Presence events
  'user_presence_updated': (data: { userId: string; status: string; lastActivity: Date }) => void;
  
  // Connection events
  'connected': (data: { userId: string; timestamp: Date; message: string }) => void;
  'error': (data: { message: string }) => void;
}

class WebSocketService {
  private socket: Socket | null = null;
  private eventListeners: Map<string, Function[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnected = false;
  private userId: string | null = null;
  private authToken: string | null = null;
  private healthMonitoringActive = false;
  private presenceUpdateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.setupEventListeners();
  }

  // Connection management
  connect(token: string, userId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.authToken = token;
        this.userId = userId;

        const serverUrl = process.env.REACT_APP_WEBSOCKET_URL || 'http://localhost:5000';
        
        this.socket = io(serverUrl, {
          auth: {
            token: token
          },
          transports: ['websocket', 'polling'],
          timeout: 10000,
          forceNew: true,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay
        });

        this.setupSocketEventHandlers();
        
        this.socket.on('connect', () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.startPresenceUpdates();
          console.log('WebSocket connected successfully');
          resolve();
        });

        this.socket.on('connect_error', (error) => {
          console.error('WebSocket connection error:', error);
          this.handleReconnection();
          reject(error);
        });

      } catch (error) {
        console.error('Failed to initialize WebSocket connection:', error);
        reject(error);
      }
    });
  }

  private setupEventListeners() {
    // This will be called to set up base event listeners
  }

  private setupSocketEventHandlers() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      this.isConnected = false;
      this.stopPresenceUpdates();
      
      if (reason === 'io server disconnect') {
        this.handleReconnection();
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log(`WebSocket reconnected after ${attemptNumber} attempts`);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.startPresenceUpdates();
    });

    this.socket.on('reconnect_failed', () => {
      console.error('WebSocket reconnection failed');
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.stopHealthMonitoring();
      this.stopPresenceUpdates();
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.userId = null;
      this.authToken = null;
      console.log('WebSocket disconnected');
    }
  }

  // Event subscription methods
  on<K extends keyof WebSocketEvents>(event: K, callback: WebSocketEvents[K]): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    
    this.eventListeners.get(event)!.push(callback);
    this.socket?.on(event, callback as any);
  }

  off<K extends keyof WebSocketEvents>(event: K, callback?: WebSocketEvents[K]): void {
    if (callback) {
      const listeners = this.eventListeners.get(event) || [];
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
      this.socket?.off(event, callback as any);
    } else {
      this.eventListeners.delete(event);
      this.socket?.off(event);
    }
  }

  // Emit methods
  emit(event: string, data?: any): void {
    if (this.isConnected && this.socket) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket not connected. Cannot emit event:', event);
    }
  }

  // Health data methods
  startHealthMonitoring(metrics: string[] = ['heartRate', 'bloodPressure', 'bloodSugar', 'weight']): void {
    if (this.socket && this.isConnected) {
      this.healthMonitoringActive = true;
      this.socket.emit('start_health_monitoring', { metrics });
    }
  }

  stopHealthMonitoring(): void {
    if (this.socket && this.isConnected) {
      this.healthMonitoringActive = false;
      this.socket.emit('stop_health_monitoring');
    }
  }

  updateHealthData(data: HealthData): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('health_data_update', {
        ...data,
        timestamp: new Date()
      });
    }
  }

  sendEmergencyAlert(alert: Omit<EmergencyAlert, 'userId' | 'timestamp'>): void {
    if (this.socket && this.isConnected && this.userId) {
      this.socket.emit('emergency_alert', {
        ...alert,
        userId: this.userId,
        timestamp: new Date()
      });
    }
  }

  // Notification methods
  sendNotification(notification: Omit<NotificationData, 'timestamp'>): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_notification', {
        ...notification,
        timestamp: new Date()
      });
    }
  }

  // Nutrition methods
  logMeal(mealData: MealData): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('meal_logged', {
        ...mealData,
        timestamp: new Date()
      });
    }
  }

  updateNutrition(data: any): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('nutrition_update', {
        ...data,
        timestamp: new Date()
      });
    }
  }

  // Communication methods
  sendMessage(recipientId: string, message: string, type: 'text' | 'image' | 'file' = 'text'): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_message', {
        recipientId,
        message,
        type,
        timestamp: new Date()
      });
    }
  }

  startTyping(recipientId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_start', { recipientId });
    }
  }

  stopTyping(recipientId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_stop', { recipientId });
    }
  }

  // User presence methods
  updatePresence(status: 'online' | 'away' | 'busy' | 'offline'): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('update_presence', { status });
    }
  }

  private startPresenceUpdates(): void {
    this.presenceUpdateInterval = setInterval(() => {
      this.updatePresence('online');
    }, 30000); // Update every 30 seconds
  }

  private stopPresenceUpdates(): void {
    if (this.presenceUpdateInterval) {
      clearInterval(this.presenceUpdateInterval);
      this.presenceUpdateInterval = null;
    }
  }

  // Utility methods
  private handleReconnection(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        if (this.authToken && this.userId) {
          this.connect(this.authToken, this.userId).catch(console.error);
        }
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('max_reconnect_attempts_reached', {});
    }
  }

  // Connection status
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  getConnectionStatus(): {
    connected: boolean;
    userId: string | null;
    reconnectAttempts: number;
    healthMonitoringActive: boolean;
  } {
    return {
      connected: this.isConnected,
      userId: this.userId,
      reconnectAttempts: this.reconnectAttempts,
      healthMonitoringActive: this.healthMonitoringActive
    };
  }
}

// Create singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;
export type { HealthData, NotificationData, MealData, WebSocketEvents, EmergencyAlert, ChatMessage };
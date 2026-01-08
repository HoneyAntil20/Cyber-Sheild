import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const API_BASE_URL = '/api';
const SOCKET_URL = window.location.origin;

interface Device {
  id: string;
  name: string;
  type: string;
  status: string;
  containerId: string;
  ip: string;
  lastSeen: string;
  threats: number;
}

interface Alert {
  id: string;
  time: string;
  device: string;
  deviceId: string;
  threatType: string;
  severity: string;
  status: string;
  sourceIp: string;
  country: string;
  protocol: string;
  port: string | number;
  description: string;
}

interface DashboardStats {
  totalAlerts: number;
  devicesAtRisk: number;
  isolatedDevices: number;
  aiThreatLevel: string;
}

interface AnalyticsData {
  attacksByCountry: any[];
  portDistribution: any[];
  protocolUsage: any[];
  timeline: any[];
}

interface AIDetectionData {
  normalBehavior: any[];
  currentBehavior: any[];
}

interface DataContextType {
  devices: Device[];
  alerts: Alert[];
  stats: DashboardStats;
  analytics: AnalyticsData | null;
  aiData: AIDetectionData | null;
  loading: boolean;
  isLockdown: boolean;
  error: string | null;
  addAlert: (alert: Omit<Alert, 'id' | 'time'>) => Promise<void>;
  updateDeviceStatus: (deviceId: string, status: string) => Promise<void>;
  updateAlertStatus: (alertId: string, status: string) => Promise<void>;
  deleteDevice: (deviceId: string) => Promise<void>;
  addDevice: (device: Omit<Device, 'id' | 'lastSeen' | 'threats'>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalAlerts: 0,
    devicesAtRisk: 0,
    isolatedDevices: 0,
    aiThreatLevel: 'LOW'
  });
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [aiData, setAIData] = useState<AIDetectionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLockdown, setIsLockdown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const getHeaders = () => {
    const token = localStorage.getItem('v_iot_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const headers = getHeaders();
      const [devicesRes, alertsRes, statsRes, analyticsRes, aiRes] = await Promise.all([
        fetch(`${API_BASE_URL}/devices`, { headers }),
        fetch(`${API_BASE_URL}/alerts`, { headers }),
        fetch(`${API_BASE_URL}/stats/dashboard`, { headers }),
        fetch(`${API_BASE_URL}/stats/network`, { headers }),
        fetch(`${API_BASE_URL}/stats/ai-detection`, { headers })
      ]);

      if (!devicesRes.ok || !alertsRes.ok || !statsRes.ok || !analyticsRes.ok || !aiRes.ok) {
        throw new Error('Failed to fetch data from server');
      }

      const [devicesData, alertsData, statsData, analyticsData, aiData] = await Promise.all([
        devicesRes.json(),
        alertsRes.json(),
        statsRes.json(),
        analyticsRes.json(),
        aiRes.json()
      ]);

      setDevices(devicesData);
      setAlerts(alertsData);
      setStats(statsData);
      setAnalytics(analyticsData);
      setAIData(aiData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // Setup Socket.io
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      console.log('Connected to V-IOT SHIELD Real-time Gateway');
    });

    socketRef.current.on('new_alert', (alert: Alert) => {
      setAlerts(prev => [alert, ...prev]);
      // Also update device threat count locally
      setDevices(prev => prev.map(d => d.id === alert.deviceId ? { ...d, threats: d.threats + 1 } : d));
    });

    socketRef.current.on('alert_updated', (updatedAlert: Alert) => {
      setAlerts(prev => prev.map(a => a.id === updatedAlert.id ? updatedAlert : a));
    });

    socketRef.current.on('device_added', (device: Device) => {
      setDevices(prev => [...prev, device]);
    });

    socketRef.current.on('device_updated', (updatedDevice: Device) => {
      setDevices(prev => prev.map(d => d.id === updatedDevice.id ? updatedDevice : d));
    });

    socketRef.current.on('device_deleted', (deviceId: string) => {
      setDevices(prev => prev.filter(d => d.id !== deviceId));
      setAlerts(prev => prev.filter(a => a.deviceId !== deviceId));
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [fetchData]);

  useEffect(() => {
    const atRisk = devices.filter(d => d.status === 'at-risk').length;
    const isolated = devices.filter(d => d.status === 'isolated').length;
    const hasCriticalThreat = alerts.some(a => a.severity === 'high' && a.status !== 'resolved');
    
    setIsLockdown(hasCriticalThreat);

    setStats(prev => ({
      ...prev,
      totalAlerts: alerts.length,
      devicesAtRisk: atRisk,
      isolatedDevices: isolated,
    }));
  }, [devices, alerts]);

  const addAlert = async (newAlert: Omit<Alert, 'id' | 'time'>) => {
    try {
      const res = await fetch(`${API_BASE_URL}/alerts`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newAlert)
      });
      if (!res.ok) throw new Error('Failed to add alert');
      // No need to set state manually, socket.io will handle it
    } catch (err) {
      console.error('Failed to add alert:', err);
    }
  };

  const updateDeviceStatus = async (deviceId: string, status: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/devices/${deviceId}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update device status');
    } catch (err) {
      console.error('Failed to update device status:', err);
    }
  };

  const updateAlertStatus = async (alertId: string, status: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/alerts/${alertId}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update alert status');
    } catch (err) {
      console.error('Failed to update alert status:', err);
    }
  };

  const deleteDevice = async (deviceId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/devices/${deviceId}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (!res.ok) throw new Error('Failed to delete device');
    } catch (err) {
      console.error('Failed to delete device:', err);
    }
  };

  const addDevice = async (newDevice: Omit<Device, 'id' | 'lastSeen' | 'threats'>) => {
    try {
      const res = await fetch(`${API_BASE_URL}/devices`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newDevice)
      });
      if (!res.ok) throw new Error('Failed to add device');
    } catch (err) {
      console.error('Failed to add device:', err);
    }
  };

  return (
    <DataContext.Provider value={{ 
      devices, 
      alerts, 
      stats, 
      analytics,
      aiData,
      loading, 
      isLockdown,
      error, 
      addAlert, 
      updateDeviceStatus, 
      updateAlertStatus, 
      deleteDevice, 
      addDevice,
      refreshData: fetchData
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

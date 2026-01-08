import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { MainLayout } from './layout/MainLayout';
import { Background } from './components/Background';
import { Login } from './pages/Login';
import Dashboard  from './pages/Dashboard';
import { Devices } from './pages/Devices';
import { DeviceDetail } from './pages/DeviceDetail';
import { AIDetection } from './pages/AIDetection';
import { Alerts } from './pages/Alerts';
import { AlertDetail } from './pages/AlertDetail';
import { NetworkAnalytics } from './pages/NetworkAnalytics';
import { Chatbot } from './pages/Chatbot';
import { DataProvider } from './context/DataContext';

type Page = 'login' | 'dashboard' | 'devices' | 'device-detail' | 'ai-detection' | 'alerts' | 'alert-detail' | 'network' | 'settings' | 'chatbot';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const saved = localStorage.getItem('currentPage');
    const token = localStorage.getItem('v_iot_token');
    if (!token) return 'login';
    return (saved as Page) || 'dashboard';
  });
  
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(() => {
    return localStorage.getItem('selectedDeviceId');
  });
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(() => {
    return localStorage.getItem('selectedAlertId');
  });

  useEffect(() => {
    if (currentPage !== 'login') {
      localStorage.setItem('currentPage', currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (selectedDeviceId) {
      localStorage.setItem('selectedDeviceId', selectedDeviceId);
    } else {
      localStorage.removeItem('selectedDeviceId');
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    if (selectedAlertId) {
      localStorage.setItem('selectedAlertId', selectedAlertId);
    } else {
      localStorage.removeItem('selectedAlertId');
    }
  }, [selectedAlertId]);

  const handleLogin = () => {
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('v_iot_token');
    localStorage.removeItem('v_iot_user');
    localStorage.removeItem('currentPage');
    localStorage.removeItem('selectedDeviceId');
    localStorage.removeItem('selectedAlertId');
    setCurrentPage('login');
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
    setSelectedDeviceId(null);
    setSelectedAlertId(null);
  };

  const handleDeviceClick = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    setCurrentPage('device-detail');
  };

  const handleAlertClick = (alertId: string) => {
    setSelectedAlertId(alertId);
    setCurrentPage('alert-detail');
  };

  const handleBackToDevices = () => {
    setCurrentPage('devices');
    setSelectedDeviceId(null);
  };

  const handleBackToAlerts = () => {
    setCurrentPage('alerts');
    setSelectedAlertId(null);
  };

  return (
    <DataProvider>
      <div className="relative min-h-screen">
        <Background />
        {currentPage === 'login' ? (
          <Login onLogin={handleLogin} />
        ) : (
          <MainLayout currentPage={currentPage} onNavigate={handleNavigate} onLogout={handleLogout}>
            {currentPage === 'dashboard' && <Dashboard />}
            {currentPage === 'devices' && <Devices onDeviceClick={handleDeviceClick} />}
            {currentPage === 'device-detail' && selectedDeviceId && (
              <DeviceDetail deviceId={selectedDeviceId} onBack={handleBackToDevices} />
            )}
            {currentPage === 'ai-detection' && <AIDetection />}
            {currentPage === 'alerts' && <Alerts onAlertClick={handleAlertClick} />}
            {currentPage === 'alert-detail' && selectedAlertId && (
              <AlertDetail alertId={selectedAlertId} onBack={handleBackToAlerts} />
            )}
            {currentPage === 'network' && <NetworkAnalytics />}
            {currentPage === 'chatbot' && <Chatbot />}
            {currentPage === 'settings' && (
              <div className="flex-1 overflow-auto bg-transparent">
                <div className="bg-bg-panel/50 backdrop-blur-md border-b border-border px-8 py-6">
                  <h1 className="text-text-main text-2xl font-bold cyber-text">System Settings</h1>
                  <p className="text-text-sub text-sm">Configure security protocols and monitoring preferences</p>
                </div>
                <div className="p-8 max-w-4xl mx-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Security Protocols */}
                    <div className="bg-bg-card/30 backdrop-blur-md border border-border rounded-xl p-6">
                      <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                        <Settings className="w-4 h-4 text-primary" />
                        Security Protocols
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div>
                            <p className="text-sm text-white font-medium">AI Auto-Isolation</p>
                            <p className="text-xs text-text-sub">Automatically isolate high-risk devices</p>
                          </div>
                          <div className="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-3 h-3 bg-primary rounded-full"></div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div>
                            <p className="text-sm text-white font-medium">Deep Packet Inspection</p>
                            <p className="text-xs text-text-sub">Real-time analysis of encrypted traffic</p>
                          </div>
                          <div className="w-10 h-5 bg-white/10 rounded-full relative cursor-pointer">
                            <div className="absolute left-1 top-1 w-3 h-3 bg-white/40 rounded-full"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Notification Settings */}
                    <div className="bg-bg-card/30 backdrop-blur-md border border-border rounded-xl p-6">
                      <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                        <Settings className="w-4 h-4 text-primary" />
                        Alert Notifications
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div>
                            <p className="text-sm text-white font-medium">Email Alerts</p>
                            <p className="text-xs text-text-sub">Send critical updates to admin email</p>
                          </div>
                          <div className="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-3 h-3 bg-primary rounded-full"></div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div>
                            <p className="text-sm text-white font-medium">System Sounds</p>
                            <p className="text-xs text-text-sub">Audio feedback for threat detection</p>
                          </div>
                          <div className="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-3 h-3 bg-primary rounded-full"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* System Information */}
                    <div className="bg-bg-card/30 backdrop-blur-md border border-border rounded-xl p-6 md:col-span-2">
                      <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                        <Settings className="w-4 h-4 text-primary" />
                        System Information
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-3 bg-white/5 rounded-lg text-center">
                          <p className="text-[10px] text-text-sub uppercase">Version</p>
                          <p className="text-sm text-white font-bold">2.4.0-Stable</p>
                        </div>
                        <div className="p-3 bg-white/5 rounded-lg text-center">
                          <p className="text-[10px] text-text-sub uppercase">Kernel</p>
                          <p className="text-sm text-white font-bold">SHIELD-X9</p>
                        </div>
                        <div className="p-3 bg-white/5 rounded-lg text-center">
                          <p className="text-[10px] text-text-sub uppercase">Database</p>
                          <p className="text-sm text-success font-bold">Connected</p>
                        </div>
                        <div className="p-3 bg-white/5 rounded-lg text-center">
                          <p className="text-[10px] text-text-sub uppercase">Last Update</p>
                          <p className="text-sm text-white font-bold">24h ago</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </MainLayout>
        )}
      </div>
    </DataProvider>
  );
}

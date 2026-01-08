import { ArrowLeft, Camera, Lock, Lightbulb, Thermometer, Volume2, Shield, Activity, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { useData } from '../context/DataContext';
import { CyberTerminal } from '../components/CyberTerminal';

interface DeviceDetailProps {
  deviceId: string;
  onBack: () => void;
}

export function DeviceDetail({ deviceId, onBack }: DeviceDetailProps) {
  const { devices, updateDeviceStatus } = useData();
  const device = devices.find((d) => d.id === deviceId);

  if (!device) {
    return (
      <div className="flex-1 overflow-auto bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Device not found</p>
      </div>
    );
  }

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'camera': return Camera;
      case 'lock': return Lock;
      case 'bulb': return Lightbulb;
      case 'thermostat': return Thermometer;
      case 'speaker': return Volume2;
      default: return Shield;
    }
  };

  const DeviceIcon = getDeviceIcon(device.type);

  const activityData = [
    { time: '00:00', requests: 45 },
    { time: '04:00', requests: 32 },
    { time: '08:00', requests: 78 },
    { time: '12:00', requests: 92 },
    { time: '16:00', requests: 85 },
    { time: '20:00', requests: 67 },
    { time: '24:00', requests: 54 },
  ];

  return (
    <div className="flex-1 overflow-auto bg-transparent p-6 lg:p-8">
      {/* Top Bar */}
      <header className="flex items-center gap-6 mb-8">
        <button
          onClick={onBack}
          className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-all border border-white/10"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">{device.name}</h1>
          <p className="text-muted-foreground text-sm font-medium">Device Details & Activity Monitoring</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Device Info */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardContent className="pt-8">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-4">
                <div className="w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 transition-transform group-hover:scale-110">
                  <DeviceIcon className="w-10 h-10 text-primary" />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-white text-2xl font-bold mb-6">{device.name}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Container ID</p>
                      <p className="text-primary font-mono font-bold">{device.containerId}</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">IP Address</p>
                      <p className="text-white font-bold">{device.ip}</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Status</p>
                      <p className={device.status === 'safe' ? 'text-success font-bold' : device.status === 'at-risk' ? 'text-warning font-bold' : 'text-danger font-bold'}>
                        {device.status.toUpperCase()}
                      </p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Last Seen</p>
                      <p className="text-white font-bold">{device.lastSeen}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activity Chart */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Device Activity (24h)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(6, 11, 25, 0.95)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(0, 234, 255, 0.3)',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      fontFamily: 'JetBrains Mono',
                      color: '#ffffff',
                      padding: '8px 12px'
                    }}
                    labelStyle={{ color: '#00eaff', fontWeight: 'bold' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="requests"
                    stroke="var(--primary)"
                    strokeWidth={3}
                    dot={{ fill: 'var(--primary)', r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: 'var(--primary)' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Container Info */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Container Virtualization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-white/5 border border-white/5 rounded-xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-muted-foreground text-sm font-medium">Isolation Status</span>
                  <span className={device.status === 'isolated' ? 'text-danger font-bold flex items-center gap-2' : 'text-success font-bold flex items-center gap-2'}>
                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${device.status === 'isolated' ? 'bg-danger' : 'bg-success'}`}></div>
                    {device.status === 'isolated' ? 'Isolated' : 'Active'}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-muted-foreground text-sm font-medium">Container Runtime</span>
                  <span className="text-white font-bold">Docker / Containerd</span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-muted-foreground text-sm font-medium">Network Mode</span>
                  <span className="text-primary font-bold uppercase tracking-wider text-[10px] bg-primary/10 px-3 py-1 rounded-full border border-primary/20">Bridge ({device.status === 'isolated' ? 'Disabled' : 'Isolated'})</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm font-medium">Resource Limit</span>
                  <span className="text-white font-bold">2 CPU / 512MB RAM</span>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-primary/5 p-4 rounded-xl border border-primary/10">
                <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-muted-foreground text-sm leading-relaxed">
                  This device runs in an isolated container environment, preventing lateral movement
                  of threats to other devices on the network. All traffic is inspected by the AI engine.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center border border-white/5">
                    <Activity className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-muted-foreground text-sm font-medium">Uptime</span>
                </div>
                <span className="text-white font-bold">99.8%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center border border-white/5">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                  </div>
                  <span className="text-muted-foreground text-sm font-medium">Threats Blocked</span>
                </div>
                <span className="text-white font-bold">{device.threats}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center border border-white/5">
                    <Shield className="w-4 h-4 text-success" />
                  </div>
                  <span className="text-muted-foreground text-sm font-medium">Security Score</span>
                </div>
                <span className="text-success font-bold">92/100</span>
              </div>
            </CardContent>
          </Card>

          {/* Security Actions */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Security Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {device.status !== 'isolated' ? (
                <button 
                  onClick={() => updateDeviceStatus(device.id, 'isolated')}
                  className="w-full bg-danger/10 hover:bg-danger/20 border border-danger/30 text-danger py-3 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  Isolate Device
                </button>
              ) : (
                <button 
                  onClick={() => updateDeviceStatus(device.id, 'safe')}
                  className="w-full bg-success/10 hover:bg-success/20 border border-success/30 text-success py-3 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  Resume Device
                </button>
              )}
              <button className="w-full bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary py-3 rounded-lg text-xs font-bold uppercase tracking-widest transition-all">
                Run Security Scan
              </button>
            </CardContent>
          </Card>

          {/* Network Info */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Network Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">MAC Address</p>
                <p className="text-white text-sm font-mono font-bold">00:1B:44:11:3A:B7</p>
              </div>
              <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Gateway</p>
                <p className="text-white text-sm font-bold">192.168.1.1</p>
              </div>
              <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Firmware Version</p>
                <p className="text-primary text-sm font-bold">v2.4.1 (Stable)</p>
              </div>
            </CardContent>
          </Card>

          <CyberTerminal title="Node_Telemetry_Sync" />
        </div>
      </div>
    </div>
  );
}

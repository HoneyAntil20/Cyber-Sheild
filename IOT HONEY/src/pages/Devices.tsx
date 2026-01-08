import { useState } from 'react';
import { Camera, Lock, Lightbulb, Thermometer, Volume2, Shield, AlertTriangle, CheckCircle, Search, Filter, Plus, X, Trash2 } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { cn } from '../components/ui/utils';
import { useData } from '../context/DataContext';

interface DevicesProps {
  onDeviceClick: (deviceId: string) => void;
}

export function Devices({ onDeviceClick }: DevicesProps) {
  const { devices, updateDeviceStatus, addDevice, deleteDevice } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'safe' | 'at-risk' | 'isolated'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: '',
    type: 'camera',
    status: 'safe',
    containerId: '',
    ip: '',
  });

  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         device.containerId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || device.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleAddDevice = (e: React.FormEvent) => {
    e.preventDefault();
    addDevice(newDevice);
    setShowAddForm(false);
    setNewDevice({
      name: '',
      type: 'camera',
      status: 'safe',
      containerId: `CNT-${newDevice.type.toUpperCase()}-${Math.floor(Math.random() * 1000)}`,
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
    });
  };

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

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'safe':
        return { label: 'Safe', textColor: 'text-success', bg: 'bg-success/10', border: 'border-success/30', icon: CheckCircle };
      case 'at-risk':
        return { label: 'At Risk', textColor: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30', icon: AlertTriangle };
      case 'isolated':
        return { label: 'Isolated', textColor: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30', icon: Shield };
      default:
        return { label: 'Unknown', textColor: 'text-muted-foreground', bg: 'bg-muted/10', border: 'border-muted/30', icon: Shield };
    }
  };

  const handleIsolate = (deviceId: string) => {
    updateDeviceStatus(deviceId, 'isolated');
  };

  const handleResume = (deviceId: string) => {
    updateDeviceStatus(deviceId, 'safe');
  };

  return (
    <div className="flex-1 overflow-auto bg-transparent p-6 lg:p-8">
      {/* Top Bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 cyber-text">DEVICE_VIRTUALIZATION</h1>
          <p className="text-primary/70 text-xs font-bold tracking-[0.2em] uppercase">Container-Based Node Isolation</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary/80 text-black px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cyber-button glow-primary"
          >
            <Plus className="w-4 h-4" />
            Provision Node
          </button>
        </div>
      </header>

      {/* Add Device Form Overlay */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Card className="w-full max-w-md bg-bg-panel border-primary/30 shadow-[0_0_30px_rgba(0,234,255,0.2)]">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-white text-xl font-bold cyber-text">PROVISION_NEW_NODE</h2>
                <button onClick={() => setShowAddForm(false)} className="text-muted-foreground hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddDevice} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Device Name</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-4 text-white text-sm focus:outline-none focus:border-primary/50"
                    value={newDevice.name}
                    onChange={(e) => setNewDevice({...newDevice, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Device Type</label>
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-4 text-white text-sm focus:outline-none focus:border-primary/50 appearance-none"
                    value={newDevice.type}
                    onChange={(e) => setNewDevice({...newDevice, type: e.target.value, containerId: `CNT-${e.target.value.toUpperCase()}-${Math.floor(Math.random() * 1000)}`})}
                  >
                    <option value="camera" className="bg-bg-panel">Camera</option>
                    <option value="lock" className="bg-bg-panel">Smart Lock</option>
                    <option value="bulb" className="bg-bg-panel">Smart Bulb</option>
                    <option value="thermostat" className="bg-bg-panel">Thermostat</option>
                    <option value="speaker" className="bg-bg-panel">Speaker</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">IP Address (Auto-assigned)</label>
                  <input 
                    readOnly
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-4 text-primary font-mono text-sm"
                    value={newDevice.ip || `192.168.1.${Math.floor(Math.random() * 255)}`}
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/80 text-black py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all mt-4 shadow-[0_0_15px_rgba(0,234,255,0.4)]"
                >
                  DEPLOY_CONTAINER
                </button>
              </form>
            </div>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="SEARCH NODES..." 
            className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white text-xs font-bold tracking-wider focus:outline-none focus:border-primary/50 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'safe', 'at-risk', 'isolated'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status as any)}
              className={cn(
                "px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all",
                filterStatus === status 
                  ? "bg-primary text-black border-primary" 
                  : "bg-white/5 text-muted-foreground border-white/10 hover:border-white/20"
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Total Nodes', value: devices.length, color: 'text-white' },
          { label: 'Safe Link', value: devices.filter((d) => d.status === 'safe').length, color: 'text-success' },
          { label: 'Risk Vector', value: devices.filter((d) => d.status === 'at-risk').length, color: 'text-warning' },
          { label: 'Isolated', value: devices.filter((d) => d.status === 'isolated').length, color: 'text-danger' },
        ].map((stat) => (
          <Card key={stat.label} className="bg-bg-card/40 backdrop-blur-md border-white/5">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground text-[9px] font-bold mb-1 uppercase tracking-[0.2em] opacity-80">{stat.label}</p>
              <p className={cn("text-3xl font-black tracking-tight cyber-text", stat.color)}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredDevices.map((device) => {
          const DeviceIcon = getDeviceIcon(device.type);
          const statusConfig = getStatusConfig(device.status);
          const StatusIcon = statusConfig.icon;

          return (
            <Card
              key={device.id}
              className="glass-panel border-white/5 hover:border-primary/30 transition-all cursor-pointer group overflow-hidden relative shadow-[0_0_20px_rgba(0,234,255,0.02)]"
              onClick={() => onDeviceClick(device.id)}
            >
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  deleteDevice(device.id);
                }}
                className="absolute top-4 right-4 z-20 p-2 bg-white/5 hover:bg-danger/20 text-muted-foreground hover:text-danger rounded-md transition-all opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <CardContent className="pt-6 relative z-10">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div
                    className={cn(
                      "w-14 h-14 bg-black/40 rounded-xl flex items-center justify-center border border-white/10 transition-all duration-300 group-hover:scale-110 group-hover:border-primary/30 shadow-lg",
                      statusConfig.textColor
                    )}
                  >
                    <DeviceIcon className="w-7 h-7 drop-shadow-[0_0_8px_currentColor]" />
                  </div>
                  <div
                    className={cn(
                      "backdrop-blur-sm border rounded-md px-3 py-1 flex items-center gap-2",
                      statusConfig.bg,
                      statusConfig.border
                    )}
                  >
                    <StatusIcon className={cn("w-3 h-3 animate-pulse", statusConfig.textColor)} />
                    <span className={cn("text-[9px] font-black uppercase tracking-widest", statusConfig.textColor)}>
                      {statusConfig.label}
                    </span>
                  </div>
                </div>

                {/* Device Info */}
                <h3 className="text-white text-lg font-black mb-4 tracking-tight group-hover:text-primary transition-colors cyber-text">{device.name}</h3>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center border-b border-white/5 pb-1">
                    <span className="text-muted-foreground text-[9px] uppercase tracking-widest font-bold opacity-60">Container_ID:</span>
                    <span className="text-primary text-[10px] font-bold cyber-text">{device.containerId}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-1">
                    <span className="text-muted-foreground text-[9px] uppercase tracking-widest font-bold opacity-60">Network_IP:</span>
                    <span className="text-white text-[10px] font-bold cyber-text">{device.ip}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-1">
                    <span className="text-muted-foreground text-[9px] uppercase tracking-widest font-bold opacity-60">Status_Link:</span>
                    <span className="text-white text-[10px] font-bold cyber-text">{device.lastSeen}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  {device.status !== 'isolated' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleIsolate(device.id);
                      }}
                      className="flex-1 bg-danger/10 hover:bg-danger/20 border border-danger/30 text-danger py-2 rounded-md text-[9px] font-black uppercase tracking-[0.2em] transition-all"
                    >
                      ISOLATE_NODE
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleResume(device.id);
                      }}
                      className="flex-1 bg-success/10 hover:bg-success/20 border border-success/30 text-success py-2 rounded-md text-[9px] font-black uppercase tracking-[0.2em] transition-all"
                    >
                      RESTORE_LINK
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

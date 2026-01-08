import { ArrowLeft, MapPin, Globe, Network, Download, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { useData } from '../context/DataContext';
import { CyberTerminal } from '../components/CyberTerminal';
import { cn } from '../components/ui/utils';

interface AlertDetailProps {
  alertId: string;
  onBack: () => void;
}

export function AlertDetail({ alertId, onBack }: AlertDetailProps) {
  const { alerts, updateAlertStatus, updateDeviceStatus } = useData();
  const alert = alerts.find((a) => a.id === alertId);

  if (!alert) {
    return (
      <div className="flex-1 overflow-auto bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Alert not found</p>
      </div>
    );
  }

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'low':
        return { label: 'Low', textColor: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/30', dot: 'bg-primary' };
      case 'medium':
        return { label: 'Medium', textColor: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30', dot: 'bg-warning' };
      case 'high':
        return { label: 'High', textColor: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30', dot: 'bg-danger' };
      default:
        return { label: 'Unknown', textColor: 'text-muted-foreground', bg: 'bg-muted/10', border: 'border-muted/30', dot: 'bg-muted' };
    }
  };

  const severityConfig = getSeverityConfig(alert.severity);

  const handleResolve = () => {
    updateAlertStatus(alert.id, 'resolved');
  };

  const handleIsolateDevice = () => {
    updateDeviceStatus(alert.deviceId, 'isolated');
  };

  return (
    <div className="flex-1 overflow-auto bg-transparent p-6 lg:p-8">
      {/* Top Bar */}
      <header className="flex flex-col md:flex-row md:items-center gap-6 mb-8">
        <div className="flex items-center gap-6">
          <button
            onClick={onBack}
            className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-all border border-white/10"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Alert Details</h1>
            <p className="text-muted-foreground text-sm font-mono">{alert.id} • {alert.threatType}</p>
          </div>
        </div>
        <div className="md:ml-auto">
          <div className={`${severityConfig.bg} border ${severityConfig.border} rounded-xl px-6 py-2.5 flex items-center gap-3`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${severityConfig.dot}`}></div>
            <span className={`font-bold uppercase tracking-widest text-xs ${severityConfig.textColor}`}>{severityConfig.label} Severity Alert</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Incident Summary */}
        <div className="lg:col-span-2 space-y-8">
          {/* Incident Overview */}
          <Card className="glass-panel border-white/5">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center cyber-text">Incident Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5 shadow-inner">
                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-3 opacity-60">Description</p>
                <p className="text-white leading-relaxed">{alert.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5 transition-all hover:border-warning/30">
                  <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-3 opacity-60">Threat Type</p>
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-warning" />
                    <p className="text-white font-bold">{alert.threatType}</p>
                  </div>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5 transition-all hover:border-primary/30">
                  <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-3 opacity-60">Affected Device</p>
                  <p className="text-white font-bold">{alert.device}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Detection Time</p>
                  <p className="text-white font-bold">{alert.time}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Current Status</p>
                  <p className={alert.status === 'resolved' ? 'text-success font-bold flex items-center gap-2' : 'text-warning font-bold flex items-center gap-2'}>
                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${alert.status === 'resolved' ? 'bg-success' : 'bg-warning'}`}></div>
                    {alert.status.toUpperCase()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attack Details */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Attack Vector Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-white/5 border border-white/5 rounded-xl p-6 transition-all hover:border-danger/20">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <Globe className="w-5 h-5 text-danger" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Source IP</p>
                    <p className="text-white font-mono font-bold text-lg">{alert.sourceIp}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-6 transition-all hover:border-warning/20">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <MapPin className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Country</p>
                    <p className="text-white font-bold text-lg">{alert.country}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-6 transition-all hover:border-primary/20">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <Network className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Protocol</p>
                    <p className="text-white font-bold text-lg">{alert.protocol}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-6 transition-all hover:border-success/20">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <Network className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Port</p>
                    <p className="text-white font-bold text-lg">{alert.port}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Incident Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-0 pt-4">
              <div className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center border border-white/10 z-10">
                    <AlertTriangle className="w-5 h-5 text-danger" />
                  </div>
                  <div className="w-0.5 h-16 bg-white/5 -my-1"></div>
                </div>
                <div className="flex-1 pb-10">
                  <p className="text-white font-bold text-lg">Threat Detected</p>
                  <p className="text-muted-foreground text-sm font-medium">{alert.time} • Automatic Sensor Triggered</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center border border-white/10 z-10">
                    <Shield className="w-5 h-5 text-warning" />
                  </div>
                  <div className="w-0.5 h-16 bg-white/5 -my-1"></div>
                </div>
                <div className="flex-1 pb-10">
                  <p className="text-white font-bold text-lg">AI Analysis Completed</p>
                  <p className="text-muted-foreground text-sm font-medium">2 seconds after detection • Confidence: 94%</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center border border-white/10 z-10">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold text-lg">Auto-Response Triggered</p>
                  <p className="text-muted-foreground text-sm font-medium">Device isolated successfully from main network</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Actions */}
        <div className="space-y-6">
          {/* Automated Response */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Security Policy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl">
                <span className="text-white font-medium">Auto Isolate</span>
                <div className="w-10 h-5 bg-success/20 border border-success/30 rounded-full flex items-center px-1">
                  <div className="w-3 h-3 bg-success rounded-full ml-auto"></div>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-success/5 p-4 rounded-xl border border-success/10">
                <Shield className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                <p className="text-muted-foreground text-xs leading-relaxed font-medium">
                  Automated protocol is active. This device was isolated within 2.3s of threat detection.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Manual Actions */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Countermeasures</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              <button 
                onClick={handleResolve}
                disabled={alert.status === 'resolved'}
                className={cn(
                  "w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                  alert.status === 'resolved' 
                    ? "bg-white/5 text-muted-foreground border border-white/10 cursor-not-allowed"
                    : "bg-success/10 hover:bg-success/20 border border-success/30 text-success"
                )}
              >
                <CheckCircle className="w-4 h-4" />
                {alert.status === 'resolved' ? 'Incident Resolved' : 'Mark as Resolved'}
              </button>
              <button 
                onClick={handleIsolateDevice}
                className="w-full bg-danger/10 hover:bg-danger/20 border border-danger/30 text-danger py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Isolate Affected Device
              </button>
              <button className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2">
                <Download className="w-4 h-4" />
                Export PCAP Logs
              </button>
            </CardContent>
          </Card>

          {/* Threat Intelligence */}
          <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
            <CardHeader>
              <CardTitle className="text-base font-bold text-center">Threat Intelligence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-2">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="text-muted-foreground text-sm font-medium">Risk Score</span>
                <span className="text-danger font-black text-lg">8.5 / 10</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="text-muted-foreground text-sm font-medium">Known Actor</span>
                <span className="text-warning font-bold">Suspected Botnet</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="text-muted-foreground text-sm font-medium">Attack Vector</span>
                <span className="text-white font-bold">Network / RCE</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm font-medium">Similar Patterns</span>
                <span className="text-primary font-bold">23 Detected</span>
              </div>
            </CardContent>
          </Card>

          <CyberTerminal title="Packet_Stream_Hex" />
        </div>
      </div>
    </div>
  );
}

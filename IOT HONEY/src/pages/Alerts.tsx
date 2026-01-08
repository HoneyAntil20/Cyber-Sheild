import { useState } from 'react';
import { AlertTriangle, Clock, Shield, Search, Filter, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { cn } from '../components/ui/utils';
import { useData } from '../context/DataContext';

interface AlertsProps {
  onAlertClick: (alertId: string) => void;
}

export function Alerts({ onAlertClick }: AlertsProps) {
  const { alerts, updateAlertStatus } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.device.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         alert.threatType.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterSeverity === 'all' || alert.severity === filterSeverity;
    return matchesSearch && matchesFilter;
  });

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'low': return { label: 'Low', textColor: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/30' };
      case 'medium': return { label: 'Medium', textColor: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30' };
      case 'high': return { label: 'High', textColor: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30' };
      default: return { label: 'Unknown', textColor: 'text-muted-foreground', bg: 'bg-muted/10', border: 'border-muted/30' };
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'isolated': return { label: 'Isolated', textColor: 'text-danger', bg: 'bg-danger/10' };
      case 'monitoring': return { label: 'Monitoring', textColor: 'text-warning', bg: 'bg-warning/10' };
      case 'resolved': return { label: 'Resolved', textColor: 'text-success', bg: 'bg-success/10' };
      default: return { label: 'Unknown', textColor: 'text-muted-foreground', bg: 'bg-muted/10' };
    }
  };

  const handleResolve = (alertId: string) => {
    updateAlertStatus(alertId, 'resolved');
  };

  return (
    <div className="flex-1 overflow-auto bg-transparent p-6 lg:p-8">
      {/* Top Bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 cyber-text">ALERTS_&_INCIDENTS</h1>
          <p className="text-primary/70 text-xs font-bold tracking-[0.2em] uppercase">Security Event Monitoring Log</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-danger/10 border border-danger/30 rounded-md px-4 py-1.5 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-danger animate-ping"></div>
            <span className="text-danger text-[10px] font-black uppercase tracking-widest">{alerts.filter((a) => a.severity === 'high').length} CRITICAL_VECTORS</span>
          </div>
        </div>
      </header>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="SEARCH INCIDENTS..." 
            className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white text-xs font-bold tracking-wider focus:outline-none focus:border-primary/50 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'low', 'medium', 'high'].map((severity) => (
            <button
              key={severity}
              onClick={() => setFilterSeverity(severity as any)}
              className={cn(
                "px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all",
                filterSeverity === severity 
                  ? "bg-primary text-black border-primary" 
                  : "bg-white/5 text-muted-foreground border-white/10 hover:border-white/20"
              )}
            >
              {severity}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Total Events', value: alerts.length, color: 'text-white', glow: '' },
          { label: 'High Priority', value: alerts.filter((a) => a.severity === 'high').length, color: 'text-danger', glow: 'glow-danger' },
          { label: 'Medium Risk', value: alerts.filter((a) => a.severity === 'medium').length, color: 'text-warning', glow: '' },
          { label: 'Resolved', value: alerts.filter((a) => a.status === 'resolved').length, color: 'text-success', glow: 'glow-success' },
        ].map((stat) => (
          <Card key={stat.label} className={cn("glass-panel border-white/5 animate-float", stat.glow)}>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground text-[9px] font-bold mb-1 uppercase tracking-[0.2em] opacity-80">{stat.label}</p>
              <p className={cn("text-3xl font-black tracking-tight cyber-text", stat.color)}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerts Table */}
      <Card className="glass-panel border-white/5 overflow-hidden mb-12 shadow-[0_0_30px_rgba(0,0,0,0.3)]">
        <CardHeader className="bg-white/5 border-b border-white/5 py-5">
          <CardTitle className="text-white font-bold">Recent Security Alerts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="px-8 py-4 text-left text-muted-foreground text-xs font-bold uppercase tracking-widest">Time</th>
                  <th className="px-8 py-4 text-left text-muted-foreground text-xs font-bold uppercase tracking-widest">Alert ID</th>
                  <th className="px-8 py-4 text-left text-muted-foreground text-xs font-bold uppercase tracking-widest">Device</th>
                  <th className="px-8 py-4 text-left text-muted-foreground text-xs font-bold uppercase tracking-widest">Threat Type</th>
                  <th className="px-8 py-4 text-left text-muted-foreground text-xs font-bold uppercase tracking-widest">Severity</th>
                  <th className="px-8 py-4 text-left text-muted-foreground text-xs font-bold uppercase tracking-widest">Status</th>
                  <th className="px-8 py-4 text-left text-muted-foreground text-xs font-bold uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredAlerts.map((alert) => {
                  const severityConfig = getSeverityConfig(alert.severity);
                  const statusConfig = getStatusConfig(alert.status);

                  return (
                    <tr
                      key={alert.id}
                      className="hover:bg-white/5 cursor-pointer transition-colors"
                      onClick={() => onAlertClick(alert.id)}
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-white font-medium">{alert.time}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-primary font-mono font-bold">{alert.id}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-white font-medium">{alert.device}</span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="w-4 h-4 text-warning" />
                          <span className="text-white font-medium">{alert.threatType}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div
                          className={`${severityConfig.bg} border ${severityConfig.border} rounded-full px-4 py-1 inline-flex items-center`}
                        >
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${severityConfig.textColor}`}>
                            {severityConfig.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className={`${statusConfig.bg} rounded-full px-4 py-1 inline-flex items-center`}>
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${statusConfig.textColor}`}>
                            {statusConfig.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex gap-2">
                           <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAlertClick(alert.id);
                            }}
                            className="text-primary hover:text-white font-bold transition-all text-xs"
                          >
                            Details
                          </button>
                          {alert.status !== 'resolved' && (
                             <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleResolve(alert.id);
                              }}
                              className="text-success hover:text-white font-bold transition-all text-xs"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <Card className="glass-panel border-white/5 p-2 group hover:border-danger/30 transition-all">
          <CardContent className="pt-6">
            <div className="w-14 h-14 bg-danger/10 rounded-2xl flex items-center justify-center border border-danger/30 mb-6 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(255,0,85,0.1)]">
              <Shield className="w-7 h-7 text-danger" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3 cyber-text">Auto-Isolation</h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Automatically isolate devices when critical threats are detected
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <span className="text-muted-foreground text-sm font-medium">Status:</span>
              <div className="bg-success/10 border border-success/30 rounded-full px-4 py-1">
                <span className="text-success text-xs font-bold uppercase tracking-widest">Enabled</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 p-2 group hover:border-primary/30 transition-all">
          <CardContent className="pt-6">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/30 mb-6 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(0,234,255,0.1)]">
              <AlertTriangle className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3 cyber-text">Real-time Monitoring</h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              24/7 threat detection and anomaly monitoring
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <span className="text-muted-foreground text-sm font-medium">Status:</span>
              <div className="bg-success/10 border border-success/30 rounded-full px-4 py-1">
                <span className="text-success text-xs font-bold uppercase tracking-widest">Active</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 p-2 group hover:border-warning/30 transition-all">
          <CardContent className="pt-6">
            <div className="w-14 h-14 bg-warning/10 rounded-2xl flex items-center justify-center border border-warning/30 mb-6 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(255,230,0,0.1)]">
              <Clock className="w-7 h-7 text-warning" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3 cyber-text">Response Time</h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Average time to detect and respond to threats
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <span className="text-muted-foreground text-sm font-medium">Average:</span>
              <span className="text-primary font-bold cyber-text">2.3 seconds</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

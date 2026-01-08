import React from 'react';
import { useData } from '../context/DataContext';
import { Terminal, ShieldAlert } from 'lucide-react';

export const LiveSecurityFeed: React.FC = () => {
  const { alerts } = useData();
  
  return (
    <div className="glass-panel border-primary/20 rounded-xl overflow-hidden mt-8">
      <div className="bg-primary/10 px-4 py-2 border-b border-primary/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-3 h-3 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Live_System_Logs</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div>
          <span className="text-[8px] font-black text-success uppercase">Streaming</span>
        </div>
      </div>
      <div className="h-32 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg-panel/80 z-10 pointer-events-none"></div>
        <div className="animate-scroll-y p-3 space-y-2">
          {/* Repeat logs to create infinite effect */}
          {[...alerts, ...alerts].map((alert, i) => (
            <div key={`${alert.id}-${i}`} className="flex items-center gap-3 font-mono text-[9px] border-b border-white/5 pb-1 opacity-70 hover:opacity-100 transition-opacity">
              <span className="text-primary/50">[{alert.time.split(' ')[1]}]</span>
              <span className={alert.severity === 'high' ? 'text-danger' : 'text-warning'}>
                {alert.severity.toUpperCase()}
              </span>
              <span className="text-white/80">
                <ShieldAlert className="w-2.5 h-2.5 inline mr-1" />
                {alert.threatType} detected on {alert.device}
              </span>
              <span className="text-primary/30 ml-auto">SOURCE: {alert.sourceIp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

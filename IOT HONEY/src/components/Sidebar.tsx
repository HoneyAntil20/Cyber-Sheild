import {
  LayoutDashboard,
  Cpu,
  Brain,
  AlertTriangle,
  Network,
  Settings,
  Shield,
  ChevronRight,
  MessageSquare,
  LogOut
} from "lucide-react";
import { cn } from "./ui/utils";

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ currentPage, onNavigate, onLogout }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'devices', icon: Cpu, label: 'Devices' },
    { id: 'ai-detection', icon: Brain, label: 'AI Detection' },
    { id: 'alerts', icon: AlertTriangle, label: 'Alerts' },
    { id: 'network', icon: Network, label: 'Network Analytics' },
    { id: 'chatbot', icon: MessageSquare, label: 'AI Chatbot' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="w-[280px] bg-bg-panel/40 backdrop-blur-2xl flex flex-col border-r border-primary/20 shrink-0 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-primary/0 via-primary/50 to-primary/0"></div>
      
      {/* Dynamic Terminal Header */}
      <div className="p-6 border-b border-primary/20 bg-primary/5 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-primary/30 animate-pulse"></div>
        <div className="flex items-center gap-3 relative z-10">
          <div className="relative">
            <div className="absolute -inset-1 bg-primary/30 blur-md rounded-full animate-pulse-glow"></div>
            <div className="w-10 h-10 bg-black/60 rounded-lg flex items-center justify-center border border-primary/40 group-hover:border-primary transition-all">
              <Shield className="w-6 h-6 text-primary drop-shadow-[0_0_8px_rgba(0,234,255,0.6)]" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tight text-white leading-none cyber-text neon-text-glow">V-IOT_SHIELD</span>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div>
              <span className="text-[9px] text-success font-black uppercase tracking-[0.2em]">SECURE_LINK_ACTIVE</span>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 mt-8 space-y-2">
        <div className="px-4 mb-4">
          <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.3em]">Main_Control_Unit</p>
        </div>
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "w-full flex items-center justify-between px-4 py-3.5 rounded-md transition-all duration-300 group relative overflow-hidden border",
                isActive 
                  ? "bg-primary/15 text-primary border-primary/40 shadow-[0_0_20px_rgba(0,234,255,0.1)]" 
                  : "text-muted-foreground/60 hover:bg-white/5 hover:text-white border-transparent"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-primary animate-pulse shadow-[0_0_15px_rgba(0,234,255,1)]"></div>
              )}
              
              <div className="flex items-center gap-4 relative z-10">
                <item.icon className={cn(
                  "w-4 h-4 transition-all duration-300",
                  isActive ? "text-primary scale-110 drop-shadow-[0_0_8px_rgba(0,234,255,0.8)]" : "group-hover:text-primary group-hover:scale-110"
                )} />
                <span className={cn(
                  "text-xs font-black uppercase tracking-[0.15em] transition-colors cyber-text",
                  isActive ? "text-white" : "group-hover:text-white"
                )}>{item.label}</span>
              </div>
              
              {isActive && (
                <ChevronRight className="w-3 h-3 text-primary animate-bounce-x" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto space-y-3">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-danger/10 hover:bg-danger/20 text-danger border border-danger/20 transition-all group"
        >
          <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest">Terminate_Session</span>
        </button>

        <div className="bg-black/40 border border-primary/10 rounded-xl p-4 relative overflow-hidden group hover:border-primary/30 transition-all">
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-lg bg-bg-card flex items-center justify-center border border-primary/20 relative overflow-hidden">
              <div className="absolute inset-0 bg-primary/5"></div>
              <Cpu className="w-5 h-5 text-primary/50 group-hover:text-primary transition-colors" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-primary/50 font-black uppercase tracking-widest mb-1">Authenticated</span>
              <span className="text-xs font-black text-white leading-tight tracking-wider cyber-text">ROOT_ADMIN_01</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

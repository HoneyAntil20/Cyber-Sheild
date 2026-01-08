import { LucideIcon } from 'lucide-react';
import { cn } from './ui/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: 'primary' | 'success' | 'warning' | 'danger';
  trend?: string;
}

export function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
  const colorMap = {
    primary: 'text-primary border-primary/20 bg-primary/5',
    success: 'text-success border-success/20 bg-success/5',
    warning: 'text-warning border-warning/20 bg-warning/5',
    danger: 'text-danger border-danger/20 bg-danger/5',
  };

  const glowMap = {
    primary: 'shadow-[0_0_15px_rgba(0,234,255,0.2)]',
    success: 'shadow-[0_0_15px_rgba(0,255,157,0.2)]',
    warning: 'shadow-[0_0_15px_rgba(255,230,0,0.2)]',
    danger: 'shadow-[0_0_15px_rgba(255,0,85,0.2)]',
  };

  const iconGlowMap = {
    primary: 'drop-shadow-[0_0_8px_rgba(0,234,255,0.6)]',
    success: 'drop-shadow-[0_0_8px_rgba(0,255,157,0.6)]',
    warning: 'drop-shadow-[0_0_8px_rgba(255,230,0,0.6)]',
    danger: 'drop-shadow-[0_0_8px_rgba(255,0,85,0.6)]',
  };

  const trendColorMap = {
    primary: 'text-primary/70',
    success: 'text-success/70',
    warning: 'text-warning/70',
    danger: 'text-danger/70',
  };

  return (
    <div className="bg-bg-card/40 backdrop-blur-md border border-white/5 rounded-xl p-5 flex flex-col items-center text-center group hover:bg-bg-card/60 transition-all relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      
      <div className={cn(
        "w-12 h-12 rounded-lg border flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110",
        colorMap[color],
        glowMap[color]
      )}>
        <Icon className={cn("w-6 h-6", iconGlowMap[color])} />
      </div>
      
      {trend && (
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className={cn(
            "text-[10px] uppercase tracking-[0.15em] font-bold",
            title === "Total Alerts" ? "text-muted-foreground/70" : trendColorMap[color]
          )}>
            {trend}
          </span>
        </div>
      )}
      
      <h3 className="text-muted-foreground text-[10px] font-bold mb-1 uppercase tracking-[0.2em] opacity-80">{title}</h3>
      
      <p className="text-white font-black text-3xl tracking-tight cyber-text">{value}</p>
    </div>
  );
}

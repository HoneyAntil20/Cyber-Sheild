import React, { useState, useEffect } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Brain, Activity, AlertTriangle, CheckCircle, TrendingUp, RefreshCw, Play, ShieldCheck, Terminal } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { cn } from '../components/ui/utils';
import { useData } from '../context/DataContext';

interface Scenario {
  id: number;
  name: string;
  description: string;
}

export function AIDetection() {
  const { alerts, aiData, loading, error, refreshData } = useData();
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<number | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/simulate')
      .then(res => res.json())
      .then(data => setScenarios(data))
      .catch(err => console.error('Failed to fetch scenarios', err));
  }, []);

  const runSimulation = async () => {
    if (selectedScenario === null) return;
    
    setIsSimulating(true);
    setSimulationResult(null);
    try {
      const res = await fetch('/api/simulate/ollama', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('v_iot_token')}`
        },
        body: JSON.stringify({ scenarioId: selectedScenario })
      });
      
      const data = await res.json();
      if (res.ok) {
        setSimulationResult(data.result);
      } else {
        setSimulationResult(`Simulation Error: ${data.error || 'Failed to connect to Ollama'}`);
      }
    } catch (err) {
      setSimulationResult('Failed to reach orchestration server.');
    } finally {
      setIsSimulating(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent">
        <RefreshCw className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !aiData) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red mx-auto mb-4" />
          <p className="text-white mb-4">AI Subsystem Offline</p>
          <button onClick={() => refreshData()} className="px-4 py-2 bg-primary/20 text-primary border border-primary/50 rounded">Retry</button>
        </div>
      </div>
    );
  }

  const highSeverityAlerts = alerts.filter(a => a.severity === 'high').length;
  const anomalyScore = Math.min(100, 45 + (highSeverityAlerts * 15));
  const aiVerdict = anomalyScore > 80 ? 'CRITICAL' : anomalyScore > 50 ? 'SUSPICIOUS' : 'NORMAL';
  const confidence = 94.2;

  const getVerdictConfig = (verdict: string) => {
    switch (verdict) {
      case 'NORMAL':
        return { textColor: 'text-success', bg: 'bg-success/10', border: 'border-success/30', icon: CheckCircle };
      case 'SUSPICIOUS':
        return { textColor: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30', icon: AlertTriangle };
      case 'CRITICAL':
        return { textColor: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30', icon: AlertTriangle };
      default:
        return { textColor: 'text-text-sub', bg: 'bg-text-sub/10', border: 'border-text-sub/30', icon: Activity };
    }
  };

  const verdictConfig = getVerdictConfig(aiVerdict);
  const VerdictIcon = verdictConfig.icon;

  return (
    <div className="flex-1 overflow-auto bg-transparent p-6 lg:p-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 cyber-text">AI_ANOMALY_DETECTION</h1>
          <p className="text-primary/70 text-xs font-bold tracking-[0.2em] uppercase">Machine-Learning Behavior Analysis</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 rounded-md">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div>
            <span className="text-primary uppercase">Neural Network Sync: 100%</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <Card className="glass-panel border-white/5 overflow-hidden group animate-float">
          <CardContent className="pt-6 relative z-10">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-black/40 rounded-xl flex items-center justify-center border border-white/10 transition-all group-hover:scale-110 group-hover:border-primary/30 shadow-[0_0_15px_rgba(0,234,255,0.2)]">
                <Brain className="w-7 h-7 text-primary drop-shadow-[0_0_8px_rgba(0,234,255,0.6)]" />
              </div>
              <div className="bg-success/10 backdrop-blur-sm border border-success/20 rounded-md px-3 py-1 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse shadow-[0_0_5px_rgba(0,255,157,1)]"></div>
                <span className="text-success text-[9px] font-black uppercase tracking-widest">NODE_ACTIVE</span>
              </div>
            </div>
            <h3 className="text-muted-foreground text-[10px] font-bold mb-1 uppercase tracking-[0.2em] opacity-80">MODEL_ARCHITECTURE</h3>
            <p className="text-white text-xl font-black mb-2 cyber-text">ISOLATION FOREST</p>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-primary w-full shadow-[0_0_10px_rgba(0,234,255,0.5)]"></div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 group animate-float [animation-delay:0.2s]">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-black/40 rounded-xl flex items-center justify-center border border-white/10 transition-all group-hover:scale-110 group-hover:border-success/30 shadow-[0_0_15px_rgba(0,255,157,0.2)]">
                <TrendingUp className="w-7 h-7 text-success drop-shadow-[0_0_8px_rgba(0,255,157,0.6)]" />
              </div>
            </div>
            <h3 className="text-muted-foreground text-[10px] font-bold mb-1 uppercase tracking-[0.2em] opacity-80">CONFIDENCE_RATING</h3>
            <p className="text-success text-3xl font-black mb-3 tracking-tighter cyber-text">{confidence}%</p>
            <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden border border-white/5">
              <div className="bg-gradient-to-r from-success to-primary h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(0,255,157,0.5)]" style={{ width: `${confidence}%` }}></div>
            </div>
          </CardContent>
        </Card>

        <Card className={cn("glass-panel border-2 group overflow-hidden relative animate-float [animation-delay:0.4s]", verdictConfig.border)}>
          <CardContent className="pt-6 relative z-10">
            <div className="flex items-start justify-between mb-6">
              <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center border transition-all group-hover:scale-110 shadow-lg", verdictConfig.bg, verdictConfig.border)}>
                <VerdictIcon className={cn("w-7 h-7 drop-shadow-[0_0_8px_currentColor]", verdictConfig.textColor)} />
              </div>
            </div>
            <h3 className="text-muted-foreground text-[10px] font-bold mb-1 uppercase tracking-[0.2em] opacity-80">SYSTEM_VERDICT</h3>
            <p className={cn("text-2xl font-black mb-2 uppercase tracking-widest cyber-text", verdictConfig.textColor)}>{aiVerdict}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        <Card className="glass-panel border-white/5">
          <CardHeader>
            <CardTitle className="text-base font-bold text-center">Behavior Pattern Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart>
                <defs>
                  <linearGradient id="normalGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--success)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--success)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--danger)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--danger)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(6, 11, 25, 0.95)', backdropFilter: 'blur(12px)', border: '1px solid rgba(0, 234, 255, 0.3)', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', fontFamily: 'JetBrains Mono', color: '#ffffff', padding: '8px 12px' }}
                />
                <Area type="monotone" dataKey="value" data={aiData.normalBehavior} stroke="var(--success)" strokeWidth={2} fill="url(#normalGradient)" name="Normal Baseline" />
                <Area type="monotone" dataKey="value" data={aiData.currentBehavior} stroke="var(--danger)" strokeWidth={2} fill="url(#currentGradient)" name="Current Behavior" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,234,255,0.05)]">
          <CardHeader>
            <CardTitle className="text-base font-bold text-center">Anomaly Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center h-[300px]">
              <div className="relative w-64 h-64">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="128" cy="128" r="100" stroke="rgba(255,255,255,0.03)" strokeWidth="16" fill="none" />
                  <circle cx="128" cy="128" r="100" stroke="var(--warning)" strokeWidth="16" fill="none" strokeDasharray={`${(anomalyScore / 100) * 628} 628`} strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-warning text-6xl font-black mb-1 tracking-tighter">{anomalyScore}</p>
                  <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Score / 100</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-panel border-white/5 mb-10 overflow-hidden">
        <CardHeader className="border-b border-white/5 bg-primary/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Play className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base font-bold cyber-text">AI ORCHESTRATION SIMULATOR</CardTitle>
                <p className="text-[10px] text-primary/70 font-bold uppercase tracking-widest">Test NetSage Autonomous Response</p>
              </div>
            </div>
            <ShieldCheck className="w-6 h-6 text-success/50" />
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-4">
              <h4 className="text-[10px] font-bold text-text-sub uppercase tracking-[0.2em]">Select Scenario</h4>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {scenarios.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedScenario(s.id)}
                    className={cn(
                      "w-full text-left p-3 rounded-lg border transition-all text-xs group",
                      selectedScenario === s.id
                        ? "bg-primary/20 border-primary/50 text-white"
                        : "bg-white/5 border-white/10 text-text-sub hover:bg-white/10"
                    )}
                  >
                    <div className="font-bold mb-1 group-hover:text-primary transition-colors">{s.name}</div>
                    <p className="text-[9px] opacity-70 line-clamp-1">{s.description}</p>
                  </button>
                ))}
              </div>
              <button
                onClick={runSimulation}
                disabled={selectedScenario === null || isSimulating}
                className="w-full py-3 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,234,255,0.3)]"
              >
                {isSimulating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Terminal className="w-4 h-4" />}
                {isSimulating ? 'Processing Agents...' : 'Run Neural Simulation'}
              </button>
            </div>

            <div className="lg:col-span-2">
              <div className="h-full min-h-[300px] bg-black/40 rounded-xl border border-white/10 p-6 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                {!simulationResult && !isSimulating && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                    <Brain className="w-12 h-12 mb-4 text-primary/50" />
                    <p className="text-xs uppercase tracking-widest font-bold">Waiting for Scenario Input</p>
                    <p className="text-[9px] mt-2">Initialize a threat scenario to view AI reasoning steps</p>
                  </div>
                )}
                
                {isSimulating && (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="relative mb-6">
                      <div className="w-16 h-16 border-2 border-primary/20 rounded-full animate-ping absolute inset-0"></div>
                      <div className="w-16 h-16 border-2 border-primary rounded-full animate-spin border-t-transparent relative z-10"></div>
                    </div>
                    <p className="text-xs text-primary font-bold uppercase tracking-widest animate-pulse">Orchestrating AI Agents</p>
                    <div className="mt-4 space-y-2">
                      <div className="text-[9px] text-text-sub flex items-center gap-2">
                        <div className="w-1 h-1 bg-success rounded-full"></div> Perception Agent: Scanning Network State...
                      </div>
                      <div className="text-[9px] text-text-sub flex items-center gap-2">
                        <div className="w-1 h-1 bg-primary rounded-full animate-pulse"></div> Context Builder: Mapping Behavioral Baseline...
                      </div>
                    </div>
                  </div>
                )}

                {simulationResult && (
                  <div className="h-full animate-in fade-in duration-500">
                    <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                      <span className="text-[10px] font-black text-primary uppercase tracking-widest">Simulation Output</span>
                      <span className="text-[9px] text-success font-bold">CONFIDENCE: HIGH</span>
                    </div>
                    <div className="text-sm font-mono text-text-main whitespace-pre-line leading-relaxed max-h-[350px] overflow-y-auto custom-scrollbar pr-4">
                      {simulationResult}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

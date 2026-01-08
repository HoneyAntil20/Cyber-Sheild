import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Globe, Shield, Activity, TrendingUp, RefreshCw, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useData } from '../context/DataContext';

export function NetworkAnalytics() {
  const { alerts, devices, analytics, loading, error, refreshData } = useData();
  
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent">
        <RefreshCw className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent p-8">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red mx-auto mb-4" />
          <p className="text-white mb-4">Analytics Engine Offline</p>
          <button onClick={() => refreshData()} className="px-4 py-2 bg-primary/20 text-primary border border-primary/50 rounded">Retry</button>
        </div>
      </div>
    );
  }

  const totalAttacks = 4000 + (alerts.length * 20);
  const mitigated = totalAttacks - alerts.filter(a => a.status !== 'resolved').length;
  const liveNodes = devices.length;

  return (
    <div className="flex-1 overflow-auto bg-transparent p-6 lg:p-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 cyber-text">NETWORK_ANALYTICS</h1>
          <p className="text-primary/70 text-xs font-bold tracking-[0.2em] uppercase">Global Threat Vector Intelligence</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 rounded-md">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse shadow-[0_0_5px_rgba(0,255,157,0.8)]"></div>
            <span className="text-primary uppercase">Global Sync Active</span>
          </div>
        </div>
      </header>

      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="glass-panel border-white/5 hover:bg-bg-card/60 transition-all group animate-float shadow-[0_0_20px_rgba(255,0,85,0.05)]">
            <CardContent className="pt-6 text-center flex flex-col items-center">
              <div className="w-12 h-12 bg-danger/10 rounded-lg flex items-center justify-center border border-danger/20 mb-3 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(255,0,85,0.1)]">
                <Globe className="w-6 h-6 text-danger drop-shadow-[0_0_8px_rgba(255,0,85,0.5)]" />
              </div>
              <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] mb-1 opacity-80">Total Attacks</p>
              <h3 className="text-white text-3xl font-black tracking-tight cyber-text">{totalAttacks.toLocaleString()}</h3>
              <p className="text-danger text-[10px] mt-1 font-bold uppercase tracking-widest">+15.2% FLOW</p>
            </CardContent>
          </Card>

          <Card className="glass-panel border-white/5 hover:bg-bg-card/60 transition-all group animate-float [animation-delay:0.1s] shadow-[0_0_20px_rgba(255,230,0,0.05)]">
            <CardContent className="pt-6 text-center flex flex-col items-center">
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center border border-warning/20 mb-3 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(255,230,0,0.1)]">
                <Shield className="w-6 h-6 text-warning drop-shadow-[0_0_8px_rgba(255,230,0,0.5)]" />
              </div>
              <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] mb-1 opacity-80">Mitigated</p>
              <h3 className="text-white text-3xl font-black tracking-tight cyber-text">{mitigated.toLocaleString()}</h3>
              <p className="text-success text-[10px] mt-1 font-bold uppercase tracking-widest">{((mitigated/totalAttacks)*100).toFixed(1)}% SHIELD</p>
            </CardContent>
          </Card>

          <Card className="glass-panel border-white/5 hover:bg-bg-card/60 transition-all group animate-float [animation-delay:0.2s] shadow-[0_0_20px_rgba(0,234,255,0.05)]">
            <CardContent className="pt-6 text-center flex flex-col items-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20 mb-3 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(0,234,255,0.1)]">
                <Activity className="w-6 h-6 text-primary drop-shadow-[0_0_8px_rgba(0,234,255,0.5)]" />
              </div>
              <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] mb-1 opacity-80">Live Nodes</p>
              <h3 className="text-white text-3xl font-black tracking-tight cyber-text">{liveNodes}</h3>
              <p className="text-primary text-[10px] mt-1 font-bold uppercase tracking-widest">ACTIVE_LINK</p>
            </CardContent>
          </Card>

          <Card className="glass-panel border-white/5 hover:bg-bg-card/60 transition-all group animate-float [animation-delay:0.3s] shadow-[0_0_20px_rgba(0,255,157,0.05)]">
            <CardContent className="pt-6 text-center flex flex-col items-center">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center border border-success/20 mb-3 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(0,255,157,0.1)]">
                <TrendingUp className="w-6 h-6 text-success drop-shadow-[0_0_8px_rgba(0,255,157,0.5)]" />
              </div>
              <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] mb-1 opacity-80">Latency</p>
              <h3 className="text-white text-3xl font-black tracking-tight cyber-text">1.8ms</h3>
              <p className="text-success text-[10px] mt-1 font-bold uppercase tracking-widest">-0.3ms OPTIM</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="glass-panel border-white/5">
            <CardHeader className="border-b border-white/5 mb-4">
              <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Attack_Temporal_Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.timeline}>
                    <XAxis dataKey="time" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} style={{ fontFamily: 'JetBrains Mono', fontWeight: 'bold' }} />
                    <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} style={{ fontFamily: 'JetBrains Mono', fontWeight: 'bold' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(6, 11, 25, 0.95)', backdropFilter: 'blur(12px)', border: '1px solid rgba(0, 234, 255, 0.3)', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', fontFamily: 'JetBrains Mono', color: '#ffffff', padding: '8px 12px' }} />
                    <Line type="stepAfter" dataKey="attacks" stroke="var(--red)" strokeWidth={2} dot={{ fill: 'var(--red)', r: 2, strokeWidth: 0 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-bg-card/40 backdrop-blur-md border-white/5">
            <CardHeader className="border-b border-white/5 mb-4">
              <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Protocol_Incursion_Map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={analytics.protocolUsage} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                      {analytics.protocolUsage.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(250, 250, 250, 0.95)', border: '1px solid rgba(0, 234, 255, 0.3)', borderRadius: '6px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="glass-panel border-white/5">
            <CardHeader className="border-b border-white/5 mb-4">
              <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Port_Incursion_Spread</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.portDistribution}>
                    <XAxis dataKey="port" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(0, 234, 255, 0.05)' }} contentStyle={{ backgroundColor: 'rgba(6, 11, 25, 0.95)', border: '1px solid rgba(0, 234, 255, 0.3)', borderRadius: '6px' }} />
                    <Bar dataKey="value" fill="var(--cyan)" radius={[2, 2, 0, 0]} barSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-bg-card/40 backdrop-blur-md border-white/5">
            <CardHeader className="border-b border-white/5 mb-4">
              <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Geo_Incursion_Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 py-2">
                {analytics.attacksByCountry.map((country: any, index: number) => (
                  <div key={country.country} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                      <span className="text-white/80">{index + 1}. {country.country}</span>
                      <span className="text-primary">{country.attacks.toLocaleString()} UNITS</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <div className="h-full bg-gradient-to-r from-danger to-warning shadow-[0_0_10px_rgba(255,0,85,0.3)] transition-all duration-1000" style={{ width: `${country.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

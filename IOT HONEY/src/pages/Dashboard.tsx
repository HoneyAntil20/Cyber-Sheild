import {
  PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from "recharts";
import { Shield, AlertTriangle, Activity, Zap, RefreshCw, Flame } from "lucide-react";
import { StatCard } from "../components/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card";
import { useData } from "../context/DataContext";
import { LiveSecurityFeed } from "../components/LiveSecurityFeed";

export default function Dashboard() {
  const { alerts, devices, stats, analytics, loading, error, refreshData, addAlert, updateDeviceStatus } = useData();

  const handleSimulateThreat = async () => {
    if (devices.length === 0) return;
    
    const randomDevice = devices[Math.floor(Math.random() * devices.length)];
    const threats = [
      { type: 'Brute Force Attack', severity: 'high', protocol: 'TCP', port: 22, desc: 'Multiple failed login attempts detected' },
      { type: 'Anomalous Traffic', severity: 'medium', protocol: 'HTTP', port: 80, desc: 'Unusual outbound data volume' },
      { type: 'Port Scan', severity: 'low', protocol: 'TCP', port: 'Multiple', desc: 'Sequential port probing detected' },
      { type: 'Unauthorized Access', severity: 'high', protocol: 'HTTPS', port: 443, desc: 'Attempt to access restricted API endpoints' }
    ];
    const threat = threats[Math.floor(Math.random() * threats.length)];
    const countries = ['Russia', 'China', 'Ukraine', 'Brazil', 'North Korea', 'Netherlands'];
    const country = countries[Math.floor(Math.random() * countries.length)];

    await addAlert({
      device: randomDevice.name,
      deviceId: randomDevice.id,
      threatType: threat.type,
      severity: threat.severity,
      status: 'monitoring',
      sourceIp: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      country,
      protocol: threat.protocol,
      port: threat.port,
      description: threat.desc
    });

    if (threat.severity === 'high') {
      await updateDeviceStatus(randomDevice.id, 'at-risk');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-12 h-12 text-primary animate-spin" />
          <p className="text-primary cyber-text animate-pulse">Initializing Security Protocols...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent">
        <div className="bg-red/10 border border-red/30 p-8 rounded-xl text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-red mx-auto mb-4" />
          <h2 className="text-white font-bold mb-2 uppercase tracking-widest">Connection Failure</h2>
          <p className="text-red/70 text-sm mb-6">{error}</p>
          <button 
            onClick={() => refreshData()}
            className="px-6 py-2 bg-red/20 hover:bg-red/30 text-red border border-red/50 rounded transition-all uppercase text-xs font-bold"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const severityCounts = alerts.reduce((acc, alert) => {
    const s = alert.severity.toLowerCase();
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = [
    { name: 'Critical', value: severityCounts['high'] || 0, color: '#FF3D57' },
    { name: 'Medium', value: severityCounts['medium'] || 0, color: '#00E5FF' },
    { name: 'Low', value: severityCounts['low'] || 0, color: '#00E676' },
  ].filter(d => d.value > 0);

  // If no alerts, show dummy but formatted data to keep UI clean
  if (pieData.length === 0) {
    pieData.push({ name: 'Safe', value: 1, color: '#00E676' });
  }

  const timeline = analytics?.timeline.map(d => ({
    time: d.time,
    v: d.attacks
  })) || [];

  const countryData = analytics?.attacksByCountry.slice(0, 4).map(c => ({
    name: c.country,
    attacks: c.attacks,
    percent: c.percentage * 3 
  })) || [];

  const portData = analytics?.portDistribution.map(p => ({
    name: p.port.split(' ')[0],
    value: p.value
  })) || [];

  return (
    <div className="flex-1 overflow-auto bg-transparent p-6 lg:p-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 cyber-text">SECURITY OPS_CENTER</h1>
          <p className="text-primary/70 text-xs font-bold tracking-[0.2em] uppercase">Live Threat Vector Monitoring</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest">
          <button 
            onClick={handleSimulateThreat}
            className="flex items-center gap-2 bg-danger/20 hover:bg-danger/40 text-danger border border-danger/30 px-3 py-1.5 rounded transition-all uppercase"
          >
            <Flame className="w-3 h-3" />
            Simulate Threat
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 rounded-md">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse shadow-[0_0_5px_rgba(0,255,157,0.8)]"></div>
            <span className="text-primary uppercase">System Online</span>
          </div>
          <button 
            onClick={() => refreshData()}
            className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer uppercase"
          >
            <RefreshCw className="w-3 h-3" />
            Sync Data
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard title="Active Threats" value={stats.totalAlerts.toString()} icon={Shield} color="warning" trend="+12% Critical" className="animate-float" />
        <StatCard title="Breach Points" value={stats.devicesAtRisk.toString().padStart(2, '0')} icon={AlertTriangle} color="danger" trend="Requires Action" className="animate-float [animation-delay:0.2s]" />
        <StatCard title="Neural Shield" value="99.9%" icon={Zap} color="primary" trend="Optimized" className="animate-float [animation-delay:0.4s]" />
        <StatCard title="Defcon Level" value={stats.aiThreatLevel === 'MEDIUM' ? '04' : '02'} icon={Activity} color="warning" trend="Elevated" className="animate-float [animation-delay:0.6s]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,234,255,0.05)]">
          <CardHeader className="pb-2 border-b border-white/5 mb-4">
            <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Threat_Severity_Index</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    stroke="none"
                  >
                    {pieData.map((d, i) => (
                      <Cell key={i} fill={d.color} style={{ filter: `drop-shadow(0 0 8px ${d.color}44)` }} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(227, 230, 237, 0.98)',
                      backdropFilter: 'blur(14px)',
                      border: '2px solid rgba(0, 234, 255, 0.5)',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      fontFamily: 'JetBrains Mono',
                      color: '#ffffff',
                      padding: '12px 16px',
                      boxShadow: '0 0 20px rgba(58, 110, 115, 0.3)'
                    }}
                    labelStyle={{ color: '#f7f9f9ff', fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}
                    formatter={(value: any, name: any, props: any) => {
                      const total = pieData.reduce((sum, item) => sum + item.value, 0);
                      const percentage = ((value / total) * 100).toFixed(1);
                      return [`${value} (${percentage}%)`, props.payload?.name || name];
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 mt-6 w-full max-w-xs mx-auto">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 border-l-2 border-transparent hover:border-primary transition-all pl-2">
                    <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: d.color, boxShadow: `0 0 8px ${d.color}` }} />
                    <span className="text-[10px] text-white/70 font-bold uppercase tracking-wider">{d.name}: {d.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,234,255,0.05)]">
          <CardHeader className="border-b border-white/5 mb-4">
            <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Temporal_Attack_Flow</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={timeline}>
                <defs>
                  <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--cyan)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--cyan)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                  style={{ fontFamily: 'JetBrains Mono', fontWeight: 'bold' }}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  dx={-10}
                  style={{ fontFamily: 'JetBrains Mono', fontWeight: 'bold' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(6, 11, 25, 0.95)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(0, 234, 255, 0.3)',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    fontFamily: 'JetBrains Mono',
                    color: '#f3b1b1ff',
                    padding: '8px 12px'
                  }}
                  labelStyle={{ color: '#00eaff', fontWeight: 'bold' }}
                />
                <Line
                  type="stepAfter"
                  dataKey="v"
                  stroke="var(--cyan)"
                  strokeWidth={2}
                  dot={{ r: 2, fill: 'var(--cyan)', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#fff', strokeWidth: 2, stroke: 'var(--cyan)' }}
                  animationDuration={2000}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,234,255,0.05)]">
          <CardHeader className="border-b border-white/5 mb-4">
            <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Geo_Incursion_Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 py-2">
              {countryData.map((country) => (
                <div key={country.name} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-white/80">{country.name}</span>
                    <span className="text-primary">{country.attacks} UNITS</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-blue shadow-[0_0_10px_rgba(0,234,255,0.5)] transition-all duration-1000"
                      style={{ width: `${country.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 shadow-[0_0_20px_rgba(0,234,255,0.05)]">
          <CardHeader className="border-b border-white/5 mb-4">
            <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Vector_Distribution_Port</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={portData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--cyan)" stopOpacity={1} />
                    <stop offset="100%" stopColor="var(--cyan)" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                  style={{ fontFamily: 'JetBrains Mono', fontWeight: 'bold' }}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  dx={-10}
                  style={{ fontFamily: 'JetBrains Mono', fontWeight: 'bold' }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(0, 234, 255, 0.05)' }}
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
                <Bar 
                  dataKey="value" 
                  fill="url(#barGradient)"
                  radius={[2, 2, 0, 0]}
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <LiveSecurityFeed />
    </div>
  );
}

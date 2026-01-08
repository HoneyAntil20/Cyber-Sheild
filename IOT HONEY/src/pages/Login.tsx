import { Shield, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

interface LoginProps {
  onLogin: () => void;
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem('v_iot_token', data.token);
        localStorage.setItem('v_iot_user', JSON.stringify(data.user));
        onLogin();
      } else {
        setError(data.message || 'Identity verification failed');
      }
    } catch (err) {
      setError('Connection to security gateway failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main relative overflow-hidden font-sans perspective" onMouseMove={handleMouseMove}>
      <div className="absolute inset-0 cyber-grid opacity-10"></div>
      
      {/* Animated background orbs */}
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      {/* Scanline for Login */}
      <div className="scanline opacity-20"></div>

      {/* Login Card Container */}
      <div className="relative z-10 w-full max-w-lg p-4 lg:p-6">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-block relative mb-6">
            <div className="absolute -inset-8 bg-gradient-to-br from-primary/30 via-primary/10 to-transparent blur-3xl rounded-full animate-pulse"></div>
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full"></div>
            <div 
              className="relative z-10 w-24 h-24 flex items-center justify-center"
              style={{
                transform: `perspective(1000px) rotateX(${(mousePosition.y - 150) * 0.1}deg) rotateY(${(mousePosition.x - 200) * -0.1}deg)`,
                transition: 'transform 0.1s ease-out'
              }}
            >
              <Shield className="w-16 h-16 text-primary drop-shadow-[0_0_25px_rgba(0,234,255,0.8)]" />
            </div>
          </div>
          <h1 className="text-5xl lg:text-6xl font-black text-white tracking-tighter cyber-text drop-shadow-lg">V-IOT_SHIELD</h1>
          <p className="text-primary/60 text-[11px] font-bold uppercase tracking-[0.5em] mt-3">Neural Link Established</p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
            <p className="text-primary/50 text-[9px] font-bold uppercase tracking-wider">System Active</p>
          </div>
        </div>

        {/* Main Card with 3D Effect */}
        <div 
          className="relative"
          style={{
            perspective: '1000px',
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Card shadow/depth effect */}
          <div className="absolute -inset-1 bg-gradient-to-br from-primary/20 via-blue/10 to-transparent blur-2xl rounded-2xl opacity-75"></div>
          <div className="absolute -inset-0.5 bg-gradient-to-t from-primary/10 to-transparent rounded-2xl"></div>
          
          {/* Actual Card */}
          <Card className="relative z-10 bg-gradient-to-br from-bg-card/60 via-bg-card/50 to-bg-card/30 backdrop-blur-2xl border-2 border-primary/30 shadow-2xl overflow-hidden group hover:shadow-[0_0_60px_rgba(0,234,255,0.15)] transition-all duration-500">
            {/* Animated gradient border on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/20 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

            <CardHeader className="pb-6 border-b border-primary/20 relative z-20">
              <CardTitle className="text-2xl lg:text-3xl font-black text-white text-center tracking-wider">IDENTITY_VERIFICATION</CardTitle>
              <CardDescription className="text-primary/60 text-center text-[11px] font-bold uppercase tracking-widest mt-2 drop-shadow">
                Level 4 Security Clearance Required
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-8 relative z-20">
              <form onSubmit={handleSubmit} className="space-y-7">
                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red/10 border border-red/30 rounded text-red text-[10px] font-bold uppercase tracking-wider text-center animate-pulse">
                    Error: {error}
                  </div>
                )}

                {/* Email Input */}
                <div className="space-y-3 group/input">
                  <Label htmlFor="email" className="text-[11px] font-bold uppercase tracking-widest text-primary">
                    User_Identifier
                  </Label>
                  <div className="relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/10 rounded-xl opacity-0 group-focus-within/input:opacity-100 transition-all duration-300 blur-sm"></div>
                    <div className="relative flex items-center bg-gradient-to-br from-primary/15 to-primary/5 rounded-lg border-2 border-primary/50 hover:border-primary/70 group-focus-within/input:border-primary group-focus-within/input:from-primary/25 group-focus-within/input:to-primary/10 transition-all duration-300">
                      <Input
                        id="email"
                        type="text"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ADMIN"
                        className="pl-6 pr-4 bg-transparent border-none focus:ring-0 focus:outline-none transition-all duration-300 h-14 text-white/90 cyber-text text-sm font-mono placeholder:text-white/30"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-3 group/input">
                  <Label htmlFor="password" className="text-[11px] font-bold uppercase tracking-widest text-primary">
                    Access_Key
                  </Label>
                  <div className="relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/10 rounded-xl opacity-0 group-focus-within/input:opacity-100 transition-all duration-300 blur-sm"></div>
                    <div className="relative flex items-center bg-gradient-to-br from-primary/15 to-primary/5 rounded-lg border-2 border-primary/50 hover:border-primary/70 group-focus-within/input:border-primary group-focus-within/input:from-primary/25 group-focus-within/input:to-primary/10 transition-all duration-300">
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"              
                        className="pl-6 pr-4 bg-transparent border-none focus:ring-0 focus:outline-none transition-all duration-300 h-14 text-white/90 cyber-text text-sm font-mono placeholder:text-white/30"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-primary/20 to-primary/10 hover:from-primary/40 hover:to-primary/20 text-primary border-2 border-primary/40 hover:border-primary/70 font-black h-14 mt-8 shadow-[0_0_30px_rgba(0,234,255,0.15)] hover:shadow-[0_0_40px_rgba(0,234,255,0.3)] uppercase tracking-[0.2em] text-sm transition-all duration-300 relative group/btn overflow-hidden rounded-lg"
                >
                  <div className="absolute inset-0 bg-primary opacity-0 group-hover/btn:opacity-10 transition-opacity duration-300"></div>
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {isLoading ? 'AUTHENTICATING...' : 'INITIATE_SESSION'}
                    <div className="w-1.5 h-1.5 rounded-full bg-success group-hover/btn:animate-pulse"></div>
                  </span>
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4 pt-6 pb-6 border-t border-primary/20 relative z-20">
              <div className="flex items-center gap-3 justify-center">
                <div className="w-2 h-2 rounded-full bg-success animate-ping"></div>
                <p className="text-primary/50 text-[10px] uppercase tracking-widest font-bold text-center">
                  Secure Channel Encrypted • RSA_4096
                </p>
                <div className="w-2 h-2 rounded-full bg-success animate-ping" style={{ animationDelay: '0.5s' }}></div>
              </div>
            </CardFooter>
          </Card>
        </div>

        {/* Bottom Info */}
        <div className="mt-10 text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <div className="w-6 h-px bg-gradient-to-r from-transparent to-primary/30"></div>
            <p className="text-primary/30 text-[9px] uppercase tracking-[0.3em] font-bold">
              V-IOT SHIELD SECURITY SUITE
            </p>
            <div className="w-6 h-px bg-gradient-to-l from-transparent to-primary/30"></div>
          </div>
          <p className="text-primary/20 text-[8px] uppercase tracking-[0.2em] font-bold">
            © 2025 CORE_NODE_01 // ALL_RIGHTS_RESERVED
          </p>
        </div>
      </div>
    </div>
  );
}

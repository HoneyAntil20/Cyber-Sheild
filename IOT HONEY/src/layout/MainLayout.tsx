import React from 'react';
import Sidebar from '../components/Sidebar';
import { Background } from '../components/Background';
import { MessageSquare, ShieldAlert } from 'lucide-react';
import { useData } from '../context/DataContext';

interface MainLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export const MainLayout = ({ children, currentPage, onNavigate, onLogout }: MainLayoutProps) => {
  const { isLockdown } = useData();

  return (
    <div className={`flex min-h-screen font-sans text-text-main relative crt-effect ${isLockdown ? 'lockdown-active' : ''}`}>
      <div className="noise-bg"></div>
      {isLockdown && (
        <>
          <div className="lockdown-overlay"></div>
          <div className="fixed top-0 left-0 w-full h-8 bg-danger/20 backdrop-blur-md z-[1000] flex items-center justify-center border-b border-danger/30 overflow-hidden">
            <div className="flex items-center gap-8 animate-infinite-scroll">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex items-center gap-2 text-danger font-black text-[10px] uppercase tracking-[0.3em]">
                  <ShieldAlert className="w-4 h-4" />
                  CRITICAL_SECURITY_BREACH_DETECTED // SYSTEM_LOCKDOWN_ACTIVE
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      <Background />
      <div className="scanline"></div>
      <Sidebar currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="absolute inset-0 bg-black/20 pointer-events-none"></div>
        <div className="relative z-10 flex-1 flex flex-col min-h-0 pb-12">
          {children}
        </div>
        
        {currentPage !== 'chatbot' && (
          <button
            onClick={() => onNavigate('chatbot')}
            className="fixed bottom-8 right-8 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,234,255,0.4)] hover:shadow-[0_0_30px_rgba(0,234,255,0.6)] transition-all duration-300 z-50 group animate-bounce-slow"
            title="Chat with Assistant"
          >
            <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-20 group-hover:opacity-40"></div>
            <MessageSquare className="w-7 h-7 text-white relative z-10" />
          </button>
        )}
      </main>
    </div>
  );
};

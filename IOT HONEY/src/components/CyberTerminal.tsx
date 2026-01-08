import React, { useState, useEffect } from 'react';

export const CyberTerminal: React.FC<{ title: string }> = ({ title }) => {
  const [lines, setLines] = useState<string[]>([]);
  
  useEffect(() => {
    const generateLine = () => {
      const hex = Math.random().toString(16).toUpperCase().substring(2, 12);
      const addr = "0x" + Math.floor(Math.random() * 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
      return `${addr}  ${hex.match(/.{1,2}/g)?.join(' ')}  |  ${Math.random() > 0.5 ? 'OK' : 'SYNC'}`;
    };

    const interval = setInterval(() => {
      setLines(prev => {
        const newLines = [...prev, generateLine()];
        return newLines.slice(-10);
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-black/80 rounded-lg p-4 font-mono text-[8px] text-primary/60 border border-primary/20">
      <div className="flex items-center justify-between mb-2 border-b border-primary/20 pb-1">
        <span className="uppercase tracking-[0.2em] font-black">{title}</span>
        <span className="animate-pulse">_RUNNING</span>
      </div>
      <div className="space-y-1">
        {lines.map((line, i) => (
          <div key={i} className="flex gap-4">
            <span className="text-primary/30">{i.toString().padStart(2, '0')}</span>
            <span>{line}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

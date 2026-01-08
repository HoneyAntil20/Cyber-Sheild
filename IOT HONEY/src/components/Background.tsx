export const Background = () => {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-bg-main">
      {/* Dynamic Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute top-[20%] right-[5%] w-[30%] h-[30%] bg-blue/5 rounded-full blur-[100px]"></div>
      
      {/* Cyber Grid */}
      <div className="absolute inset-0 cyber-grid opacity-20"></div>
      
      {/* Scanline Effect */}
      <div className="scanline"></div>

      {/* Noise Overly (Optional but good for cyber look) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
    </div>
  );
};

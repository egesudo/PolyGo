import React from 'react';
import { Zap } from 'lucide-react';

interface LogoProps {
  light?: boolean;
  horizontal?: boolean;
}

export default function Logo({ light = false, horizontal = false }: LogoProps) {
return (
    <div className={`flex ${horizontal ? 'flex-row items-center gap-3' : 'flex-col items-center gap-2'}`}>
      
      {/* --- SENİN YENİ LOGON --- */}
      <img 
        src="/Logo.png (1).png" 
        alt="PolyGo" 
        className="h-10 w-auto object-contain" 
      />

      {/* --- MARKETPLACE YAZISI --- */}
      {/* Eğer hazırladığın logonun içinde zaten "Marketplace" yazıyorsa bu aşağıdaki div'i de tamamen silebilirsin. */}
      <div className={`flex flex-col ${horizontal ? 'items-start' : 'items-center'}`}>
        <div className="flex items-center gap-2 mt-1">
          <div className={`h-px w-3 ${light ? 'bg-slate-700' : 'bg-slate-200'}`} />
          <span className={`text-[8px] sm:text-[9px] font-bold uppercase tracking-wider ${light ? 'text-slate-400' : 'text-slate-500'}`}>
  The Next Generation of Language Learning
</span>
          </span>
          <div className={`h-px w-3 ${light ? 'bg-slate-700' : 'bg-slate-200'}`} />
        </div>
      </div>

    </div>
  );




  
  );
}

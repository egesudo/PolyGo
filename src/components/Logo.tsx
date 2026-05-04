import React from 'react';
import { Zap } from 'lucide-react';

interface LogoProps {
  light?: boolean;
  horizontal?: boolean;
}

export default function Logo({ light = false, horizontal = false }: LogoProps) {
  return (
    <div className={`flex ${horizontal ? 'flex-row items-center gap-3' : 'flex-col items-center gap-2'}`}>
      <div className={`relative group ${horizontal ? 'mr-1' : ''}`}>
        <div className={`w-12 h-12 ${light ? 'bg-white' : 'bg-primary'} rounded-2xl shadow-2xl flex items-center justify-center transition-all duration-500 group-hover:rotate-12 group-hover:scale-110`}>
          <svg viewBox="0 0 24 24" className={`w-7 h-7 ${light ? 'text-slate-900' : 'text-white'}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor" fillOpacity={light ? "0.1" : "0.2"} />
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
          {/* Animated Glow */}
          <div className={`absolute inset-0 rounded-2xl ${light ? 'bg-white/20' : 'bg-primary/20'} blur-xl opacity-0 group-hover:opacity-100 transition-opacity animate-pulse`} />
        </div>
        {/* Orbiting dot */}
        <div className={`absolute -top-1 -right-1 w-3 h-3 ${light ? 'bg-accent' : 'bg-success'} rounded-full border-2 ${light ? 'border-slate-900' : 'border-white'} shadow-sm`} />
      </div>
      
      <div className={`flex flex-col ${horizontal ? 'items-start' : 'items-center'}`}>
        <span className={`text-[28px] font-black tracking-[-1.5px] ${light ? 'text-white' : 'text-slate-900'} leading-none flex items-center gap-0.5`}>
          Poly<span className="text-primary italic transform -skew-x-6">Go</span>
        </span>
        <div className="flex items-center gap-2 mt-1">
          <div className={`h-px w-3 ${light ? 'bg-slate-700' : 'bg-slate-200'}`} />
          <span className={`text-[9px] font-black uppercase tracking-[0.25em] ${light ? 'text-slate-400' : 'text-slate-400'} leading-none`}>
            Marketplace
          </span>
          <div className={`h-px w-3 ${light ? 'bg-slate-700' : 'bg-slate-200'}`} />
        </div>
      </div>
    </div>
  );
}

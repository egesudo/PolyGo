import React from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles, Zap } from 'lucide-react';
import { GIFT_PACKS } from '../data';
import { View } from '../types';

interface GiftsViewProps {
  navigate: (v: View) => void;
}

export function GiftsView({ navigate }: GiftsViewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
      className="max-w-4xl mx-auto px-4 py-16 space-y-16"
    >
      <div className="text-center space-y-6">
        <div className="w-20 h-20 bg-accent/10 text-accent mx-auto rounded-3xl flex items-center justify-center">
          <Heart size={40} fill="currentColor" />
        </div>
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Gift the Global Language</h1>
        <p className="text-xl text-slate-500 font-medium">Buy a lesson package for your friends, family or team. Education is the best gift.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {GIFT_PACKS.map((pack) => (
          <div key={pack.lessons} className="bg-white p-8 rounded-[40px] border-2 border-slate-100 hover:border-accent group transition-all text-center">
            <h3 className="text-4xl font-black text-slate-900 mb-1">{pack.lessons}</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Lessons Gift</p>
            <div className="text-2xl font-black text-accent mb-8">${pack.price}</div>
            <button className="w-full py-4 rounded-2xl border-2 border-slate-900 text-slate-900 font-bold group-hover:bg-accent group-hover:border-accent group-hover:text-white transition-all">Buy Gift</button>
          </div>
        ))}
      </div>

      <div className="glass p-12 rounded-[40px] border border-white/40 space-y-8 bg-gradient-to-br from-blue-50 to-indigo-50">
        <h2 className="text-2xl font-black text-slate-900 text-center">Why Gift Lessons?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 border border-blue-100 shadow-sm">
              <Sparkles size={20} className="text-primary" />
            </div>
            <p className="text-slate-600 text-sm font-medium">Empower someone to reach their career goals with specialized academic coaching.</p>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 border border-blue-100 shadow-sm">
              <Zap size={20} className="text-orange-500" />
            </div>
            <p className="text-slate-600 text-sm font-medium">Instant digital delivery. Perfect for last-minute meaningful gifts.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
